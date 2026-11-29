package com.example.github

import android.util.Base64
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.ByteArrayInputStream
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.ConnectException
import java.net.HttpURLConnection
import java.net.NoRouteToHostException
import java.net.SocketException
import java.net.SocketTimeoutException
import java.net.URL
import java.net.UnknownHostException
import java.net.UnknownServiceException
import java.util.zip.ZipInputStream
import javax.net.ssl.SSLException

sealed class GitHubTokenCheck {
    data class Valid(val username: String) : GitHubTokenCheck()
    data class Invalid(val message: String) : GitHubTokenCheck()
}

data class GitHubBuildProgress(
    val stage: String,
    val title: String,
    val detail: String,
    val percent: Int
)

sealed class GitHubBuildOutcome {
    data class Success(
        val fileName: String,
        val format: String,
        val base64Bytes: String,
        val byteSize: Int,
        val owner: String,
        val repo: String,
        val runUrl: String
    ) : GitHubBuildOutcome()

    data class Failure(
        val message: String,
        val logText: String = "",
        val runUrl: String = ""
    ) : GitHubBuildOutcome()
}

sealed class GitHubRepoResetOutcome {
    data class Success(val owner: String, val repo: String) : GitHubRepoResetOutcome()
    data class Failure(val message: String) : GitHubRepoResetOutcome()
}

class GitHubActionsCompiler {

    suspend fun validateToken(rawToken: String): GitHubTokenCheck = withContext(Dispatchers.IO) {
        val token = rawToken.trim()
        if (token.isEmpty()) {
            return@withContext GitHubTokenCheck.Invalid("Ingresa un token personal de GitHub válido.")
        }
        try {
            val res = apiRequest("GET", "$API_BASE/user", token)
            if (res.code == 401) {
                return@withContext GitHubTokenCheck.Invalid("Token de GitHub inválido o expirado (HTTP 401).")
            }
            if (res.code == 403) {
                return@withContext GitHubTokenCheck.Invalid("Permisos insuficientes en el token (HTTP 403).")
            }
            if (res.code !in 200..299) {
                return@withContext GitHubTokenCheck.Invalid("GitHub respondió HTTP ${res.code}: ${extractGitHubMessage(res.body)}")
            }
            val login = JSONObject(res.body).optString("login", "").trim()
            if (login.isEmpty()) {
                return@withContext GitHubTokenCheck.Invalid("No se pudo obtener el usuario de GitHub.")
            }
            GitHubTokenCheck.Valid(login)
        } catch (e: Exception) {
            if (isOfflineOrNetworkError(e)) {
                GitHubTokenCheck.Invalid("Necesitas conexión a internet para validar y guardar tu API Key de GitHub.")
            } else {
                GitHubTokenCheck.Invalid("No se pudo conectar con GitHub: ${e.message ?: "error de red"}")
            }
        }
    }

