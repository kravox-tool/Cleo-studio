package com.example.data

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class CleoRepository(private val context: Context) {

    private val database: CleoDatabase by lazy {
        CleoDatabase.getInstance(context)
    }

    private val dao: CleoProjectDao by lazy {
        database.projectDao()
    }

    private val prefs: SharedPreferences by lazy {
        context.applicationContext.getSharedPreferences("cleo_studio_prefs", Context.MODE_PRIVATE)
    }

    fun getSavedTheme(): String {
        return prefs.getString(KEY_THEME, "light") ?: "light"
    }

    fun saveTheme(theme: String) {
        val normalized = if (theme == "dark") "dark" else "light"
        prefs.edit().putString(KEY_THEME, normalized).apply()
    }

    suspend fun loadProjects(): List<CleoProjectEntity> = withContext(Dispatchers.IO) {
        val cleaned = prefs.getBoolean(KEY_CLEANED_STARTERS, false)
        if (!cleaned) {
            // Remove any legacy preloaded example projects so Archivos starts clean
            val existing = dao.getAllOnce()
            for (item in existing) {
                if (item.id.startsWith("starter_")) {
                    dao.deleteById(item.id)
                }
            }
            prefs.edit().putBoolean(KEY_CLEANED_STARTERS, true).apply()
        }
        dao.getAllOnce()
    }

    suspend fun saveProject(project: CleoProjectEntity): List<CleoProjectEntity> =
        withContext(Dispatchers.IO) {
            dao.upsert(project)
            dao.getAllOnce()
        }

    suspend fun deleteProject(id: String): List<CleoProjectEntity> =
        withContext(Dispatchers.IO) {
            dao.deleteById(id)
            dao.getAllOnce()
        }

    companion object {
        private const val KEY_THEME = "ui_theme"
        private const val KEY_CLEANED_STARTERS = "cleaned_fake_starters_v1"
    }
}
