package com.example.sbl

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.File
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL

sealed class SblSyncOutcome {
    data class Success(
        val catalogJson: String,
        val commandCount: Int,
        val dotCount: Int,
        val enumCount: Int,
        val syncedAt: Long
    ) : SblSyncOutcome()

    data class Failure(val message: String) : SblSyncOutcome()
}

class SannyLibraryManager(private val context: Context) {

    private val cacheFile: File by lazy { File(context.filesDir, "sbl_catalog.json") }

    suspend fun loadCachedCatalogJson(): String? = withContext(Dispatchers.IO) {
        try {
            if (cacheFile.exists() && cacheFile.length() > 16) {
                cacheFile.readText(Charsets.UTF_8)
            } else {
                null
            }
        } catch (_: Exception) {
            null
        }
    }

    suspend fun clearCache(): Boolean = withContext(Dispatchers.IO) {
        try {
            if (cacheFile.exists()) cacheFile.delete() else true
        } catch (_: Exception) {
            false
        }
    }

    suspend fun syncFromGitHub(): SblSyncOutcome = withContext(Dispatchers.IO) {
        try {
            // 1. Fetch official Sanny Builder Library JSON files from GitHub
            val mobileRaw = fetchUrlText(URL_SA_MOBILE)
            val saRaw = runCatching { fetchUrlText(URL_SA_DESKTOP) }.getOrNull()

            if (mobileRaw == null && saRaw == null) {
                return@withContext SblSyncOutcome.Failure(
                    "No se pudo descargar el catálogo desde GitHub (sannybuilder/library). Verifica tu conexión a Internet."
                )
            }

            val commandsById = LinkedHashMap<Int, JSONObject>(3200)
            var dotCount = 0

            // Load Android/Mobile opcodes first so mobile-specific definitions take precedence
            if (mobileRaw != null) {
                dotCount += ingestSblLibraryJson(mobileRaw, commandsById)
            }
            // Merge remaining GTA SA + CLEO opcodes from desktop SA catalog
            if (saRaw != null) {
                dotCount += ingestSblLibraryJson(saRaw, commandsById)
            }

            if (commandsById.isEmpty()) {
                return@withContext SblSyncOutcome.Failure(
                    "El archivo descargado de GitHub no contiene opcodes válidos."
                )
            }

            val enumsObj = JSONObject()
            var enumCount = 0
            val mobileEnums = runCatching { fetchUrlText(URL_SA_MOBILE_ENUMS) }.getOrNull()
            val saEnums = runCatching { fetchUrlText(URL_SA_ENUMS) }.getOrNull()
            if (mobileEnums != null) enumCount += ingestEnumsJson(mobileEnums, enumsObj)
            if (saEnums != null) enumCount += ingestEnumsJson(saEnums, enumsObj)

            val syncedAt = System.currentTimeMillis()
            val commandsArr = JSONArray()
            for (cmd in commandsById.values) {
                commandsArr.put(cmd)
            }

            val compactPayload = JSONObject().apply {
                put("source", "Sanny Builder Library (GitHub)")
                put("syncedAt", syncedAt)
                put("commands", commandsArr)
                put("enums", enumsObj)
            }.toString()

            cacheFile.writeText(compactPayload, Charsets.UTF_8)

            SblSyncOutcome.Success(
                catalogJson = compactPayload,
                commandCount = commandsById.size,
                dotCount = dotCount,
                enumCount = enumCount,
                syncedAt = syncedAt
            )
        } catch (e: Exception) {
            SblSyncOutcome.Failure("Error al sincronizar con GitHub: ${e.message ?: "desconocido"}")
        }
    }