    suspend fun recreateRepository(
        token: String,
        repoName: String = DEFAULT_REPO_NAME
    ): GitHubRepoResetOutcome = withContext(Dispatchers.IO) {
        try {
            val cleanToken = token.trim()
            if (cleanToken.isEmpty()) {
                return@withContext GitHubRepoResetOutcome.Failure("Primero guarda tu API Key (Token) de GitHub.")
            }
            val owner = when (val check = validateToken(cleanToken)) {
                is GitHubTokenCheck.Valid -> check.username
                is GitHubTokenCheck.Invalid -> return@withContext GitHubRepoResetOutcome.Failure(check.message)
            }

            val existing = apiRequest("GET", "$API_BASE/repos/$owner/$repoName", cleanToken)
            if (existing.code in 200..299) {
                val delRes = apiRequest("DELETE", "$API_BASE/repos/$owner/$repoName", cleanToken)
                if (delRes.code == 403 || delRes.code == 404) {
                    if (delRes.code == 403) {
                        return@withContext GitHubRepoResetOutcome.Failure(
                            "Tu token de GitHub no tiene permiso para eliminar repositorios. Activa el scope 'delete_repo' en tu token e inténtalo de nuevo."
                        )
                    }
                } else if (delRes.code !in 200..299) {
                    return@withContext GitHubRepoResetOutcome.Failure(
                        "No se pudo eliminar el repositorio actual (HTTP ${delRes.code}): ${extractGitHubMessage(delRes.body)}"
                    )
                }
                delay(1600L)
            } else if (existing.code != 404) {
                return@withContext GitHubRepoResetOutcome.Failure(
                    "No se pudo consultar el repositorio en GitHub: ${extractGitHubMessage(existing.body)}"
                )
            }

            var created = false
            var lastError: Exception? = null
            for (attempt in 1..2) {
                try {
                    ensureRepositoryExists(cleanToken, owner, repoName)
                    created = true
                    break
                } catch (e: Exception) {
                    lastError = e
                    if (attempt == 1) delay(1500L)
                }
            }
            if (!created) {
                throw lastError ?: IllegalStateException("No se pudo crear el repositorio nuevo en GitHub.")
            }

            ensureWorkflowExists(cleanToken, owner, repoName)
            GitHubRepoResetOutcome.Success(owner, repoName)
        } catch (ce: CancellationException) {
            throw ce
        } catch (e: Exception) {
            if (isOfflineOrNetworkError(e)) {
                GitHubRepoResetOutcome.Failure(
                    "Necesitas conexión a internet para eliminar y recrear el repositorio en GitHub."
                )
            } else {
                GitHubRepoResetOutcome.Failure(
                    e.message ?: "No se pudo recrear el repositorio en GitHub."
                )
            }
        }
    }

