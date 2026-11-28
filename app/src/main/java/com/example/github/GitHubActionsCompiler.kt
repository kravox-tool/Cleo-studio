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
import java.net.HttpURLConnection
import java.net.URL
import java.util.zip.ZipInputStream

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
            GitHubTokenCheck.Invalid("No se pudo conectar con GitHub: ${e.message ?: "error de red"}")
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

            ensureRepositoryExists(cleanToken, owner, repoName)
            ensureWorkflowExists(cleanToken, owner, repoName)

            val fmt = if (requestedFormat.equals("csi", ignoreCase = true)) "csi" else "csa"
            val sanitizedBase = requestedFileName
                .trim()
                .replace(Regex("\\.(txt|csa|csi|cs)$", RegexOption.IGNORE_CASE), "")
                .replace(Regex("[^a-zA-Z0-9_\\-]"), "_")
                .trim('_')
                .ifEmpty { "cleo_mod" }
            val finalOutputName = "$sanitizedBase.$fmt"
            val stamp = System.currentTimeMillis()
            val remoteSourcePath = "src/b_$stamp/$finalOutputName.txt"

            onProgress(
                GitHubBuildProgress(
                    stage = "uploading",
                    title = "Subiendo código a GitHub",
                    detail = "Enviando $finalOutputName para compilar con Sanny Builder...",
                    percent = 36
                )
            )

            val commitSha = pushSourceFile(cleanToken, owner, repoName, remoteSourcePath, sourceCode, finalOutputName)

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
                    "$API_BASE/repos/$owner/$repoName/actions/runs?head_sha=$commitSha&per_page=5",
                    cleanToken
                )
                if (runsRes.code in 200..299) {
                    val runsArr = JSONObject(runsRes.body).optJSONArray("workflow_runs")
                    if (runsArr != null && runsArr.length() > 0) {
                        val runObj = runsArr.getJSONObject(0)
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
                    percent = 92
                )
            )

            val artifactResult = downloadOutputArtifact(cleanToken, owner, repoName, runId, finalOutputName)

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
            GitHubBuildOutcome.Failure(
                message = e.message ?: "Error inesperado durante la compilación en GitHub."
            )
        }
    }

    private fun ensureRepositoryExists(token: String, owner: String, repo: String) {
        val check = apiRequest("GET", "$API_BASE/repos/$owner/$repo", token)
        if (check.code in 200..299) return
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
        // Brief pause for GitHub git backend initialization after auto_init
        Thread.sleep(1500)
    }

    private fun ensureWorkflowExists(token: String, owner: String, repo: String) {
        val path = ".github/workflows/compile-cleo.yml"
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
                return
            }
        } else if (getRes.code != 404) {
            throw IllegalStateException(
                "No se pudo verificar el workflow de Actions: ${extractGitHubMessage(getRes.body)}"
            )
        }

        val encodedYaml = Base64.encodeToString(WORKFLOW_YAML.toByteArray(Charsets.UTF_8), Base64.NO_WRAP)
        val putBody = JSONObject().apply {
            put("message", "Configure CLEO Studio Sanny Builder workflow")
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
    }

    private fun pushSourceFile(
        token: String,
        owner: String,
        repo: String,
        remotePath: String,
        sourceCode: String,
        displayName: String
    ): String {
        val encodedSrc = Base64.encodeToString(sourceCode.toByteArray(Charsets.UTF_8), Base64.NO_WRAP)
        val body = JSONObject().apply {
            put("message", "Compile $displayName via CLEO Studio")
            put("content", encodedSrc)
        }.toString()

        val res = apiRequest("PUT", "$API_BASE/repos/$owner/$repo/contents/$remotePath", token, body)
        if (res.code !in 200..299) {
            throw IllegalStateException("No se pudo subir el código a GitHub: ${extractGitHubMessage(res.body)}")
        }
        val commitSha = JSONObject(res.body).optJSONObject("commit")?.optString("sha", "").orEmpty()
        if (commitSha.isEmpty()) {
            throw IllegalStateException("GitHub no devolvió el SHA del commit creado.")
        }
        return commitSha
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
            return ArtifactDownloadResult(null, null, "")
        }
        val artifacts = JSONObject(listRes.body).optJSONArray("artifacts") ?: JSONArray()
        if (artifacts.length() == 0) {
            return ArtifactDownloadResult(null, null, "")
        }
        val artifactObj = artifacts.getJSONObject(0)
        val zipUrl = artifactObj.optString("archive_download_url", "")
        if (zipUrl.isEmpty()) {
            return ArtifactDownloadResult(null, null, "")
        }

        val zipBytes = downloadBytesWithGitHubRedirect(zipUrl, token)
            ?: return ArtifactDownloadResult(null, null, "")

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

        return ArtifactDownloadResult(foundName, foundBytes, logBuilder.toString())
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

    companion object {
        private const val API_BASE = "https://api.github.com"
        const val DEFAULT_REPO_NAME = "cleo-studio-sanny-builder"
        private const val WORKFLOW_VERSION_MARKER = "# cleo-studio-workflow-v1"

        private val WORKFLOW_YAML = """
            $WORKFLOW_VERSION_MARKER
            name: Compile CLEO with Sanny Builder
            on:
              push:
                paths:
                  - 'src/**'
            jobs:
              compile:
                runs-on: windows-latest
                steps:
                  - name: Checkout scripts
                    uses: actions/checkout@v4
                    with:
                      fetch-depth: 2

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
                    run: |
                      New-Item -ItemType Directory -Force -Path 'out' | Out-Null
                      ${'$'}changed = git diff-tree --no-commit-id --name-only -r ${'$'}env:GITHUB_SHA | Where-Object { ${'$'}_ -match '^src/.*\.txt$' } | Select-Object -First 1
                      if (-not ${'$'}changed) {
                        ${'$'}changed = Get-ChildItem -Path 'src' -Recurse -Filter '*.txt' | Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName
                      }
                      if (-not ${'$'}changed) {
                        'No source script found in src/.' | Out-File 'out\compile.log' -Encoding utf8
                        exit 1
                      }
                      ${'$'}base = [System.IO.Path]::GetFileNameWithoutExtension(${'$'}changed)
                      ${'$'}outName = if (${'$'}base -match '\.(csa|csi)$') { ${'$'}base } else { "${'$'}base.csa" }
                      ${'$'}inAbs = (Resolve-Path ${'$'}changed).Path
                      ${'$'}outAbs = Join-Path (Resolve-Path 'out').Path ${'$'}outName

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
                      retention-days: 3
        """.trimIndent() + "\n"
    }
}
