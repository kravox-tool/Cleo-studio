package com.example.bridge

import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.example.ai.AiFixOutcome
import com.example.ai.GeminiFixClient
import com.example.data.CleoProjectEntity
import com.example.data.CleoRepository
import com.example.sbl.SannyLibraryManager
import com.example.sbl.SblSyncOutcome
import com.example.security.ApiKeyVault
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

class WebBridge(
    private val webView: WebView,
    private val repository: CleoRepository,
    private val apiKeyVault: ApiKeyVault,
    private val geminiFixClient: GeminiFixClient,
    private val sannyLibraryManager: SannyLibraryManager,
    private val scope: CoroutineScope,
    private val onThemeChanged: (String) -> Unit,
    private val onRequestOpenDocument: () -> Unit,
    private val onRequestCreateDocument: (fileName: String, base64Bytes: String) -> Unit
) {
    private val mainHandler = Handler(Looper.getMainLooper())

    @JavascriptInterface
    fun getInitialState() {
        scope.launch(Dispatchers.IO) {
            val projects = repository.loadProjects()
            val theme = repository.getSavedTheme()
            val hasKey = apiKeyVault.hasApiKey()
            val payload = JSONObject().apply {
                put("theme", theme)
                put("hasApiKey", hasKey)
                put("projects", projectsToJsonArray(projects))
            }
            mainHandler.post { onThemeChanged(theme) }
            emitJs("window.onInitialStateLoaded && window.onInitialStateLoaded(${JSONObject.quote(payload.toString())});")

            // Load cached GitHub Sanny Builder Library asynchronously after first frame
            val cachedCatalog = sannyLibraryManager.loadCachedCatalogJson()
            if (!cachedCatalog.isNullOrEmpty()) {
                emitJs("window.onSannyLibraryLoaded && window.onSannyLibraryLoaded(${JSONObject.quote(cachedCatalog)});")
            }
        }
    }

    @JavascriptInterface
    fun syncSannyLibrary() {
        scope.launch(Dispatchers.IO) {
            when (val outcome = sannyLibraryManager.syncFromGitHub()) {
                is SblSyncOutcome.Success -> {
                    val payload = JSONObject().apply {
                        put("success", true)
                        put("catalogJson", outcome.catalogJson)
                        put("commandCount", outcome.commandCount)
                        put("dotCount", outcome.dotCount)
                        put("enumCount", outcome.enumCount)
                        put("syncedAt", outcome.syncedAt)
                    }
                    emitJs("window.onSannyLibrarySyncResult && window.onSannyLibrarySyncResult(${JSONObject.quote(payload.toString())});")
                }
                is SblSyncOutcome.Failure -> {
                    val payload = JSONObject().apply {
                        put("success", false)
                        put("error", outcome.message)
                    }
                    emitJs("window.onSannyLibrarySyncResult && window.onSannyLibrarySyncResult(${JSONObject.quote(payload.toString())});")
                }
            }
        }
    }

    @JavascriptInterface
    fun clearSannyLibraryCache() {
        scope.launch(Dispatchers.IO) {
            sannyLibraryManager.clearCache()
            emitJs("window.onSannyLibraryCleared && window.onSannyLibraryCleared();")
            emitToast("Catálogo de GitHub restablecido al motor integrado", false)
        }
    }

    @JavascriptInterface
    fun saveProject(jsonStr: String) {
        scope.launch(Dispatchers.IO) {
            try {
                val obj = JSONObject(jsonStr)
                val entity = CleoProjectEntity(
                    id = obj.getString("id"),
                    fileName = obj.getString("fileName"),
                    format = obj.optString("format", "csa"),
                    description = obj.optString("description", ""),
                    sourceCode = obj.getString("sourceCode"),
                    compiledBase64 = obj.optString("compiledBase64", ""),
                    byteSize = obj.optInt("byteSize", 0),
                    updatedAt = obj.optLong("updatedAt", System.currentTimeMillis())
                )
                val updated = repository.saveProject(entity)
                val arrayJson = projectsToJsonArray(updated).toString()
                emitJs("window.onProjectsUpdated && window.onProjectsUpdated(${JSONObject.quote(arrayJson)});")
            } catch (e: Exception) {
                emitToast("Error al guardar: ${e.message ?: "desconocido"}", true)
            }
        }
    }

    @JavascriptInterface
    fun deleteProject(id: String) {
        scope.launch(Dispatchers.IO) {
            val updated = repository.deleteProject(id)
            val arrayJson = projectsToJsonArray(updated).toString()
            emitJs("window.onProjectsUpdated && window.onProjectsUpdated(${JSONObject.quote(arrayJson)});")
        }
    }

    @JavascriptInterface
    fun setTheme(theme: String) {
        val normalized = if (theme == "dark") "dark" else "light"
        scope.launch(Dispatchers.IO) {
            repository.saveTheme(normalized)
        }
        mainHandler.post {
            onThemeChanged(normalized)
        }
    }

    @JavascriptInterface
    fun hasApiKey(): Boolean {
        return apiKeyVault.hasApiKey()
    }

    @JavascriptInterface
    fun saveApiKey(apiKey: String) {
        scope.launch(Dispatchers.IO) {
            val cleaned = apiKey.trim()
            if (cleaned.isEmpty()) {
                emitToast("Ingresa una API Key válida de Google AI Studio.", true)
                return@launch
            }
            apiKeyVault.saveApiKey(cleaned)
            emitJs("window.onApiKeyStatusChanged && window.onApiKeyStatusChanged(true);")
            emitToast("API Key guardada de forma segura", false)
        }
    }

    @JavascriptInterface
    fun clearApiKey() {
        scope.launch(Dispatchers.IO) {
            apiKeyVault.clearApiKey()
            emitJs("window.onApiKeyStatusChanged && window.onApiKeyStatusChanged(false);")
            emitToast("API Key eliminada del dispositivo", false)
        }
    }

    @JavascriptInterface
    fun fixScriptWithAi(sourceCode: String, errorsSummary: String, format: String) {
        scope.launch(Dispatchers.IO) {
            val key = apiKeyVault.getApiKey()
            if (key.isNullOrBlank()) {
                emitJs("window.onAiKeyRequired && window.onAiKeyRequired();")
                return@launch
            }
            val outcome = geminiFixClient.fixCleoScript(key, sourceCode, errorsSummary, format)
            val payload = JSONObject().apply {
                when (outcome) {
                    is AiFixOutcome.Success -> {
                        put("success", true)
                        put("fixedCode", outcome.fixedCode)
                    }
                    is AiFixOutcome.Failure -> {
                        put("success", false)
                        put("error", outcome.message)
                        put("invalidKey", outcome.isInvalidKey)
                    }
                }
            }
            emitJs("window.onAiFixResult && window.onAiFixResult(${JSONObject.quote(payload.toString())});")
        }
    }

    @JavascriptInterface
    fun pickBinaryFile() {
        mainHandler.post {
            onRequestOpenDocument()
        }
    }

    @JavascriptInterface
    fun exportBinaryFile(fileName: String, base64Bytes: String) {
        mainHandler.post {
            onRequestCreateDocument(fileName, base64Bytes)
        }
    }

    fun notifyFileImported(fileName: String, base64Bytes: String, byteLength: Int) {
        val payload = JSONObject().apply {
            put("fileName", fileName)
            put("base64Bytes", base64Bytes)
            put("byteLength", byteLength)
        }
        emitJs("window.onFileImported && window.onFileImported(${JSONObject.quote(payload.toString())});")
    }

    fun emitToast(message: String, isError: Boolean = false) {
        emitJs("window.showToast && window.showToast(${JSONObject.quote(message)}, $isError);")
    }

    fun emitJs(script: String) {
        mainHandler.post {
            webView.evaluateJavascript(script, null)
        }
    }

    private fun projectsToJsonArray(list: List<CleoProjectEntity>): JSONArray {
        val arr = JSONArray()
        for (p in list) {
            arr.put(
                JSONObject().apply {
                    put("id", p.id)
                    put("fileName", p.fileName)
                    put("format", p.format)
                    put("description", p.description)
                    put("sourceCode", p.sourceCode)
                    put("compiledBase64", p.compiledBase64)
                    put("byteSize", p.byteSize)
                    put("updatedAt", p.updatedAt)
                }
            )
        }
        return arr
    }
}