    suspend fun compileScript(
        token: String,
        sourceCode: String,
        requestedFileName: String,
        requestedFormat: String,
        repoName: String = DEFAULT_REPO_NAME,
        onProgress: (GitHubBuildProgress) -> Unit
    ): GitHubBuildOutcome = withContext(Dispatchers.IO) {
        try {
            val cleanToken = token.trim()
            if (cleanToken.isEmpty()) {
                return@withContext GitHubBuildOutcome.Failure("Configura primero tu token de GitHub.")
            }
            if (sourceCode.isBlank()) {
                return@withContext GitHubBuildOutcome.Failure("El código está vacío. Escribe o trae un script del editor.")
            }

            onProgress(
                GitHubBuildProgress(
                    stage = "validating",
                    title = "Verificando cuenta de GitHub",
                    detail = "Comprobando token y permisos de Actions...",
                    percent = 10
                )
            )

            val owner = when (val userCheck = validateToken(cleanToken)) {
                is GitHubTokenCheck.Valid -> userCheck.username
                is GitHubTokenCheck.Invalid -> return@withContext GitHubBuildOutcome.Failure(userCheck.message)
            }

            onProgress(
                GitHubBuildProgress(
                    stage = "preparing_repo",
                    title = "Preparando repositorio",
                    detail = "Configurando $owner/$repoName y el workflow de Sanny Builder...",
                    percent = 22
                )
            )

            val defaultBranch = ensureRepositoryExists(cleanToken, owner, repoName)
            val workflowUpdated = ensureWorkflowExists(cleanToken, owner, repoName)
            if (workflowUpdated) {
                delay(1500L)
            }

            val fmt = if (requestedFormat.equals("csi", ignoreCase = true)) "csi" else "csa"
            val sanitizedBase = requestedFileName
                .trim()
                .replace(Regex("\\.(txt|csa|csi|cs)$", RegexOption.IGNORE_CASE), "")
                .replace(Regex("[^a-zA-Z0-9_\\-]"), "_")
                .trim('_')
                .ifEmpty { "cleo_mod" }
            val finalOutputName = "$sanitizedBase.$fmt"
            val buildTag = "cs_${System.currentTimeMillis()}"

            onProgress(
                GitHubBuildProgress(
                    stage = "uploading",
                    title = "Subiendo código a GitHub",
                    detail = "Actualizando archivo único para compilar $finalOutputName...",
                    percent = 36
                )
            )

            upsertSingleSourceFile(cleanToken, owner, repoName, sourceCode, finalOutputName)
            cleanupLegacyBuildFolders(cleanToken, owner, repoName)
            dispatchWorkflow(cleanToken, owner, repoName, defaultBranch, finalOutputName, buildTag)

            onProgress(
                GitHubBuildProgress(
                    stage = "queued",
                    title = "En cola de GitHub Actions",
                    detail = "Esperando runner de Windows para ejecutar sanny.exe...",
                    percent = 48
                )
            )

            var runId = -1L
            var runUrl = "https://github.com/$owner/$repoName/actions"
            var conclusion = ""
            val maxAttempts = 80 // ~3.5 minutes max

            for (attempt in 1..maxAttempts) {
                delay(if (attempt <= 4) 2200L else 3000L)

                val runsRes = apiRequest(
                    "GET",
                    "$API_BASE/repos/$owner/$repoName/actions/workflows/$WORKFLOW_FILE_NAME/runs?event=workflow_dispatch&per_page=10",
                    cleanToken
                )
                if (runsRes.code in 200..299) {
                    val runsArr = JSONObject(runsRes.body).optJSONArray("workflow_runs")
                    if (runsArr != null && runsArr.length() > 0) {
                        val runObj = findMatchingRun(runsArr, buildTag) ?: continue
                        runId = runObj.optLong("id", -1L)
                        runUrl = runObj.optString("html_url", runUrl)
                        val status = runObj.optString("status", "")
                        conclusion = runObj.optString("conclusion", "")

                        if (status == "completed") {
                            break
                        } else if (status == "in_progress") {
                            val activeStep = fetchActiveStepName(cleanToken, owner, repoName, runId)
                            onProgress(
                                GitHubBuildProgress(
                                    stage = "compiling",
                                    title = "Compilando en GitHub Actions",
                                    detail = activeStep ?: "Ejecutando Sanny Builder CLI (--game sa_mobile)...",
                                    percent = (56 + (attempt.coerceAtMost(24))).coerceAtMost(84)
                                )
                            )
                        } else {
                            onProgress(
                                GitHubBuildProgress(
                                    stage = "queued",
                                    title = "En cola de GitHub Actions",
                                    detail = "Iniciando máquina Windows con Sanny Builder...",
                                    percent = 50
                                )
                            )
                        }
                    }
                }
            }

            if (runId <= 0L || conclusion.isEmpty()) {
                return@withContext GitHubBuildOutcome.Failure(
                    message = "El compilador en la nube tardó demasiado en responder. Revisa GitHub Actions.",
                    runUrl = runUrl
                )
            }

            onProgress(
                GitHubBuildProgress(
                    stage = "downloading",
                    title = if (conclusion == "success") "Descargando .$fmt compilado" else "Obteniendo registro de errores",
                    detail = "Extrayendo resultado desde GitHub Actions...",
                    percent = 90
                )
            )

            val artifactResult = downloadOutputArtifact(cleanToken, owner, repoName, runId, finalOutputName)

            onProgress(
                GitHubBuildProgress(
                    stage = "cleaning",
                    title = "Limpiando repositorio y Actions",
                    detail = "Eliminando artefactos temporales y compilaciones anteriores...",
                    percent = 96
                )
            )

            cleanupRunArtifactsAndOldRuns(
                token = cleanToken,
                owner = owner,
                repo = repoName,
                currentRunId = runId,
                artifactId = artifactResult.artifactId
            )

            if (conclusion == "success" && artifactResult.binaryBytes != null && artifactResult.binaryBytes.isNotEmpty()) {
                val b64 = Base64.encodeToString(artifactResult.binaryBytes, Base64.NO_WRAP)
                return@withContext GitHubBuildOutcome.Success(
                    fileName = artifactResult.binaryName ?: finalOutputName,
                    format = fmt,
                    base64Bytes = b64,
                    byteSize = artifactResult.binaryBytes.size,
                    owner = owner,
                    repo = repoName,
                    runUrl = runUrl
                )
            }

            val errLog = artifactResult.compileLog.ifBlank {
                "La compilación en GitHub Actions terminó con estado '$conclusion'."
            }
            GitHubBuildOutcome.Failure(
                message = "Sanny Builder detectó errores al compilar $finalOutputName.",
                logText = errLog,
                runUrl = runUrl
            )
        } catch (ce: CancellationException) {
            throw ce
        } catch (e: Exception) {
            if (isOfflineOrNetworkError(e)) {
                GitHubBuildOutcome.Failure(
                    message = "Sin conexión a internet. Conéctate a Wi-Fi o datos móviles para subir el código y compilar en GitHub."
                )
            } else {
                GitHubBuildOutcome.Failure(
                    message = e.message ?: "Error inesperado durante la compilación en GitHub."
                )
            }
        }
    }

