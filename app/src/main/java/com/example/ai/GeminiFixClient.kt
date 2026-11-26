package com.example.ai

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL

sealed class AiFixOutcome {
    data class Success(val fixedCode: String) : AiFixOutcome()
    data class Failure(val message: String, val isInvalidKey: Boolean = false) : AiFixOutcome()
}

class GeminiFixClient {

    suspend fun fixCleoScript(
        apiKey: String,
        sourceCode: String,
        errorsSummary: String,
        format: String
    ): AiFixOutcome = withContext(Dispatchers.IO) {
        val models = listOf("gemini-3.8-flash", "gemini-3.5-flash-lite")
        var lastError: AiFixOutcome.Failure? = null

        for (modelId in models) {
            val result = callModel(modelId, apiKey, sourceCode, errorsSummary, format)
            if (result is AiFixOutcome.Success) return@withContext result
            val failure = result as AiFixOutcome.Failure
            if (failure.isInvalidKey) return@withContext failure
            lastError = failure
        }

        lastError ?: AiFixOutcome.Failure("No se pudo conectar con Google AI Studio.")
    }

    private fun callModel(
        modelId: String,
        apiKey: String,
        sourceCode: String,
        errorsSummary: String,
        format: String
    ): AiFixOutcome {
        var conn: HttpURLConnection? = null
        return try {
            val endpoint =
                "https://generativelanguage.googleapis.com/v1beta/models/$modelId:generateContent"
            conn = (URL(endpoint).openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 20_000
                readTimeout = 45_000
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                setRequestProperty("x-goog-api-key", apiKey.trim())
            }

            val prompt = buildPrompt(sourceCode, errorsSummary, format)
            val requestBody = JSONObject().apply {
                put(
                    "contents",
                    JSONArray().put(
                        JSONObject().put(
                            "parts",
                            JSONArray().put(JSONObject().put("text", prompt))
                        )
                    )
                )
                put(
                    "generationConfig",
                    JSONObject().apply {
                        put("temperature", 0.1)
                    }
                )
            }.toString()

            conn.outputStream.use { os ->
                os.write(requestBody.toByteArray(Charsets.UTF_8))
                os.flush()
            }

            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val bodyText = stream?.use {
                BufferedReader(InputStreamReader(it, Charsets.UTF_8)).readText()
            }.orEmpty()

            if (code == 400 || code == 401 || code == 403) {
                val apiMsg = parseApiErrorMessage(bodyText)
                val looksLikeKey = apiMsg.contains("API key", ignoreCase = true) ||
                    apiMsg.contains("API_KEY_INVALID", ignoreCase = true) ||
                    code == 401 ||
                    code == 403
                return AiFixOutcome.Failure(
                    message = if (looksLikeKey) {
                        "API Key de Google AI Studio inválida o sin permisos ($apiMsg)."
                    } else {
                        "Error de solicitud ($code): $apiMsg"
                    },
                    isInvalidKey = looksLikeKey
                )
            }

            if (code !in 200..299) {
                val apiMsg = parseApiErrorMessage(bodyText)
                return AiFixOutcome.Failure("Error del servidor Gemini ($code): $apiMsg")
            }

            val root = JSONObject(bodyText)
            val candidates = root.optJSONArray("candidates")
            val first = candidates?.optJSONObject(0)
            val parts = first?.optJSONObject("content")?.optJSONArray("parts")
            val rawText = parts?.optJSONObject(0)?.optString("text").orEmpty()
            val cleaned = stripCodeFences(rawText).trim()

            if (cleaned.isEmpty()) {
                AiFixOutcome.Failure("Gemini devolvió una respuesta vacía.")
            } else {
                AiFixOutcome.Success(cleaned)
            }
        } catch (e: Exception) {
            AiFixOutcome.Failure("Error de red al contactar Gemini: ${e.message ?: "desconocido"}")
        } finally {
            conn?.disconnect()
        }
    }

    private fun buildPrompt(sourceCode: String, errorsSummary: String, format: String): String {
        return """
Eres un compilador experto de scripts CLEO (.csa y .csi) para GTA San Andreas Android (motor SCM).
Corrige los errores del siguiente script CLEO manteniendo su intención original.

Reglas obligatorias:
1. Devuelve ÚNICAMENTE el código fuente CLEO corregido, sin explicaciones, sin texto adicional y sin bloques markdown ```.
2. Debe iniciar con la directiva {${'$'}CLEO .$format}.
3. Usa opcodes reales válidos de GTA San Andreas / CLEO Android (ej. 0000: NOP, 03A4: thread 'NOMBRE', 0001: wait 250 ms, 0247: load_model #INFERNUS, 038B: load_requested_models, 00A5: ${'$'}CAR = create_car #INFERNUS at 2491.0 -1668.0 13.3, 00A1: put_actor ${'$'}PLAYER_ACTOR at 2495.0 -1688.0 13.5, 02AB: set_actor ${'$'}PLAYER_ACTOR immunities BP 1 FP 1 EP 1 CP 1 MP 1, 00D6: if, 004D: jump_if_false @ETIQUETA, 0002: jump @ETIQUETA, 0A93: end_custom_thread).
4. Asegúrate de que toda etiqueta @ETIQUETA referenciada esté definida como :ETIQUETA y que los tipos de argumentos coincidan (enteros, decimales, modelos #..., cadenas '...', variables ${'$'}... o 0@).

Errores reportados por el compilador:
$errorsSummary

Código original:
$sourceCode
        """.trimIndent()
    }

    private fun stripCodeFences(text: String): String {
        var s = text.trim()
        if (s.startsWith("```")) {
            val firstNl = s.indexOf('\n')
            if (firstNl >= 0) {
                s = s.substring(firstNl + 1)
            }
            if (s.endsWith("```")) {
                s = s.substring(0, s.length - 3)
            }
        }
        return s.trim()
    }

    private fun parseApiErrorMessage(body: String): String {
        return try {
            JSONObject(body).optJSONObject("error")?.optString("message")?.takeIf { it.isNotBlank() }
                ?: body.take(180)
        } catch (_: Exception) {
            body.take(180).ifBlank { "error desconocido" }
        }
    }
}
