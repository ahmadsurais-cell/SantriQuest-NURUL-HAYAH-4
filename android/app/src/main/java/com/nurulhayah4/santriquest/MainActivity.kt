package com.nurulhayah4.santriquest

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.security.MessageDigest
import java.security.SecureRandom
import kotlin.concurrent.thread

/**
 * SantriQuest untuk Android: membuka peta SantriQuest - NURUL HAYAH 4 yang ada di dalam aplikasi,
 * yang hanya bisa dimainkan setelah "Masuk dengan Carios" (OpenID Connect + PKCE, tanpa client secret).
 * Halaman Carios dibuka di peramban atau aplikasi Carios, bukan di WebView.
 */
class MainActivity : Activity() {
    private lateinit var web: WebView
    private val prefs by lazy { getSharedPreferences("santriquest", MODE_PRIVATE) }
    private val random = SecureRandom()
    private var pageReady = false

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
        web.webChromeClient = WebChromeClient()
        web.webViewClient = Client()
        web.addJavascriptInterface(Bridge(), "SantriQuestAndroid")
        loadMap()
        handleCallback(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleCallback(intent)
    }

    /** Peta 3D (peta.html, disalin dari index.html saat build) ditambah tombol Carios (carios.js). */
    private fun loadMap() {
        val html = assets.open("peta.html").bufferedReader().use { it.readText() }
        val js = assets.open("carios.js").bufferedReader().use { it.readText() }
        // Peta disembunyikan sejak awal sampai carios.js memasang gerbang masuk, supaya peta tidak sempat terlihat.
        val pre = "<style id=\"carios-pre\">body>*{visibility:hidden!important}</style>"
        val head = html.indexOf("</head>")
        val withPre = if (head < 0) pre + html else html.substring(0, head) + pre + html.substring(head)
        val at = withPre.lastIndexOf("</body>")
        val page = if (at < 0) withPre + "<script>$js</script>" else withPre.substring(0, at) + "<script>$js</script>" + withPre.substring(at)
        pageReady = false
        web.loadDataWithBaseURL(BASE_URL, page, "text/html", "utf-8", null)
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
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, "Tidak ada peramban untuk membuka Carios.", Toast.LENGTH_LONG).show()
        }
    }

    /** Langkah 2: Carios kembali ke com.nurulhayah4.santriquest:/callback?code=…&state=… */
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
            showError(if (error == "access_denied") "Masuk dibatalkan." else "Carios menolak: $error")
            return
        }
        val code = data.getQueryParameter("code")
        if (code.isNullOrBlank() || expected == null || verifier == null || data.getQueryParameter("state") != expected) {
            showError("Masuk gagal. Coba tekan Masuk dengan Carios sekali lagi.")
            return
        }
        notifyPage("window.onCariosBusy&&onCariosBusy(true)")
        thread {
            try {
                val token = JSONObject(post("${BuildConfig.CARIOS_URL}/oauth/token", mapOf(
                    "grant_type" to "authorization_code",
                    "client_id" to BuildConfig.CARIOS_CLIENT_ID,
                    "code" to code,
                    "redirect_uri" to BuildConfig.CARIOS_REDIRECT,
                    "code_verifier" to verifier,
                )))
                val info = JSONObject(get("${BuildConfig.CARIOS_URL}/oauth/userinfo", token.getString("access_token")))
                // Simpan hanya yang dipakai game. Pengenal akun adalah sub, bukan nama.
                val profile = JSONObject()
                profile.put("t", System.currentTimeMillis()) // waktu masuk; gerbang meminta masuk lagi setelah 7 hari
                for (k in listOf("sub", "name", "preferred_username", "picture", "carios_role", "carios_side")) {
                    if (info.has(k) && !info.isNull(k)) profile.put(k, info.get(k))
                }
                if (profile.optString("sub").isBlank()) throw IllegalStateException("akun tanpa ID")
                prefs.edit().putString("profile", profile.toString()).apply()
                runOnUiThread {
                    notifyPage("window.onCariosProfile&&onCariosProfile(${profile})")
                    Toast.makeText(this, "Masuk sebagai ${profile.optString("name", "pengguna Carios")}", Toast.LENGTH_SHORT).show()
                }
            } catch (e: Exception) {
                runOnUiThread { showError("Masuk gagal: ${e.message ?: "tidak ada sambungan"}") }
            }
        }
    }

    private fun showError(message: String) {
        notifyPage("window.onCariosBusy&&onCariosBusy(false)")
        notifyPage("window.onCariosError&&onCariosError(${JSONObject.quote(message)})")
        Toast.makeText(this, message, Toast.LENGTH_LONG).show()
    }

    private fun notifyPage(script: String) {
        if (pageReady) web.evaluateJavascript(script, null)
    }

    private fun post(url: String, form: Map<String, String>): String {
        val body = form.entries.joinToString("&") { "${URLEncoder.encode(it.key, "UTF-8")}=${URLEncoder.encode(it.value, "UTF-8")}" }
        val c = URL(url).openConnection() as HttpURLConnection
        c.requestMethod = "POST"
        c.doOutput = true
        c.connectTimeout = 15000
        c.readTimeout = 15000
        c.setRequestProperty("Content-Type", "application/x-www-form-urlencoded")
        c.setRequestProperty("Accept", "application/json")
        c.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
        return read(c)
    }

    private fun get(url: String, bearer: String): String {
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 15000
        c.readTimeout = 15000
        c.setRequestProperty("Authorization", "Bearer $bearer")
        c.setRequestProperty("Accept", "application/json")
        return read(c)
    }

    private fun read(c: HttpURLConnection): String {
        val status = c.responseCode
        val text = (if (status in 200..299) c.inputStream else c.errorStream)?.bufferedReader()?.use { it.readText() } ?: ""
        c.disconnect()
        if (status !in 200..299) {
            val why = try { JSONObject(text).optString("error", "") } catch (_: Exception) { "" }
            throw IllegalStateException(if (why.isNotBlank()) why else "HTTP $status")
        }
        return text
    }

    /** Dipanggil dari carios.js di dalam peta. */
    private inner class Bridge {
        @JavascriptInterface fun login() { runOnUiThread { this@MainActivity.login() } }
        @JavascriptInterface fun logout() {
            prefs.edit().remove("profile").apply()
            runOnUiThread { notifyPage("window.onCariosProfile&&onCariosProfile(null)") }
        }
        @JavascriptInterface fun profile(): String = prefs.getString("profile", "") ?: ""
    }

    private inner class Client : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            // Peta tidak berpindah halaman; tautan apa pun dibuka di luar aplikasi.
            try { startActivity(Intent(Intent.ACTION_VIEW, request.url)) } catch (_: ActivityNotFoundException) {}
            return true
        }

        override fun onPageFinished(view: WebView, url: String?) { pageReady = true }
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

    override fun onPause() { super.onPause(); web.onPause() }
    override fun onResume() { super.onResume(); web.onResume() }

    companion object {
        private const val BASE_URL = "https://appassets.androidplatform.net/"
        private const val CALLBACK_SCHEME = "com.nurulhayah4.santriquest"
    }
}