    private fun ensureRepositoryExists(token: String, owner: String, repo: String): String {
        val check = apiRequest("GET", "$API_BASE/repos/$owner/$repo", token)
        if (check.code in 200..299) {
            return runCatching {
                JSONObject(check.body).optString("default_branch", "main").ifBlank { "main" }
            }.getOrDefault("main")
        }
        if (check.code != 404) {
            throw IllegalStateException("No se pudo acceder al repo $owner/$repo: ${extractGitHubMessage(check.body)}")
        }

        val createBody = JSONObject().apply {
            put("name", repo)
            put("description", "Compilador automático CLEO Studio con Sanny Builder en GitHub Actions")
            put("private", true)
            put("auto_init", true)
        }.toString()

        val createRes = apiRequest("POST", "$API_BASE/user/repos", token, createBody)
        if (createRes.code !in 200..299) {
            throw IllegalStateException(
                "No se pudo crear el repositorio automático (verifica scope 'repo'): ${extractGitHubMessage(createRes.body)}"
            )
        }
        val branch = runCatching {
            JSONObject(createRes.body).optString("default_branch", "main").ifBlank { "main" }
        }.getOrDefault("main")
        // Brief pause for GitHub git backend initialization after auto_init
        Thread.sleep(1500)
        return branch
    }

    private fun ensureWorkflowExists(token: String, owner: String, repo: String): Boolean {
        val path = ".github/workflows/$WORKFLOW_FILE_NAME"
        val getRes = apiRequest("GET", "$API_BASE/repos/$owner/$repo/contents/$path", token)
        var existingSha: String? = null
        if (getRes.code in 200..299) {
            val obj = JSONObject(getRes.body)
            existingSha = obj.optString("sha", "")
            val b64 = obj.optString("content", "").replace("\n", "")
            val decoded = runCatching {
                String(Base64.decode(b64, Base64.DEFAULT), Charsets.UTF_8)
            }.getOrDefault("")
            if (decoded.contains(WORKFLOW_VERSION_MARKER)) {
                return false
            }
        } else if (getRes.code != 404) {
            throw IllegalStateException(
                "No se pudo verificar el workflow de Actions: ${extractGitHubMessage(getRes.body)}"
            )
        }

        val encodedYaml = Base64.encodeToString(WORKFLOW_YAML.toByteArray(Charsets.UTF_8), Base64.NO_WRAP)
        val putBody = JSONObject().apply {
            put("message", "Configure CLEO Studio Sanny Builder workflow v2")
            put("content", encodedYaml)
            if (!existingSha.isNullOrEmpty()) {
                put("sha", existingSha)
            }
        }.toString()

        val putRes = apiRequest("PUT", "$API_BASE/repos/$owner/$repo/contents/$path", token, putBody)
        if (putRes.code !in 200..299) {
            throw IllegalStateException(
                "No se pudo configurar GitHub Actions (verifica scope 'workflow' en tu token): ${extractGitHubMessage(putRes.body)}"
            )
        }
        return true
    }

