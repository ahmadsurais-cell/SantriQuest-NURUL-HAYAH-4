package com.nurulhayah4.santriquest

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.webkit.CookieManager
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast

/**
 * SantriQuest untuk Android: membuka server game Semesta NURUL HAYAH 4 di dalam aplikasi.
 * Alamat server diambil dari BuildConfig.SERVER_URL, atau ditanyakan sekali di halaman atur.html.
 * Hanya server game dan Carios yang dibuka di dalam aplikasi; tautan lain dibuka di peramban.
 */
class MainActivity : Activity() {
    private lateinit var web: WebView
    private val prefs by lazy { getSharedPreferences("santriquest", MODE_PRIVATE) }
    private val setupPage = "file:///android_asset/atur.html"

    private fun server(): String = BuildConfig.SERVER_URL.ifBlank { prefs.getString("server", "") ?: "" }

    @SuppressLint("SetJavaScriptEnabled")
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
        CookieManager.getInstance().setAcceptCookie(true)
        web.webViewClient = Client()
        if (savedInstanceState != null) web.restoreState(savedInstanceState) else start()
    }

    private fun start() {
        val s = server()
        if (s.isBlank()) web.loadUrl(setupPage) else web.loadUrl(s)
    }

    private fun originOf(text: String): String? {
        val u = Uri.parse(text.trim())
        val host = u.host ?: return null
        if (u.scheme != "https" || host.isBlank()) return null
        return if (u.port == -1) "https://$host" else "https://$host:${u.port}"
    }

    private fun allowedInApp(u: Uri): Boolean {
        if (u.scheme != "https") return false
        val mine = server().let { if (it.isBlank()) null else Uri.parse(it) }
        val carios = Uri.parse(BuildConfig.CARIOS_URL)
        return (mine != null && u.host == mine.host && u.port == mine.port) || (u.host == carios.host)
    }

    private inner class Client : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            val u = request.url
            if (u.scheme == "santriquest") {
                when (u.host) {
                    // Hanya halaman atur.html di dalam aplikasi yang boleh menyimpan alamat server.
                    "atur" -> if (view.url?.startsWith(setupPage) == true) {
                        val origin = originOf(u.getQueryParameter("server") ?: "")
                        if (origin == null) Toast.makeText(this@MainActivity, "Alamat harus diawali https://", Toast.LENGTH_LONG).show()
                        else { prefs.edit().putString("server", origin).apply(); view.loadUrl(origin) }
                    }
                    // Dari lobi: kembali ke halaman atur untuk mengganti server.
                    "atur-ulang" -> if (BuildConfig.SERVER_URL.isBlank()) view.loadUrl(setupPage)
                }
                return true
            }
            if (allowedInApp(u)) return false
            try { startActivity(Intent(Intent.ACTION_VIEW, u)) } catch (_: ActivityNotFoundException) {}
            return true
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame && view.url != setupPage && server().isBlank()) view.loadUrl(setupPage)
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

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    @Suppress("OVERRIDE_DEPRECATION", "DEPRECATION")
    override fun onBackPressed() {
        if (web.canGoBack()) web.goBack() else super.onBackPressed()
    }

    override fun onPause() { super.onPause(); CookieManager.getInstance().flush(); web.onPause() }
    override fun onResume() { super.onResume(); web.onResume() }
}
