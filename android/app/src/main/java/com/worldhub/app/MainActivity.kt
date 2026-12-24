package com.worldhub.app

import android.app.Activity
import android.os.Bundle
import android.os.Build
import android.webkit.SslErrorHandler
import android.net.http.SslError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.content.Intent
import android.content.ActivityNotFoundException
import android.net.Uri
import android.view.KeyEvent
import android.view.Gravity
import android.widget.TextView

class MainActivity : Activity() {
    private lateinit var webView: WebView

    // Primary GitHub Pages site, with the active Supabase-hosted site as backup.
    private val homeUrls = listOf(
        "https://muzamiltofail8900-droid.github.io/Global-humas-need/",
        "https://fhwtjzvlnusexvuqbcek.supabase.co/functions/v1/worldhub-web/"
    )
    private var activeUrlIndex = 0
    private var hasShownOfflinePage = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        try {
        webView = WebView(this)
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            javaScriptCanOpenWindowsAutomatically = false
            setSupportMultipleWindows(false)
            mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) safeBrowsingEnabled = true
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                return routeUrl(request.url)
            }

            @Suppress("DEPRECATION")
            override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean {
                return routeUrl(Uri.parse(url))
            }

            override fun onReceivedError(
                view: WebView,
                request: WebResourceRequest,
                error: android.webkit.WebResourceError
            ) {
                super.onReceivedError(view, request, error)
                if (request.isForMainFrame && isCurrentHomeUrl(request.url.toString())) {
                    loadNextHomeUrl()
                }
            }

            override fun onReceivedHttpError(
                view: WebView,
                request: WebResourceRequest,
                errorResponse: android.webkit.WebResourceResponse
            ) {
                super.onReceivedHttpError(view, request, errorResponse)
                if (request.isForMainFrame &&
                    errorResponse.statusCode >= 400 &&
                    isCurrentHomeUrl(request.url.toString())
                ) {
                    loadNextHomeUrl()
                }
            }

            override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) {
                // Never bypass certificate errors. Try the alternate HTTPS host instead.
                handler.cancel()
                if (isCurrentHomeUrl(error.url)) loadNextHomeUrl()
            }
        }

        setContentView(webView)
        if (savedInstanceState != null && webView.restoreState(savedInstanceState) != null) {
            // Restore the existing page/navigation state.
        } else {
            loadHomeUrl(0)
        }
        } catch (error: Exception) {
            // Keep the launcher activity alive if Android's WebView provider fails to initialize.
            showStartupError()
        }
    }

    private fun showStartupError() {
        val message = TextView(this).apply {
            text = "WORLDHUB could not start its web component. Please update Android System WebView or Chrome, then reopen the app."
            textSize = 16f
            gravity = Gravity.CENTER
            setPadding(32, 32, 32, 32)
        }
        setContentView(message)
    }

    private fun routeUrl(uri: Uri): Boolean {
        val host = uri.host ?: return true
        if (uri.scheme == "https" &&
            (host == "muzamiltofail8900-droid.github.io" ||
             host == "fhwtjzvlnusexvuqbcek.supabase.co")
        ) {
            return false
        }

        if (uri.scheme == "https" || uri.scheme == "mailto" || uri.scheme == "tel") {
            try {
                startActivity(Intent(Intent.ACTION_VIEW, uri))
            } catch (_: ActivityNotFoundException) {
                // Keep the app open if no external handler is installed.
            }
        }
        return true
    }

    private fun isCurrentHomeUrl(url: String): Boolean =
        activeUrlIndex in homeUrls.indices && url.startsWith(homeUrls[activeUrlIndex])

    private fun loadHomeUrl(index: Int) {
        if (index >= homeUrls.size) {
            showOfflinePage()
            return
        }
        activeUrlIndex = index
        hasShownOfflinePage = false
        webView.loadUrl(homeUrls[index])
    }

    private fun loadNextHomeUrl() {
        if (hasShownOfflinePage) return
        if (activeUrlIndex + 1 < homeUrls.size) {
            loadHomeUrl(activeUrlIndex + 1)
        } else {
            showOfflinePage()
        }
    }

    private fun showOfflinePage() {
        if (hasShownOfflinePage) return
        hasShownOfflinePage = true
        val primary = homeUrls.first()
        val backup = homeUrls.last()
        val html = """
            <!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">
            <meta charset="utf-8"><title>WORLDHUB connection</title>
            <style>body{font-family:Arial,sans-serif;background:#f4f7fb;color:#172033;padding:28px;line-height:1.5}
            main{max-width:520px;margin:12vh auto;background:white;padding:26px;border-radius:16px}
            a{display:block;margin-top:16px;padding:13px;background:#1457c5;color:white;text-align:center;
            text-decoration:none;border-radius:9px}</style></head><body><main>
            <h2>WORLDHUB is temporarily unavailable</h2>
            <p>Please check your internet connection and try again. The app has not changed your account data.</p>
            <a href="$primary">Retry main website</a><a href="$backup">Try backup website</a>
            </main></body></html>
        """.trimIndent()
        webView.loadDataWithBaseURL(primary, html, "text/html", "UTF-8", null)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        if (::webView.isInitialized) webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) webView.onResume()
    }

    override fun onPause() {
        if (::webView.isInitialized) webView.onPause()
        super.onPause()
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent): Boolean {
        if (keyCode == KeyEvent.KEYCODE_BACK && ::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
            return true
        }
        return super.onKeyDown(keyCode, event)
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            webView.stopLoading()
            webView.webViewClient = WebViewClient()
            webView.destroy()
        }
        super.onDestroy()
    }
}