    private fun upsertSingleSourceFile(
        token: String,
        owner: String,
        repo: String,
        sourceCode: String,
        displayName: String
    ) {
        var existingSha: String? = null
        val getRes = runCatching {
            apiRequest("GET", "$API_BASE/repos/$owner/$repo/contents/$FIXED_SOURCE_PATH", token)
        }.getOrNull()

        if (getRes != null && getRes.code in 200..299) {
            val obj = JSONObject(getRes.body)
            existingSha = obj.optString("sha", "")
            val currentB64 = obj.optString("content", "").replace("\n", "")
            val currentText = runCatching {
                String(Base64.decode(currentB64, Base64.DEFAULT), Charsets.UTF_8)
            }.getOrNull()
            if (currentText == sourceCode) {
                return
            }
        }

        val encodedSrc = Base64.encodeToString(sourceCode.toByteArray(Charsets.UTF_8), Base64.NO_WRAP)
        val body = JSONObject().apply {
            put("message", "Update $FIXED_SOURCE_PATH for $displayName")
            put("content", encodedSrc)
            if (!existingSha.isNullOrEmpty()) {
                put("sha", existingSha)
            }
        }.toString()

        val res = apiRequest("PUT", "$API_BASE/repos/$owner/$repo/contents/$FIXED_SOURCE_PATH", token, body)
        if (res.code !in 200..299) {
            throw IllegalStateException("No se pudo actualizar el archivo fuente en GitHub: ${extractGitHubMessage(res.body)}")
        }
    }

    private fun cleanupLegacyBuildFolders(token: String, owner: String, repo: String) {
        runCatching {
            val srcRes = apiRequest("GET", "$API_BASE/repos/$owner/$repo/contents/src", token)
            if (srcRes.code !in 200..299) return
            val items = JSONArray(srcRes.body)
            var cleaned = 0
            for (i in 0 until items.length()) {
                if (cleaned >= 6) break
                val item = items.getJSONObject(i)
                val type = item.optString("type", "")
                val name = item.optString("name", "")
                val path = item.optString("path", "")
                if (type == "dir" && name.startsWith("b_") && path.isNotEmpty()) {
                    val dirRes = apiRequest("GET", "$API_BASE/repos/$owner/$repo/contents/$path", token)
                    if (dirRes.code in 200..299) {
                        val children = JSONArray(dirRes.body)
                        for (j in 0 until children.length()) {
                            val child = children.getJSONObject(j)
                            val childPath = child.optString("path", "")
                            val childSha = child.optString("sha", "")
                            if (childPath.isNotEmpty() && childSha.isNotEmpty()) {
                                val delBody = JSONObject().apply {
                                    put("message", "Cleanup legacy build folder $name")
                                    put("sha", childSha)
                                }.toString()
                                apiRequest("DELETE", "$API_BASE/repos/$owner/$repo/contents/$childPath", token, delBody)
                                cleaned++
                            }
                        }
                    }
                }
            }
        }
    }

    private fun dispatchWorkflow(
        token: String,
        owner: String,
        repo: String,
        branch: String,
        outputName: String,
        buildTag: String
    ) {
        val body = JSONObject().apply {
            put("ref", branch)
            put("inputs", JSONObject().apply {
                put("output_name", outputName)
                put("build_tag", buildTag)
            })
        }.toString()

        val res = apiRequest(
            "POST",
            "$API_BASE/repos/$owner/$repo/actions/workflows/$WORKFLOW_FILE_NAME/dispatches",
            token,
            body
        )
        if (res.code !in 200..299) {
            throw IllegalStateException("No se pudo iniciar GitHub Actions: ${extractGitHubMessage(res.body)}")
        }
    }

    private fun findMatchingRun(runsArr: JSONArray, buildTag: String): JSONObject? {
        for (i in 0 until runsArr.length()) {
            val runObj = runsArr.getJSONObject(i)
            if (runObj.optString("name", "").contains(buildTag)) {
                return runObj
            }
        }
        return null
    }

    private fun cleanupRunArtifactsAndOldRuns(
        token: String,
        owner: String,
        repo: String,
        currentRunId: Long,
        artifactId: Long
    ) {
        if (artifactId > 0L) {
            runCatching {
                apiRequest("DELETE", "$API_BASE/repos/$owner/$repo/actions/artifacts/$artifactId", token)
            }
        }

        runCatching {
            val listRes = apiRequest("GET", "$API_BASE/repos/$owner/$repo/actions/runs?per_page=30", token)
            if (listRes.code !in 200..299) return
            val runs = JSONObject(listRes.body).optJSONArray("workflow_runs") ?: return
            for (i in 0 until runs.length()) {
                val r = runs.getJSONObject(i)
                val id = r.optLong("id", -1L)
                val status = r.optString("status", "")
                if (id > 0L && id != currentRunId && status == "completed") {
                    apiRequest("DELETE", "$API_BASE/repos/$owner/$repo/actions/runs/$id", token)
                }
            }
        }
    }

