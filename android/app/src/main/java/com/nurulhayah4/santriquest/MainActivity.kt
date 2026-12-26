package com.nurulhayah4.santriquest

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.provider.DocumentsContract
import android.util.Base64
import android.view.View
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.security.SecureRandom
import kotlin.concurrent.thread

/**
 * SantriQuest untuk Android: membuka server game (BuildConfig.SERVER_URL), satu-satunya pintu masuk.
 * PATEN: aplikasi selalu dibuka di alamat utama server, yaitu layar "Masuk dengan Carios" (lihat CLAUDE.md di folder utama repo).
 *
 * "Masuk dengan Carios" (OpenID Connect + PKCE, tanpa client secret) dibuka di peramban atau aplikasi Carios,
 * bukan di WebView. Kode yang kembali ke aplikasi ditukar oleh server game, yang memberi sesinya.
 *
 * Halaman yang pernah dibuka disimpan oleh service worker server, jadi peta yang sedang dimainkan tetap terbuka tanpa sinyal.
 * Bila server tidak bisa dihubungi dan belum ada simpanan, aplikasi menampilkan halaman "Coba lagi".
 */
class MainActivity : Activity() {
    private lateinit var web: WebView
    private val prefs by lazy { getSharedPreferences("santriquest", MODE_PRIVATE) }
    private val random = SecureRandom()
    /** Jawaban untuk <input type="file"> di halaman (menu Berkas > Buka File). */
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    /** Isi file yang sedang menunggu pemain memilih tempat menyimpan (menu Berkas > Unduh). */
    private var pendingSave: ByteArray? = null
    /** Permintaan mikrofon dari halaman game yang menunggu jawaban pemain di layar izin Android. */
    private var micRequest: PermissionRequest? = null
    /** Benar selama halaman "Coba lagi" yang tampil, bukan halaman server. */
    private var offline = false
    private val serverHost: String? by lazy { Uri.parse(BuildConfig.SERVER_URL).host }

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        setContentView(web)
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            mediaPlaybackRequiresUserGesture = true
            userAgentString = "$userAgentString SantriQuestAndroid/${BuildConfig.VERSION_NAME}"
        }
        web.webChromeClient = Chrome()
        web.webViewClient = Client()
        web.addJavascriptInterface(Bridge(), "SantriQuestAndroid")
        CookieManager.getInstance().setAcceptCookie(true)
        // Profil dari cara masuk lama (versi yang membawa peta di dalam aplikasi) tidak dipakai lagi.
        if (prefs.contains("profile")) prefs.edit().remove("profile").apply()
        openServer("/")
        // Hanya saat aplikasi benar-benar baru dibuka. Bila layar dibuat ulang oleh sistem, intent lama dari Carios
        // sudah pernah diproses dan tidak boleh diproses lagi (hasilnya pesan "Masuk gagal" yang keliru).
        if (savedInstanceState == null) handleCallback(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleCallback(intent)
    }

    /** Membuka halaman di server game. "/" adalah layar Masuk dengan Carios. */
    private fun openServer(path: String) {
        offline = false
        // Hanya jalur di server sendiri: "//contoh.example" atau alamat lengkap tidak pernah diikuti.
        val safe = if (path.startsWith("/") && !path.startsWith("//")) path else "/"
        web.loadUrl(BuildConfig.SERVER_URL + safe)
    }

    /** Halaman pengganti saat server tidak bisa dihubungi dan belum ada simpanan di perangkat. */
    private fun showOffline() {
        if (offline) return
        offline = true
        val page = """<!doctype html><html lang="id"><head><meta charset="utf-8">
            <meta name="viewport" content="width=device-width,initial-scale=1">
            <style>html,body{height:100%;margin:0}body{display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;
            background:linear-gradient(160deg,#0E7A4F,#06422a);color:#fff;font:15px/1.5 system-ui,sans-serif;text-align:center}
            div{max-width:340px}h1{font-size:22px;margin:0 0 8px}p{color:#d9efe4;margin:0 0 20px}
            button{min-height:46px;padding:6px 24px;border:0;border-radius:24px;background:#F5B301;color:#1b1b1b;font:700 15px system-ui,sans-serif}</style></head>
            <body><div><h1>SantriQuest - NURUL HAYAH 4</h1>
            <p>Server game sedang tidak bisa dihubungi. Periksa sambungan internetmu, lalu coba lagi.</p>
            <button type="button" onclick="SantriQuestAndroid.retry()">Coba lagi</button></div></body></html>"""
        web.loadDataWithBaseURL(null, page, "text/html", "utf-8", null)
    }

    private fun b64(bytes: ByteArray) = Base64.encodeToString(bytes, Base64.URL_SAFE or Base64.NO_PADDING or Base64.NO_WRAP)
    private fun randomText(n: Int) = b64(ByteArray(n).also { random.nextBytes(it) })

    /** Langkah 1: buka halaman izin Carios dengan state dan PKCE (S256). */
    private fun login() {
        val verifier = randomText(48)
        val state = randomText(24)
        val challenge = b64(MessageDigest.getInstance("SHA-256").digest(verifier.toByteArray(Charsets.US_ASCII)))
        prefs.edit().putString("pkce_verifier", verifier).putString("pkce_state", state).apply()
        val uri = Uri.parse("${BuildConfig.CARIOS_URL}/oauth/authorize").buildUpon()
            .appendQueryParameter("response_type", "code")
            .appendQueryParameter("client_id", BuildConfig.CARIOS_CLIENT_ID)
            .appendQueryParameter("redirect_uri", BuildConfig.CARIOS_REDIRECT)
            .appendQueryParameter("scope", BuildConfig.CARIOS_SCOPE)
            .appendQueryParameter("state", state)
            .appendQueryParameter("code_challenge", challenge)
            .appendQueryParameter("code_challenge_method", "S256")
            .build()
        // Tautan biasa, supaya aplikasi Carios yang menjawab bila terpasang (cariosin.com/developers). Bila tidak, tanda Custom Tabs
        // membuat peramban membukanya sebagai lembar di dalam aplikasi ini, bukan tab website, dan menutupnya sendiri saat kembali.
        val izin = Intent(Intent.ACTION_VIEW, uri)
        izin.putExtras(Bundle().apply { putBinder("android.support.customtabs.extra.SESSION", null) })
        izin.putExtra("android.support.customtabs.extra.TOOLBAR_COLOR", getColor(R.color.hijau))
        try {
            startActivity(izin)
        } catch (_: ActivityNotFoundException) {
            tell("Tidak ada peramban untuk membuka Carios.")
        }
    }

    /** Langkah 2: Carios kembali ke com.nurulhayah4.santriquest:/callback?code=…&state=…; kodenya ditukar oleh server game. */
    private fun handleCallback(intent: Intent?) {
        val i = intent ?: return
        val data = i.data ?: return
        if (data.scheme != CALLBACK_SCHEME) return
        i.data = null
        val expected = prefs.getString("pkce_state", null)
        val verifier = prefs.getString("pkce_verifier", null)
        prefs.edit().remove("pkce_state").remove("pkce_verifier").apply()
        val error = data.getQueryParameter("error")
        if (error != null) {
            tell(if (error == "access_denied") "Masuk dibatalkan." else "Carios menolak: $error")
            return
        }
        val code = data.getQueryParameter("code")
        if (code.isNullOrBlank() || expected == null || verifier == null || data.getQueryParameter("state") != expected) {
            tell("Masuk gagal. Coba tekan Masuk dengan Carios sekali lagi.")
            return
        }
        thread {
            try {
                val session = exchangeOnServer(code, verifier)
                runOnUiThread {
                    storeSession(session)
                    openServer(session.optString("tujuan", "/"))
                    Toast.makeText(this, "Masuk sebagai ${session.optString("nama", "pengguna Carios")}", Toast.LENGTH_SHORT).show()
                }
            } catch (_: IOException) {
                runOnUiThread { tell("Server game tidak bisa dihubungi. Periksa sambungan internetmu, lalu coba masuk lagi.") }
            } catch (e: Exception) {
                runOnUiThread { tell("Masuk gagal: ${e.message ?: "coba sekali lagi"}") }
            }
        }
    }

    private fun tell(message: String) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show()
    }

    /**
     * Menukar kode Carios di server game. Mengembalikan jawaban server (sesi, cookie, umur, tujuan, nama).
     * IOException berarti server tidak bisa dihubungi; galat lain berarti server menjawab dan menolak.
     */
    private fun exchangeOnServer(code: String, verifier: String): JSONObject {
        val body = JSONObject().put("code", code).put("verifier", verifier).put("redirect", BuildConfig.CARIOS_REDIRECT).toString()
        val c = URL("${BuildConfig.SERVER_URL}/api/masuk/kode").openConnection() as HttpURLConnection
        c.requestMethod = "POST"
        c.doOutput = true
        c.connectTimeout = 8000
        c.readTimeout = 20000
        c.setRequestProperty("Content-Type", "application/json")
        c.setRequestProperty("Accept", "application/json")
        c.setRequestProperty("X-SantriQuest", "1")
        c.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
        val status = c.responseCode
        val text = (if (status in 200..299) c.inputStream else c.errorStream)?.bufferedReader()?.use { it.readText() } ?: ""
        c.disconnect()
        val json = try { JSONObject(text) } catch (_: Exception) { null }
        if (status in 200..299 && json != null && json.optBoolean("ok")) return json
        val why = json?.optString("error", "") ?: ""
        // Jawaban galat yang bukan dari program game (misalnya 502 dari perantara saat servernya mati) sama dengan tidak terhubung.
        if (why.isBlank()) throw IOException("server tidak menjawab (HTTP $status)")
        throw IllegalStateException(when (why) {
            "code" -> "kode masuk tidak berlaku lagi, coba sekali lagi"
            "carios_unreachable" -> "server tidak bisa menghubungi Carios"
            "alamat_kembali", "app_secret" -> "aplikasi ini belum terdaftar dengan benar di server"
            else -> "server menolak ($why)"
        })
    }

    /** Menyimpan sesi dari server sebagai cookie WebView, supaya halaman server langsung mengenali pemainnya. */
    private fun storeSession(session: JSONObject) {
        val name = session.optString("cookie")
        val value = session.optString("sesi")
        val seconds = session.optLong("umur", 0)
        if (!Regex("^[A-Za-z0-9_]{1,40}$").matches(name) || !Regex("^[A-Za-z0-9_-]{20,200}$").matches(value) || seconds <= 0) return
        val cookies = CookieManager.getInstance()
        cookies.setCookie(BuildConfig.SERVER_URL, "$name=$value; Path=/; Max-Age=$seconds; Secure; HttpOnly; SameSite=Lax")
        cookies.flush()
    }

    /** Menjalankan skrip di halaman (kabar hasil menyimpan file). */
    private fun notifyPage(script: String) {
        web.evaluateJavascript(script, null)
    }

    /** Hasil dari pemilih file sistem: file yang dibuka, atau tempat menyimpan unduhan. */
    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        @Suppress("DEPRECATION")
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQUEST_OPEN) {
            val callback = fileCallback
            fileCallback = null
            callback?.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data))
        } else if (requestCode == REQUEST_SAVE) {
            val bytes = pendingSave
            pendingSave = null
            val target = data?.data
            if (resultCode != RESULT_OK || target == null || bytes == null) {
                // Pemilih file sudah membuat berkasnya, tetapi isinya tidak ada lagi (aplikasi sempat dimatikan sistem):
                // berkas kosong itu dihapus supaya tidak tertinggal.
                if (resultCode == RESULT_OK && target != null) removeEmpty(target)
                notifyPage("window.onAndroidSave&&onAndroidSave(false)")
                if (resultCode == RESULT_OK) tell("File tidak jadi disimpan. Coba unduh sekali lagi.")
                return
            }
            thread {
                val saved = try {
                    val out = contentResolver.openOutputStream(target) ?: throw IllegalStateException("tidak bisa menulis")
                    out.use { it.write(bytes) }
                    true
                } catch (_: Exception) {
                    false
                }
                if (!saved) removeEmpty(target)
                runOnUiThread { notifyPage("window.onAndroidSave&&onAndroidSave($saved)") }
            }
        }
    }

    /** Jawaban pemain di layar izin mikrofon Android. */
    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != REQUEST_MIC) return
        val request = micRequest ?: return
        micRequest = null
        if (grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED) request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) else request.deny()
    }

    /** Menghapus berkas yang sudah dibuat pemilih file tetapi gagal diisi. */
    private fun removeEmpty(target: Uri) {
        try { DocumentsContract.deleteDocument(contentResolver, target) } catch (_: Exception) {}
    }

    /** Dipanggil dari halaman di dalam aplikasi. */
    private inner class Bridge {
        /** Tombol "Coba lagi" di halaman pengganti. */
        @JavascriptInterface fun retry() { runOnUiThread { openServer("/") } }

        /**
         * Menyimpan file yang dibuat peta (HTML, PNG, JSON). WebView tidak bisa mengunduh blob, jadi isinya dikirim ke sini
         * dalam base64, lalu pemain memilih tempat menyimpannya lewat pemilih file sistem (tanpa izin penyimpanan).
         */
        @JavascriptInterface fun save(name: String, mime: String, base64: String) {
            val bytes = try { Base64.decode(base64, Base64.DEFAULT) } catch (_: IllegalArgumentException) { null }
            runOnUiThread {
                if (bytes == null) {
                    notifyPage("window.onAndroidSave&&onAndroidSave(false)")
                    return@runOnUiThread
                }
                val intent = Intent(Intent.ACTION_CREATE_DOCUMENT)
                intent.addCategory(Intent.CATEGORY_OPENABLE)
                intent.type = if (mime.isBlank()) "application/octet-stream" else mime
                intent.putExtra(Intent.EXTRA_TITLE, name)
                try {
                    pendingSave = bytes
                    @Suppress("DEPRECATION")
                    startActivityForResult(intent, REQUEST_SAVE)
                } catch (_: ActivityNotFoundException) {
                    pendingSave = null
                    notifyPage("window.onAndroidSave&&onAndroidSave(false)")
                    tell("Tidak ada aplikasi untuk memilih tempat menyimpan.")
                }
            }
        }
    }

    private inner class Chrome : WebChromeClient() {
        /** Obrolan suara: hanya halaman server game, dan hanya mikrofon. Permintaan lain (kamera, situs lain) selalu ditolak. */
        override fun onPermissionRequest(request: PermissionRequest) {
            runOnUiThread {
                val audio = request.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)
                if (!audio || request.origin.scheme != "https" || serverHost == null || request.origin.host != serverHost) {
                    request.deny()
                } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
                } else {
                    micRequest?.deny()
                    micRequest = request
                    requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), REQUEST_MIC)
                }
            }
        }

        override fun onPermissionRequestCanceled(request: PermissionRequest) { if (micRequest == request) micRequest = null }

        /** Membuka pemilih file sistem untuk <input type="file"> (menu Berkas > Buka File). */
        override fun onShowFileChooser(webView: WebView?, filePathCallback: ValueCallback<Array<Uri>>?, fileChooserParams: FileChooserParams?): Boolean {
            // Permintaan sebelumnya yang belum dijawab harus ditutup dulu, kalau tidak WebView berhenti membuka pemilih file.
            fileCallback?.onReceiveValue(null)
            fileCallback = filePathCallback
            val intent = Intent(Intent.ACTION_GET_CONTENT)
            intent.addCategory(Intent.CATEGORY_OPENABLE)
            intent.type = "*/*"
            return try {
                @Suppress("DEPRECATION")
                startActivityForResult(intent, REQUEST_OPEN)
                true
            } catch (_: ActivityNotFoundException) {
                fileCallback = null
                tell("Tidak ada aplikasi untuk memilih file.")
                false
            }
        }
    }

    private inner class Client : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            val url = request.url
            // Halaman server game tetap di dalam aplikasi. Masuk dengan Carios dijalankan aplikasi sendiri
            // (peramban atau aplikasi Carios), bukan di dalam WebView.
            if (url.scheme == "https" && serverHost != null && url.host == serverHost) {
                if (url.path == "/masuk/carios") {
                    login()
                    return true
                }
                return false
            }
            // Tautan lain dibuka di luar aplikasi.
            try { startActivity(Intent(Intent.ACTION_VIEW, url)) } catch (_: ActivityNotFoundException) {}
            return true
        }

        /** Halaman utama gagal dimuat (tidak ada sambungan dan belum ada simpanan): tampilkan halaman "Coba lagi". */
        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame) showOffline()
        }

        /** Perantara menjawab galat untuk halaman utama (misalnya 502 saat program game sedang mati). */
        override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, errorResponse: WebResourceResponse) {
            if (request.isForMainFrame && errorResponse.statusCode >= 500) showOffline()
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        // Layar penuh saat HP diputar mendatar, supaya peta 3D lebih luas.
        val landscape = resources.configuration.orientation == android.content.res.Configuration.ORIENTATION_LANDSCAPE
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility = if (hasFocus && landscape)
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        else View.SYSTEM_UI_FLAG_VISIBLE
    }

    override fun onConfigurationChanged(newConfig: android.content.res.Configuration) {
        super.onConfigurationChanged(newConfig)
        onWindowFocusChanged(hasWindowFocus())
    }

    /** Tombol kembali: mundur di dalam halaman server (misalnya dari lobi ke peta) sebelum menutup aplikasi. */
    @Deprecated("Deprecated in Java")
    @Suppress("DEPRECATION")
    override fun onBackPressed() {
        if (!offline && web.canGoBack()) web.goBack() else super.onBackPressed()
    }

    override fun onPause() { super.onPause(); web.onPause(); CookieManager.getInstance().flush() }
    override fun onResume() { super.onResume(); web.onResume() }

    companion object {
        private const val CALLBACK_SCHEME = "com.nurulhayah4.santriquest"
        private const val REQUEST_OPEN = 1
        private const val REQUEST_SAVE = 2
        private const val REQUEST_MIC = 3
    }
}
