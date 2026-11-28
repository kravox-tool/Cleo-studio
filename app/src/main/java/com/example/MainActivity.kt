package com.example

import android.annotation.SuppressLint
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.provider.OpenableColumns
import android.util.Base64
import android.view.View
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.lifecycleScope
import com.example.ai.GeminiFixClient
import com.example.bridge.WebBridge
import com.example.data.CleoRepository
import com.example.github.GitHubActionsCompiler
import com.example.sbl.SannyLibraryManager
import com.example.security.ApiKeyVault
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {

    private lateinit var rootContainer: FrameLayout
    private lateinit var webView: WebView
    private val repository: CleoRepository by lazy { CleoRepository(applicationContext) }
    private val apiKeyVault: ApiKeyVault by lazy { ApiKeyVault(applicationContext) }
    private val geminiFixClient: GeminiFixClient by lazy { GeminiFixClient() }
    private val sannyLibraryManager: SannyLibraryManager by lazy { SannyLibraryManager(applicationContext) }
    private val gitHubActionsCompiler: GitHubActionsCompiler by lazy { GitHubActionsCompiler() }
    private lateinit var webBridge: WebBridge

    private var pendingExportBase64: String? = null

    private val openDocumentLauncher = registerForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri: Uri? ->
        if (uri == null) return@registerForActivityResult
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val fileName = resolveFileName(uri) ?: "imported_mod.csa"
                val bytes = contentResolver.openInputStream(uri)?.use { it.readBytes() }
                if (bytes == null || bytes.isEmpty()) {
                    webBridge.emitToast("El archivo seleccionado está vacío.", true)
                    return@launch
                }
                val base64 = Base64.encodeToString(bytes, Base64.NO_WRAP)
                webBridge.notifyFileImported(fileName, base64, bytes.size)
            } catch (e: Exception) {
                webBridge.emitToast("No se pudo leer el archivo: ${e.message ?: "error"}", true)
            }
        }
    }

    private val createDocumentLauncher = registerForActivityResult(
        ActivityResultContracts.CreateDocument("application/octet-stream")
    ) { uri: Uri? ->
        val encoded = pendingExportBase64
        pendingExportBase64 = null
        if (uri == null || encoded.isNullOrEmpty()) return@registerForActivityResult
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val bytes = Base64.decode(encoded, Base64.DEFAULT)
                contentResolver.openOutputStream(uri)?.use { out ->
                    out.write(bytes)
                    out.flush()
                }
                webBridge.emitToast("Binario guardado (${bytes.size} bytes)", false)
            } catch (e: Exception) {
                webBridge.emitToast("Error al exportar: ${e.message ?: "error"}", true)
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
        )
        super.onCreate(savedInstanceState)

        rootContainer = FrameLayout(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#F4F6F1"))
        }

        webView = WebView(this).apply {
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
            setLayerType(View.LAYER_TYPE_HARDWARE, null)
            overScrollMode = View.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                allowFileAccess = true
                allowFileAccessFromFileURLs = true
                allowUniversalAccessFromFileURLs = true
                useWideViewPort = true
                loadWithOverviewMode = true
                mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
                cacheMode = WebSettings.LOAD_DEFAULT
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
            }

            webChromeClient = WebChromeClient()
            webViewClient = object : WebViewClient() {}
        }

        webBridge = WebBridge(
            webView = webView,
            repository = repository,
            apiKeyVault = apiKeyVault,
            geminiFixClient = geminiFixClient,
            sannyLibraryManager = sannyLibraryManager,
            gitHubActionsCompiler = gitHubActionsCompiler,
            scope = lifecycleScope,
            onThemeChanged = { theme -> applySystemBarTheme(theme) },
            onRequestOpenDocument = {
                openDocumentLauncher.launch(arrayOf("*/*"))
            },
            onRequestCreateDocument = { fileName, base64Bytes ->
                pendingExportBase64 = base64Bytes
                createDocumentLauncher.launch(fileName)
            }
        )

        webView.addJavascriptInterface(webBridge, "AndroidBridge")
        rootContainer.addView(webView)

        // Pad the FrameLayout wrapper (not WebView directly) so HTML viewport never overlaps status/nav bars
        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, windowInsets ->
            val safeArea = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            val ime = windowInsets.getInsets(WindowInsetsCompat.Type.ime())
            val bottomInset = maxOf(safeArea.bottom, ime.bottom)
            view.setPadding(safeArea.left, safeArea.top, safeArea.right, bottomInset)
            WindowInsetsCompat.CONSUMED
        }

        setContentView(rootContainer)
        webView.loadUrl("file:///android_asset/ui/index.html")

        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    if (webView.canGoBack()) {
                        webView.goBack()
                    } else {
                        webView.evaluateJavascript(
                            "(window.handleSystemBack ? window.handleSystemBack() : false)"
                        ) { result ->
                            if (result != "true") {
                                isEnabled = false
                                onBackPressedDispatcher.onBackPressed()
                            }
                        }
                    }
                }
            }
        )
    }

    private fun applySystemBarTheme(theme: String) {
        val isLight = theme != "dark"
        val bgColor = if (isLight) Color.parseColor("#F4F6F1") else Color.parseColor("#0D130F")
        rootContainer.setBackgroundColor(bgColor)
        window.decorView.setBackgroundColor(bgColor)
        webView.setBackgroundColor(bgColor)
        WindowInsetsControllerCompat(window, window.decorView).apply {
            isAppearanceLightStatusBars = isLight
            isAppearanceLightNavigationBars = isLight
        }
    }

    private fun resolveFileName(uri: Uri): String? {
        contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)
            ?.use { cursor ->
                if (cursor.moveToFirst()) {
                    val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                    if (idx >= 0) return cursor.getString(idx)
                }
            }
        return uri.lastPathSegment?.substringAfterLast('/')
    }

    override fun onDestroy() {
        webView.removeJavascriptInterface("AndroidBridge")
        webView.destroy()
        super.onDestroy()
    }
}
