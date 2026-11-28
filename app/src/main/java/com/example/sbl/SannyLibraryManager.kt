package com.example.sbl

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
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
            val fetched = coroutineScope {
                val mobileJsonDef = async { runCatching { fetchUrlText(URL_SA_MOBILE) }.getOrNull() }
                val saJsonDef = async { runCatching { fetchUrlText(URL_SA_DESKTOP) }.getOrNull() }
                val mobileEnumsJsonDef = async { runCatching { fetchUrlText(URL_SA_MOBILE_ENUMS) }.getOrNull() }
                val saEnumsJsonDef = async { runCatching { fetchUrlText(URL_SA_ENUMS) }.getOrNull() }
                val mobileClassesDbDef = async { runCatching { fetchUrlText(URL_SA_MOBILE_CLASSES) }.getOrNull() }
                val saClassesDbDef = async { runCatching { fetchUrlText(URL_SA_CLASSES) }.getOrNull() }
                val mobileEnumsTxtDef = async { runCatching { fetchUrlText(URL_SA_MOBILE_ENUMS_TXT) }.getOrNull() }
                val saEnumsTxtDef = async { runCatching { fetchUrlText(URL_SA_ENUMS_TXT) }.getOrNull() }
                val mobileOpcodesTxtDef = async { runCatching { fetchUrlText(URL_SA_MOBILE_OPCODES) }.getOrNull() }
                val saOpcodesTxtDef = async { runCatching { fetchUrlText(URL_SA_OPCODES) }.getOrNull() }

                FetchedLibraryPack(
                    mobileJson = mobileJsonDef.await(),
                    saJson = saJsonDef.await(),
                    mobileEnumsJson = mobileEnumsJsonDef.await(),
                    saEnumsJson = saEnumsJsonDef.await(),
                    mobileClassesDb = mobileClassesDbDef.await(),
                    saClassesDb = saClassesDbDef.await(),
                    mobileEnumsTxt = mobileEnumsTxtDef.await(),
                    saEnumsTxt = saEnumsTxtDef.await(),
                    mobileOpcodesTxt = mobileOpcodesTxtDef.await(),
                    saOpcodesTxt = saOpcodesTxtDef.await()
                )
            }

            if (fetched.mobileJson == null && fetched.saJson == null && fetched.mobileOpcodesTxt == null) {
                return@withContext SblSyncOutcome.Failure(
                    "No se pudo conectar con GitHub (sannybuilder/library). Verifica tu conexión a Internet."
                )
            }

            val commandsById = LinkedHashMap<Int, JSONObject>(3600)
            var dotCount = 0

            // 1. Mobile & Desktop JSON catalogs (mobile takes precedence)
            if (fetched.mobileJson != null) {
                dotCount += ingestSblLibraryJson(fetched.mobileJson, commandsById)
            }
            if (fetched.saJson != null) {
                dotCount += ingestSblLibraryJson(fetched.saJson, commandsById)
            }

            // 2. Classes.db aliases (e.g. Boat.*, Heli.*, Plane.* sharing Car opcodes)
            if (fetched.mobileClassesDb != null) {
                dotCount += ingestClassesDb(fetched.mobileClassesDb, commandsById)
            }
            if (fetched.saClassesDb != null) {
                dotCount += ingestClassesDb(fetched.saClassesDb, commandsById)
            }

            // 3. INI opcodes.txt variadic markers & any extra missing opcodes
            if (fetched.mobileOpcodesTxt != null) {
                ingestOpcodesTxt(fetched.mobileOpcodesTxt, commandsById)
            }
            if (fetched.saOpcodesTxt != null) {
                ingestOpcodesTxt(fetched.saOpcodesTxt, commandsById)
            }

            if (commandsById.isEmpty()) {
                return@withContext SblSyncOutcome.Failure(
                    "El catálogo descargado de GitHub no contiene opcodes válidos."
                )
            }

            // 4. Merge enums from both JSON and enums.txt
            val enumsObj = JSONObject()
            var enumCount = 0
            if (fetched.mobileEnumsJson != null) enumCount += ingestEnumsJson(fetched.mobileEnumsJson, enumsObj)
            if (fetched.saEnumsJson != null) enumCount += ingestEnumsJson(fetched.saEnumsJson, enumsObj)
            if (fetched.mobileEnumsTxt != null) enumCount += ingestEnumsTxt(fetched.mobileEnumsTxt, enumsObj)
            if (fetched.saEnumsTxt != null) enumCount += ingestEnumsTxt(fetched.saEnumsTxt, enumsObj)

            val syncedAt = System.currentTimeMillis()
            val commandsArr = JSONArray()
            for (cmd in commandsById.values) {
                commandsArr.put(cmd)
            }

            val compactPayload = JSONObject().apply {
                put("source", "Sanny Builder Library + CLEO Mobile (GitHub)")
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
            SblSyncOutcome.Failure("Error al buscar definiciones en internet: ${e.message ?: "desconocido"}")
        }
    }

    private data class FetchedLibraryPack(
        val mobileJson: String?,
        val saJson: String?,
        val mobileEnumsJson: String?,
        val saEnumsJson: String?,
        val mobileClassesDb: String?,
        val saClassesDb: String?,
        val mobileEnumsTxt: String?,
        val saEnumsTxt: String?,
        val mobileOpcodesTxt: String?,
        val saOpcodesTxt: String?
    )

    private fun fetchUrlText(urlStr: String): String? {
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 15_000
                readTimeout = 35_000
                setRequestProperty("Accept", "*/*")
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

    private fun ingestClassesDb(rawDb: String, outMap: MutableMap<Int, JSONObject>): Int {
        var dotsAdded = 0
        var inClasses = false
        var currentClass = ""
        var inBlock = false

        val lines = rawDb.lineSequence()
        for (rawLine in lines) {
            val line = rawLine.trim()
            if (line.isEmpty() || line.startsWith(";")) continue
            if (line.equals("#CLASSES", ignoreCase = true)) {
                inClasses = true
                continue
            }
            if (!inClasses) continue
            if (line.startsWith("$")) {
                when {
                    line.equals("\$BEGIN", ignoreCase = true) -> inBlock = true
                    line.equals("\$END", ignoreCase = true) -> {
                        inBlock = false
                        currentClass = ""
                    }
                    else -> {
                        currentClass = line.substring(1).trim()
                        inBlock = false
                    }
                }
                continue
            }
            if (!inBlock || currentClass.isEmpty()) continue

            val parts = line.split(',', limit = 5)
            if (parts.size < 2) continue
            val member = parts[0].trim()
            val opcodeHex = parts[1].trim().removePrefix("0x").removePrefix("0X")
            if (member.isEmpty() || opcodeHex.isEmpty()) continue
            val parsedId = opcodeHex.toIntOrNull(16) ?: continue
            val baseId = parsedId and 0x7FFF

            val existing = outMap[baseId]
            if (existing != null) {
                val primaryCls = existing.optString("cls", "")
                val primaryMember = existing.optString("member", "")
                if (primaryCls.equals(currentClass, ignoreCase = true) &&
                    primaryMember.equals(member, ignoreCase = true)
                ) {
                    continue
                }
                if (primaryCls.isEmpty() || primaryMember.isEmpty()) {
                    existing.put("cls", currentClass)
                    existing.put("member", member)
                    dotsAdded++
                    continue
                }
                val aliases = existing.optJSONArray("aliases") ?: JSONArray().also {
                    existing.put("aliases", it)
                }
                var dup = false
                for (i in 0 until aliases.length()) {
                    val pair = aliases.optJSONArray(i) ?: continue
                    if (pair.optString(0).equals(currentClass, ignoreCase = true) &&
                        pair.optString(1).equals(member, ignoreCase = true)
                    ) {
                        dup = true
                        break
                    }
                }
                if (!dup) {
                    aliases.put(JSONArray().apply {
                        put(currentClass)
                        put(member)
                    })
                    dotsAdded++
                }
            }
        }
        return dotsAdded
    }

    private fun ingestOpcodesTxt(rawTxt: String, outMap: MutableMap<Int, JSONObject>) {
        val headerRegex = Regex("^\\{([0-9A-Fa-f]{4}):\\}\\s*(.+)$")
        val paramRegex = Regex("\\[([^\\]]+)\\]")
        for (rawLine in rawTxt.lineSequence()) {
            val line = rawLine.trim()
            if (line.isEmpty() || line.startsWith(";")) continue
            val match = headerRegex.matchEntire(line) ?: continue
            val idHex = match.groupValues[1]
            val body = match.groupValues[2].trim()
            val parsedId = idHex.toIntOrNull(16) ?: continue
            val baseId = parsedId and 0x7FFF
            val hasVararg = body.contains("[arguments]", ignoreCase = true)

            val existing = outMap[baseId]
            if (existing != null) {
                if (hasVararg && !existing.optBoolean("vararg", false)) {
                    existing.put("vararg", true)
                }
                continue
            }

            // Synthesize fallback command entry if missing from JSON
            val firstToken = body.split(' ', '\t').firstOrNull()?.trim().orEmpty()
            if (firstToken.isEmpty() || firstToken.startsWith("[") || firstToken.startsWith("@")) continue
            val cleanMnemonic = firstToken.trimEnd(':')
            if (!cleanMnemonic.matches(Regex("[A-Za-z_][A-Za-z0-9_]*"))) continue

            val inputsArr = JSONArray()
            val outputsArr = JSONArray()
            for (pm in paramRegex.findAll(body)) {
                val desc = pm.groupValues[1].lowercase()
                if (desc == "arguments") continue
                if (desc.startsWith("var ") || desc.contains("global var") || desc.contains("local var")) {
                    if (body.indexOf("=") in 1 until pm.range.first) {
                        inputsArr.put("any")
                    } else if (body.contains("=")) {
                        outputsArr.put("var")
                    } else {
                        inputsArr.put("any")
                    }
                } else if (desc.contains("float")) {
                    inputsArr.put("float")
                } else if (desc.contains("string") || desc.contains("text")) {
                    inputsArr.put("str")
                } else if (desc.contains("model")) {
                    inputsArr.put("model")
                } else if (desc.contains("int")) {
                    inputsArr.put("int")
                } else {
                    inputsArr.put("any")
                }
            }

            outMap[baseId] = JSONObject().apply {
                put("id", baseId)
                put("name", cleanMnemonic)
                put("inputs", inputsArr)
                put("outputs", outputsArr)
                if (hasVararg) put("vararg", true)
            }
        }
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
                    is String -> parseEnumValue(rawVal)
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

    private fun ingestEnumsTxt(rawTxt: String, outEnums: JSONObject): Int {
        var count = 0
        var currentEnum: JSONObject? = null
        var nextAutoVal = 0

        for (rawLine in rawTxt.lineSequence()) {
            val noComment = rawLine.substringBefore(';').substringBefore("//").trim()
            if (noComment.isEmpty()) continue

            if (noComment.startsWith("enum ", ignoreCase = true)) {
                val enumName = noComment.substring(5).trim()
                if (enumName.isNotEmpty()) {
                    currentEnum = outEnums.optJSONObject(enumName) ?: JSONObject().also {
                        outEnums.put(enumName, it)
                    }
                    nextAutoVal = 0
                }
                continue
            }
            if (noComment.equals("end", ignoreCase = true)) {
                currentEnum = null
                continue
            }
            val target = currentEnum ?: continue
            val eqIdx = noComment.indexOf('=')
            if (eqIdx > 0) {
                val mName = noComment.substring(0, eqIdx).trim()
                val rawVal = noComment.substring(eqIdx + 1).trim()
                val parsed = parseEnumValue(rawVal)
                if (mName.isNotEmpty() && parsed != null) {
                    if (!target.has(mName)) {
                        target.put(mName, parsed)
                        count++
                    }
                    if (parsed is Int) {
                        nextAutoVal = parsed + 1
                    }
                }
            } else if (noComment.matches(Regex("[A-Za-z_][A-Za-z0-9_]*"))) {
                if (!target.has(noComment)) {
                    target.put(noComment, nextAutoVal)
                    count++
                }
                nextAutoVal++
            }
        }
        return count
    }

    private fun parseEnumValue(raw: String): Any? {
        val s = raw.trim()
        if (s.isEmpty()) return null
        if ((s.startsWith("\"") && s.endsWith("\"")) || (s.startsWith("'") && s.endsWith("'"))) {
            return if (s.length >= 2) s.substring(1, s.length - 1) else ""
        }
        return when {
            s.startsWith("0x", ignoreCase = true) -> s.substring(2).toIntOrNull(16) ?: s
            s.startsWith("-0x", ignoreCase = true) -> s.substring(3).toIntOrNull(16)?.let { -it } ?: s
            s.toIntOrNull() != null -> s.toInt()
            else -> s
        }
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
        private const val URL_SA_MOBILE_CLASSES =
            "https://raw.githubusercontent.com/sannybuilder/library/master/sa_mobile/classes.db"
        private const val URL_SA_CLASSES =
            "https://raw.githubusercontent.com/sannybuilder/library/master/sa/classes.db"
        private const val URL_SA_MOBILE_ENUMS_TXT =
            "https://raw.githubusercontent.com/sannybuilder/library/master/sa_mobile/enums.txt"
        private const val URL_SA_ENUMS_TXT =
            "https://raw.githubusercontent.com/sannybuilder/library/master/sa/enums.txt"
        private const val URL_SA_MOBILE_OPCODES =
            "https://raw.githubusercontent.com/sannybuilder/library/master/sa_mobile/opcodes.txt"
        private const val URL_SA_OPCODES =
            "https://raw.githubusercontent.com/sannybuilder/library/master/sa/opcodes.txt"
    }
}
