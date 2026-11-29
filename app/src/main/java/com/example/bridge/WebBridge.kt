package com.example.bridge

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.example.ai.AiFixOutcome
import com.example.ai.GeminiFixClient
import com.example.data.CleoProjectEntity
import com.example.data.CleoRepository
import com.example.github.GitHubActionsCompiler
import com.example.github.GitHubBuildOutcome
import com.example.github.GitHubRepoResetOutcome
import com.example.github.GitHubTokenCheck
import com.example.sbl.SannyLibraryManager
import com.example.sbl.SblSyncOutcome
import com.example.security.ApiKeyVault
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

class WebBridge(
    private val webView: WebView,
    private val repository: CleoRepository,
    private val apiKeyVault: ApiKeyVault,
    private val geminiFixClient: GeminiFixClient,
    private val sannyLibraryManager: SannyLibraryManager,
    private val gitHubActionsCompiler: GitHubActionsCompiler,
    private val scope: CoroutineScope,
    private val onThemeChanged: (String) -> Unit,
    private val onRequestOpenDocument: () -> Unit,
    private val onRequestCreateDocument: (fileName: String, base64Bytes: String) -> Unit
) {
    private val mainHandler = Handler(Looper.getMainLooper())
    @Volatile
    private var activeGitHubJob: Job? = null

    @JavascriptInterface
    fun getInitialState() {
        scope.launch(Dispatchers.IO) {
            val projects = repository.loadProjects()
            val theme = repository.getSavedTheme()
            val hasKey = apiKeyVault.hasApiKey()
            val hasGhToken = apiKeyVault.hasGitHubToken()
            val ghOwner = apiKeyVault.getGitHubOwner()
            val ghRepo = apiKeyVault.getGitHubRepo()
            val payload = JSONObject().apply {
                put("theme", theme)
                put("hasApiKey", hasKey)
                put("hasGitHubToken", hasGhToken)
                put("githubOwner", ghOwner)
                put("githubRepo", ghRepo)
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
    fun retryOnlineLookup() {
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
                    emitJs("window.onOnlineRetryResult && window.onOnlineRetryResult(${JSONObject.quote(payload.toString())});")
                }
                is SblSyncOutcome.Failure -> {
                    val payload = JSONObject().apply {
                        put("success", false)
                        put("error", outcome.message)
                    }
                    emitJs("window.onOnlineRetryResult && window.onOnlineRetryResult(${JSONObject.quote(payload.toString())});")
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
    fun hasGitHubToken(): Boolean {
        return apiKeyVault.hasGitHubToken()
    }

    @JavascriptInterface
    fun saveGitHubToken(rawToken: String) {
        scope.launch(Dispatchers.IO) {
            val cleaned = rawToken.trim()
            if (cleaned.isEmpty()) {
                val errPayload = JSONObject().apply {
                    put("connected", false)
                    put("validating", false)
                    put("error", "Ingresa tu Personal Access Token (API Key) de GitHub.")
                }
                emitJs("window.onGitHubTokenStatus && window.onGitHubTokenStatus(${JSONObject.quote(errPayload.toString())});")
                return@launch
            }

            if (!hasInternetConnection()) {
                val offlinePayload = JSONObject().apply {
                    put("connected", apiKeyVault.hasGitHubToken())
                    put("owner", apiKeyVault.getGitHubOwner())
                    put("repo", apiKeyVault.getGitHubRepo())
                    put("error", "Necesitas conexión a internet para validar y guardar tu API Key de GitHub.")
                }
                emitJs("window.onGitHubTokenStatus && window.onGitHubTokenStatus(${JSONObject.quote(offlinePayload.toString())});")
                emitToast("Necesitas conexión a internet para validar tu API Key de GitHub.", true)
                return@launch
            }

            when (val check = gitHubActionsCompiler.validateToken(cleaned)) {
                is GitHubTokenCheck.Valid -> {
                    apiKeyVault.saveGitHubToken(cleaned)
                    val repoName = ApiKeyVault.DEFAULT_GH_REPO
                    apiKeyVault.saveGitHubRepoMeta(check.username, repoName)
                    val payload = JSONObject().apply {
                        put("connected", true)
                        put("owner", check.username)
                        put("repo", repoName)
                    }
                    emitJs("window.onGitHubTokenStatus && window.onGitHubTokenStatus(${JSONObject.quote(payload.toString())});")
                    emitToast("GitHub conectado como @${check.username}", false)
                }
                is GitHubTokenCheck.Invalid -> {
                    val payload = JSONObject().apply {
                        put("connected", apiKeyVault.hasGitHubToken())
                        put("owner", apiKeyVault.getGitHubOwner())
                        put("repo", apiKeyVault.getGitHubRepo())
                        put("error", check.message)
                    }
                    emitJs("window.onGitHubTokenStatus && window.onGitHubTokenStatus(${JSONObject.quote(payload.toString())});")
                    emitToast(check.message, true)
                }
            }
        }
    }

    @JavascriptInterface
    fun clearGitHubToken() {
        scope.launch(Dispatchers.IO) {
            activeGitHubJob?.cancel()
            apiKeyVault.clearGitHubToken()
            val payload = JSONObject().apply {
                put("connected", false)
                put("owner", "")
                put("repo", ApiKeyVault.DEFAULT_GH_REPO)
            }
            emitJs("window.onGitHubTokenStatus && window.onGitHubTokenStatus(${JSONObject.quote(payload.toString())});")
            emitToast("Token de GitHub eliminado del dispositivo", false)
        }
    }

    @JavascriptInterface
    fun compileWithGitHubActions(sourceCode: String, fileName: String, format: String) {
        activeGitHubJob?.cancel()
        activeGitHubJob = scope.launch(Dispatchers.IO) {
            val token = apiKeyVault.getGitHubToken()
            if (token.isNullOrBlank()) {
                val failPayload = JSONObject().apply {
                    put("success", false)
                    put("error", "Primero configura y guarda tu token (API Key) de GitHub.")
                }
                emitJs("window.onGitHubBuildResult && window.onGitHubBuildResult(${JSONObject.quote(failPayload.toString())});")
                return@launch
            }

            if (!hasInternetConnection()) {
                val offlinePayload = JSONObject().apply {
                    put("success", false)
                    put("error", "Sin conexión a internet. Conéctate a Wi-Fi o datos móviles para subir el código y compilar en GitHub.")
                }
                emitJs("window.onGitHubBuildResult && window.onGitHubBuildResult(${JSONObject.quote(offlinePayload.toString())});")
                emitToast("Sin conexión a internet para subir el código a GitHub.", true)
                return@launch
            }

            try {
                val outcome = gitHubActionsCompiler.compileScript(
                    token = token,
                    sourceCode = sourceCode,
                    requestedFileName = fileName,
                    requestedFormat = format,
                    repoName = apiKeyVault.getGitHubRepo().ifBlank { ApiKeyVault.DEFAULT_GH_REPO },
                    onProgress = { prog ->
                        val pObj = JSONObject().apply {
                            put("stage", prog.stage)
                            put("title", prog.title)
                            put("detail", prog.detail)
                            put("percent", prog.percent)
                        }
                        emitJs("window.onGitHubBuildProgress && window.onGitHubBuildProgress(${JSONObject.quote(pObj.toString())});")
                    }
                )

                val resObj = JSONObject().apply {
                    when (outcome) {
                        is GitHubBuildOutcome.Success -> {
                            apiKeyVault.saveGitHubRepoMeta(outcome.owner, outcome.repo)
                            put("success", true)
                            put("fileName", outcome.fileName)
                            put("format", outcome.format)
                            put("base64Bytes", outcome.base64Bytes)
                            put("byteSize", outcome.byteSize)
                            put("owner", outcome.owner)
                            put("repo", outcome.repo)
                            put("runUrl", outcome.runUrl)
                        }
                        is GitHubBuildOutcome.Failure -> {
                            put("success", false)
                            put("error", outcome.message)
                            put("logText", outcome.logText)
                            put("runUrl", outcome.runUrl)
                        }
                    }
                }
                emitJs("window.onGitHubBuildResult && window.onGitHubBuildResult(${JSONObject.quote(resObj.toString())});")
            } catch (_: CancellationException) {
                val cancelObj = JSONObject().apply {
                    put("success", false)
                    put("cancelled", true)
                    put("error", "Compilación cancelada.")
                }
                emitJs("window.onGitHubBuildResult && window.onGitHubBuildResult(${JSONObject.quote(cancelObj.toString())});")
            }
        }
    }

    @JavascriptInterface
    fun cancelGitHubCompile() {
        activeGitHubJob?.cancel()
        activeGitHubJob = null
    }

    @JavascriptInterface
    fun recreateGitHubRepo() {
        scope.launch(Dispatchers.IO) {
            val token = apiKeyVault.getGitHubToken()
            if (token.isNullOrBlank()) {
                val payload = JSONObject().apply {
                    put("success", false)
                    put("error", "Primero configura tu API Key (Token) de GitHub.")
                }
                emitJs("window.onGitHubRepoResetResult && window.onGitHubRepoResetResult(${JSONObject.quote(payload.toString())});")
                emitToast("Primero configura tu API Key de GitHub.", true)
                return@launch
            }

            if (!hasInternetConnection()) {
                val payload = JSONObject().apply {
                    put("success", false)
                    put("error", "Necesitas conexión a internet para eliminar y recrear el repositorio en GitHub.")
                }
                emitJs("window.onGitHubRepoResetResult && window.onGitHubRepoResetResult(${JSONObject.quote(payload.toString())});")
                emitToast("Necesitas conexión a internet para reiniciar el repo.", true)
                return@launch
            }

            val repoName = apiKeyVault.getGitHubRepo().ifBlank { ApiKeyVault.DEFAULT_GH_REPO }
            when (val outcome = gitHubActionsCompiler.recreateRepository(token, repoName)) {
                is GitHubRepoResetOutcome.Success -> {
                    apiKeyVault.saveGitHubRepoMeta(outcome.owner, outcome.repo)
                    val payload = JSONObject().apply {
                        put("success", true)
                        put("owner", outcome.owner)
                        put("repo", outcome.repo)
                    }
                    emitJs("window.onGitHubRepoResetResult && window.onGitHubRepoResetResult(${JSONObject.quote(payload.toString())});")
                    emitToast("Repositorio ${outcome.owner}/${outcome.repo} recreado limpio", false)
                }
                is GitHubRepoResetOutcome.Failure -> {
                    val payload = JSONObject().apply {
                        put("success", false)
                        put("error", outcome.message)
                    }
                    emitJs("window.onGitHubRepoResetResult && window.onGitHubRepoResetResult(${JSONObject.quote(payload.toString())});")
                    emitToast(outcome.message, true)
                }
            }
        }
    }

    private fun hasInternetConnection(): Boolean {
        return runCatching {
            val cm = webView.context.applicationContext
                .getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
                ?: return true
            val network = cm.activeNetwork ?: return false
            val caps = cm.getNetworkCapabilities(network) ?: return false
            caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        }.getOrDefault(true)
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