    private fun fetchActiveStepName(token: String, owner: String, repo: String, runId: Long): String? {
        if (runId <= 0L) return null
        val jobsRes = runCatching {
            apiRequest("GET", "$API_BASE/repos/$owner/$repo/actions/runs/$runId/jobs", token)
        }.getOrNull() ?: return null
        if (jobsRes.code !in 200..299) return null
        val jobs = JSONObject(jobsRes.body).optJSONArray("jobs") ?: return null
        if (jobs.length() == 0) return null
        val steps = jobs.getJSONObject(0).optJSONArray("steps") ?: return null
        for (i in 0 until steps.length()) {
            val s = steps.getJSONObject(i)
            if (s.optString("status") == "in_progress") {
                return when (s.optString("name")) {
                    "Install Sanny Builder" -> "Instalando Sanny Builder v4 en Windows..."
                    "Compile CLEO Script" -> "Ejecutando sanny.exe --game sa_mobile..."
                    "Upload Compiled CLEO" -> "Empaquetando binario compilado..."
                    else -> s.optString("name")
                }
            }
        }
        return null
    }

    private data class ArtifactDownloadResult(
        val artifactId: Long,
        val binaryName: String?,
        val binaryBytes: ByteArray?,
        val compileLog: String
    )

    private fun downloadOutputArtifact(
        token: String,
        owner: String,
        repo: String,
        runId: Long,
        preferredOutputName: String
    ): ArtifactDownloadResult {
        val listRes = apiRequest("GET", "$API_BASE/repos/$owner/$repo/actions/runs/$runId/artifacts", token)
        if (listRes.code !in 200..299) {
            return ArtifactDownloadResult(-1L, null, null, "")
        }
        val artifacts = JSONObject(listRes.body).optJSONArray("artifacts") ?: JSONArray()
        if (artifacts.length() == 0) {
            return ArtifactDownloadResult(-1L, null, null, "")
        }
        val artifactObj = artifacts.getJSONObject(0)
        val artifactId = artifactObj.optLong("id", -1L)
        val zipUrl = artifactObj.optString("archive_download_url", "")
        if (zipUrl.isEmpty()) {
            return ArtifactDownloadResult(artifactId, null, null, "")
        }

        val zipBytes = downloadBytesWithGitHubRedirect(zipUrl, token)
            ?: return ArtifactDownloadResult(artifactId, null, null, "")

        var foundName: String? = null
        var foundBytes: ByteArray? = null
        val logBuilder = StringBuilder()

        ZipInputStream(ByteArrayInputStream(zipBytes)).use { zis ->
            var entry = zis.nextEntry
            while (entry != null) {
                if (!entry.isDirectory) {
                    val entryName = entry.name.substringAfterLast('/')
                    val data = zis.readBytes()
                    if (entryName.equals(preferredOutputName, ignoreCase = true) ||
                        entryName.endsWith(".csa", ignoreCase = true) ||
                        entryName.endsWith(".csi", ignoreCase = true) ||
                        entryName.endsWith(".cs", ignoreCase = true)
                    ) {
                        foundName = entryName
                        foundBytes = data
                    } else if (entryName.equals("compile.log", ignoreCase = true) ||
                        entryName.equals("sanny_stdout.txt", ignoreCase = true)
                    ) {
                        val txt = String(data, Charsets.UTF_8).trim()
                        if (txt.isNotEmpty()) {
                            if (logBuilder.isNotEmpty()) logBuilder.append('\n')
                            logBuilder.append(txt)
                        }
                    }
                }
                zis.closeEntry()
                entry = zis.nextEntry
            }
        }

        return ArtifactDownloadResult(artifactId, foundName, foundBytes, logBuilder.toString())
    }