    private fun fetchUrlText(urlStr: String): String? {
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 15_000
                readTimeout = 35_000
                setRequestProperty("Accept", "application/json")
                setRequestProperty("User-Agent", "CLEO-Studio-Android/1.0")
            }
            if (conn.responseCode !in 200..299) {
                return null
            }
            conn.inputStream.use { stream ->
                BufferedReader(InputStreamReader(stream, Charsets.UTF_8), 32_768).readText()
            }
        } finally {
            conn?.disconnect()
        }
    }

    private fun ingestSblLibraryJson(rawJson: String, outMap: MutableMap<Int, JSONObject>): Int {
        var dotsAdded = 0
        val root = JSONObject(rawJson)
        val extensions = root.optJSONArray("extensions") ?: return 0

        for (eIdx in 0 until extensions.length()) {
            val extObj = extensions.optJSONObject(eIdx) ?: continue
            val cmds = extObj.optJSONArray("commands") ?: continue
            for (cIdx in 0 until cmds.length()) {
                val cmdObj = cmds.optJSONObject(cIdx) ?: continue
                val attrs = cmdObj.optJSONObject("attrs")
                if (attrs?.optBoolean("is_unsupported", false) == true) continue

                val idStr = cmdObj.optString("id", "").trim().removePrefix("0x").removePrefix("0X")
                val name = cmdObj.optString("name", "").trim()
                if (idStr.isEmpty() || name.isEmpty()) continue

                val parsedId = idStr.toIntOrNull(16) ?: continue
                val baseId = parsedId and 0x7FFF
                if (outMap.containsKey(baseId)) continue

                val cls = cmdObj.optString("class", "").trim()
                val member = cmdObj.optString("member", "").trim()
                val isVararg = attrs?.optBoolean("is_variadic", false) == true
                val isConstructor = attrs?.optBoolean("is_constructor", false) == true
                val isCondition = attrs?.optBoolean("is_condition", false) == true

                val inputsArr = JSONArray()
                val rawInputs = cmdObj.optJSONArray("input")
                if (rawInputs != null) {
                    for (pIdx in 0 until rawInputs.length()) {
                        val p = rawInputs.optJSONObject(pIdx) ?: continue
                        val pType = p.optString("type", "")
                        val pSource = p.optString("source", "")
                        if (pType.equals("arguments", ignoreCase = true)) {
                            continue
                        }
                        inputsArr.put(mapParamType(pType, pSource, isOutput = false))
                    }
                }

                val outputsArr = JSONArray()
                val rawOutputs = cmdObj.optJSONArray("output")
                if (rawOutputs != null) {
                    for (pIdx in 0 until rawOutputs.length()) {
                        val p = rawOutputs.optJSONObject(pIdx) ?: continue
                        val pType = p.optString("type", "")
                        val pSource = p.optString("source", "")
                        outputsArr.put(mapParamType(pType, pSource, isOutput = true))
                    }
                }

                val compact = JSONObject().apply {
                    put("id", baseId)
                    put("name", name)
                    if (cls.isNotEmpty() && member.isNotEmpty()) {
                        put("cls", cls)
                        put("member", member)
                        dotsAdded++
                    }
                    put("inputs", inputsArr)
                    put("outputs", outputsArr)
                    if (isVararg) put("vararg", true)
                    if (isConstructor) put("isConstructor", true)
                    if (isCondition) put("isCondition", true)
                }
                outMap[baseId] = compact
            }
        }
        return dotsAdded
    }

    private fun ingestEnumsJson(rawJson: String, outEnums: JSONObject): Int {
        var count = 0
        val root = JSONObject(rawJson)
        val keys = root.keys()
        while (keys.hasNext()) {
            val enumName = keys.next()
            val members = root.optJSONObject(enumName) ?: continue
            val targetEnum = outEnums.optJSONObject(enumName) ?: JSONObject().also {
                outEnums.put(enumName, it)
            }
            val memberKeys = members.keys()
            while (memberKeys.hasNext()) {
                val mName = memberKeys.next()
                val rawVal = members.opt(mName)
                val parsedVal: Any? = when (rawVal) {
                    is Number -> rawVal.toInt()
                    is String -> rawVal.trim().let { s ->
                        when {
                            s.startsWith("0x", ignoreCase = true) -> s.substring(2).toIntOrNull(16) ?: s
                            s.toIntOrNull() != null -> s.toInt()
                            else -> s
                        }
                    }
                    else -> null
                }
                if (parsedVal != null && !targetEnum.has(mName)) {
                    targetEnum.put(mName, parsedVal)
                    count++
                }
            }
        }
        return count
    }

    private fun mapParamType(type: String, source: String, isOutput: Boolean): String {
        if (isOutput) return "var"
        val lowType = type.lowercase()
        val lowSrc = source.lowercase()
        return when {
            lowType == "label" -> "label"
            lowType.startsWith("model") -> "model"
            lowType == "float" -> "float"
            lowType == "int" || lowType == "bool" || lowType == "script_id" ||
                lowType.endsWith("id") || lowType.endsWith("flag") || lowType.endsWith("type") ||
                lowType == "weapon_type" || lowType == "ped_type" -> "int"
            lowType == "gxt_key" || lowType == "zone_key" || lowType == "string8" || lowType == "short_string" -> "shortstr"
            lowType == "string" || lowType == "long_string" || lowType == "string128" || lowType == "var_string" -> "str"
            lowSrc.startsWith("var") -> "var"
            else -> "any"
        }
    }

    companion object {
        private const val URL_SA_MOBILE =
            "https://raw.githubusercontent.com/sannybuilder/library/master/sa_mobile/sa_mobile.json"
        private const val URL_SA_DESKTOP =
            "https://raw.githubusercontent.com/sannybuilder/library/master/sa/sa.json"
        private const val URL_SA_MOBILE_ENUMS =
            "https://raw.githubusercontent.com/sannybuilder/library/master/sa_mobile/enums.json"
        private const val URL_SA_ENUMS =
            "https://raw.githubusercontent.com/sannybuilder/library/master/sa/enums.json"
    }
}