    private fun downloadBytesWithGitHubRedirect(initialUrl: String, token: String): ByteArray? {
        var currentUrl = initialUrl
        var sendAuth = true

        for (hop in 0..5) {
            val conn = (URL(currentUrl).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                instanceFollowRedirects = false
                connectTimeout = 20_000
                readTimeout = 45_000
                setRequestProperty("User-Agent", "CLEO-Studio-Android/1.0")
                if (sendAuth) {
                    setRequestProperty("Authorization", "Bearer $token")
                    setRequestProperty("Accept", "application/vnd.github+json")
                    setRequestProperty("X-GitHub-Api-Version", "2022-11-28")
                }
            }
            try {
                val code = conn.responseCode
                if (code in listOf(301, 302, 303, 307, 308)) {
                    val location = conn.getHeaderField("Location") ?: return null
                    val nextHost = runCatching { URL(location).host }.getOrNull().orEmpty()
                    sendAuth = nextHost.equals("api.github.com", ignoreCase = true)
                    currentUrl = location
                    continue
                }
                if (code in 200..299) {
                    return conn.inputStream.use { it.readBytes() }
                }
                return null
            } finally {
                conn.disconnect()
            }
        }
        return null
    }

    private data class HttpResult(val code: Int, val body: String)

    private fun apiRequest(method: String, urlStr: String, token: String, jsonBody: String? = null): HttpResult {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 15_000
            readTimeout = 30_000
            setRequestProperty("Authorization", "Bearer $token")
            setRequestProperty("Accept", "application/vnd.github+json")
            setRequestProperty("X-GitHub-Api-Version", "2022-11-28")
            setRequestProperty("User-Agent", "CLEO-Studio-Android/1.0")
            if (jsonBody != null) {
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            }
        }
        return try {
            if (jsonBody != null) {
                OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { writer ->
                    writer.write(jsonBody)
                    writer.flush()
                }
            }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val body = stream?.use { s ->
                BufferedReader(InputStreamReader(s, Charsets.UTF_8)).readText()
            } ?: ""
            HttpResult(code, body)
        } finally {
            conn.disconnect()
        }
    }

    private fun extractGitHubMessage(rawBody: String): String {
        if (rawBody.isBlank()) return "sin detalle"
        return runCatching {
            JSONObject(rawBody).optString("message", rawBody)
        }.getOrDefault(rawBody).take(220)
    }

    private fun isOfflineOrNetworkError(err: Throwable?): Boolean {
        var cur = err
        var depth = 0
        while (cur != null && depth < 6) {
            if (cur is UnknownHostException ||
                cur is ConnectException ||
                cur is NoRouteToHostException ||
                cur is SocketException ||
                cur is SocketTimeoutException ||
                cur is SSLException ||
                cur is UnknownServiceException
            ) {
                return true
            }
            cur = cur.cause
            depth++
        }
        return false
    }

    companion object {
        private const val API_BASE = "https://api.github.com"
        const val DEFAULT_REPO_NAME = "cleo-studio-sanny-builder"
        private const val WORKFLOW_FILE_NAME = "compile-cleo.yml"
        private const val FIXED_SOURCE_PATH = "src/current_cleo.txt"
        private const val WORKFLOW_VERSION_MARKER = "# cleo-studio-workflow-v2"

        private val WORKFLOW_YAML = """
            $WORKFLOW_VERSION_MARKER
            name: Compile CLEO with Sanny Builder
            run-name: "CLEO Compile ${'$'}{{ inputs.output_name }} [${'$'}{{ inputs.build_tag }}]"
            on:
              workflow_dispatch:
                inputs:
                  output_name:
                    description: 'Target compiled filename (.csa or .csi)'
                    required: true
                    default: 'cleo_mod.csa'
                  build_tag:
                    description: 'Unique build correlation tag'
                    required: false
                    default: ''
            concurrency:
              group: cleo-studio-compile
              cancel-in-progress: true
            jobs:
              compile:
                runs-on: windows-latest
                steps:
                  - name: Checkout scripts
                    uses: actions/checkout@v4
                    with:
                      fetch-depth: 1

                  - name: Install Sanny Builder
                    shell: pwsh
                    run: |
                      ${'$'}ErrorActionPreference = 'Stop'
                      ${'$'}release = Invoke-RestMethod -Uri 'https://api.github.com/repos/sannybuilder/dev/releases/latest' -Headers @{ 'User-Agent' = 'CLEO-Studio-Actions' }
                      ${'$'}zipAsset = ${'$'}release.assets | Where-Object { ${'$'}_.name -match '\.zip$' } | Select-Object -First 1
                      if (${'$'}zipAsset) {
                        Invoke-WebRequest -Uri ${'$'}zipAsset.browser_download_url -OutFile 'sb.zip'
                        Expand-Archive -Path 'sb.zip' -DestinationPath 'C:\SannyBuilder' -Force
                      } else {
                        ${'$'}exeAsset = ${'$'}release.assets | Where-Object { ${'$'}_.name -match '\.exe$' } | Select-Object -First 1
                        if (-not ${'$'}exeAsset) { throw 'No Sanny Builder release asset found.' }
                        Invoke-WebRequest -Uri ${'$'}exeAsset.browser_download_url -OutFile 'sb-setup.exe'
                        Start-Process -FilePath '.\sb-setup.exe' -ArgumentList '/VERYSILENT','/SUPPRESSMSGBOXES','/NORESTART','/DIR=C:\SannyBuilder' -Wait
                      }
                      if (-not (Test-Path 'C:\SannyBuilder\sanny.exe')) {
                        ${'$'}found = Get-ChildItem 'C:\SannyBuilder' -Recurse -Filter 'sanny.exe' | Select-Object -First 1
                        if (${'$'}found) { Copy-Item "${'$'}(${'$'}found.DirectoryName)\*" 'C:\SannyBuilder\' -Recurse -Force }
                      }

                  - name: Compile CLEO Script
                    shell: pwsh
                    env:
                      TARGET_OUTPUT: ${'$'}{{ inputs.output_name }}
                    run: |
                      New-Item -ItemType Directory -Force -Path 'out' | Out-Null
                      ${'$'}inRel = '$FIXED_SOURCE_PATH'
                      if (-not (Test-Path ${'$'}inRel)) {
                        'No source script found at src/current_cleo.txt.' | Out-File 'out\compile.log' -Encoding utf8
                        exit 1
                      }
                      ${'$'}safeName = [System.IO.Path]::GetFileName(${'$'}env:TARGET_OUTPUT)
                      if (-not (${'$'}safeName -match '\.(csa|csi|cs)$')) { ${'$'}safeName = 'cleo_mod.csa' }
                      ${'$'}inAbs = (Resolve-Path ${'$'}inRel).Path
                      ${'$'}outAbs = Join-Path (Resolve-Path 'out').Path ${'$'}safeName

                      & 'C:\SannyBuilder\sanny.exe' --no-splash --game sa_mobile --compile ${'$'}inAbs ${'$'}outAbs | Out-File 'out\sanny_stdout.txt' -Encoding utf8
                      ${'$'}code = ${'$'}LASTEXITCODE
                      if (Test-Path 'compile.log') { Copy-Item 'compile.log' 'out\compile.log' -Force }
                      if (Test-Path 'C:\SannyBuilder\compile.log') { Copy-Item 'C:\SannyBuilder\compile.log' 'out\compile.log' -Force }

                      if (-not (Test-Path ${'$'}outAbs)) {
                        "Sanny Builder exit code: ${'$'}code" | Add-Content 'out\compile.log'
                        if (Test-Path 'out\sanny_stdout.txt') { Get-Content 'out\sanny_stdout.txt' | Add-Content 'out\compile.log' }
                        exit 1
                      }

                  - name: Upload Compiled CLEO
                    uses: actions/upload-artifact@v4
                    if: always()
                    with:
                      name: cleo-output
                      path: out/
                      retention-days: 1
        """.trimIndent() + "\n"
    }
}
