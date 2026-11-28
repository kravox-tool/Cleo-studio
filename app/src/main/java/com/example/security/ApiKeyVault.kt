package com.example.security

import android.content.Context
import android.content.SharedPreferences
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

class ApiKeyVault(private val context: Context) {

    private val prefs: SharedPreferences by lazy {
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }

    @Synchronized
    fun hasApiKey(): Boolean {
        return !prefs.getString(KEY_CIPHERTEXT, null).isNullOrBlank()
    }

    @Synchronized
    fun saveApiKey(rawKey: String) {
        val trimmed = rawKey.trim()
        if (trimmed.isEmpty()) {
            clearApiKey()
            return
        }
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, getOrCreateSecretKey())
        val iv = cipher.iv
        val encrypted = cipher.doFinal(trimmed.toByteArray(Charsets.UTF_8))

        prefs.edit()
            .putString(KEY_IV, Base64.encodeToString(iv, Base64.NO_WRAP))
            .putString(KEY_CIPHERTEXT, Base64.encodeToString(encrypted, Base64.NO_WRAP))
            .apply()
    }

    @Synchronized
    fun getApiKey(): String? {
        val ivB64 = prefs.getString(KEY_IV, null) ?: return null
        val cipherB64 = prefs.getString(KEY_CIPHERTEXT, null) ?: return null
        return try {
            val iv = Base64.decode(ivB64, Base64.NO_WRAP)
            val encrypted = Base64.decode(cipherB64, Base64.NO_WRAP)
            val cipher = Cipher.getInstance(TRANSFORMATION)
            cipher.init(Cipher.DECRYPT_MODE, getOrCreateSecretKey(), GCMParameterSpec(128, iv))
            String(cipher.doFinal(encrypted), Charsets.UTF_8)
        } catch (_: Exception) {
            null
        }
    }

    @Synchronized
    fun clearApiKey() {
        prefs.edit()
            .remove(KEY_IV)
            .remove(KEY_CIPHERTEXT)
            .apply()
    }

    @Synchronized
    fun hasGitHubToken(): Boolean {
        return !prefs.getString(GH_KEY_CIPHERTEXT, null).isNullOrBlank()
    }

    @Synchronized
    fun saveGitHubToken(rawToken: String) {
        val trimmed = rawToken.trim()
        if (trimmed.isEmpty()) {
            clearGitHubToken()
            return
        }
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, getOrCreateSecretKey())
        val iv = cipher.iv
        val encrypted = cipher.doFinal(trimmed.toByteArray(Charsets.UTF_8))

        prefs.edit()
            .putString(GH_KEY_IV, Base64.encodeToString(iv, Base64.NO_WRAP))
            .putString(GH_KEY_CIPHERTEXT, Base64.encodeToString(encrypted, Base64.NO_WRAP))
            .apply()
    }

    @Synchronized
    fun getGitHubToken(): String? {
        val ivB64 = prefs.getString(GH_KEY_IV, null) ?: return null
        val cipherB64 = prefs.getString(GH_KEY_CIPHERTEXT, null) ?: return null
        return try {
            val iv = Base64.decode(ivB64, Base64.NO_WRAP)
            val encrypted = Base64.decode(cipherB64, Base64.NO_WRAP)
            val cipher = Cipher.getInstance(TRANSFORMATION)
            cipher.init(Cipher.DECRYPT_MODE, getOrCreateSecretKey(), GCMParameterSpec(128, iv))
            String(cipher.doFinal(encrypted), Charsets.UTF_8)
        } catch (_: Exception) {
            null
        }
    }

    @Synchronized
    fun clearGitHubToken() {
        prefs.edit()
            .remove(GH_KEY_IV)
            .remove(GH_KEY_CIPHERTEXT)
            .remove(GH_OWNER_KEY)
            .remove(GH_REPO_KEY)
            .apply()
    }

    @Synchronized
    fun saveGitHubRepoMeta(owner: String, repo: String) {
        prefs.edit()
            .putString(GH_OWNER_KEY, owner)
            .putString(GH_REPO_KEY, repo)
            .apply()
    }

    @Synchronized
    fun getGitHubOwner(): String = prefs.getString(GH_OWNER_KEY, "") ?: ""

    @Synchronized
    fun getGitHubRepo(): String = prefs.getString(GH_REPO_KEY, DEFAULT_GH_REPO) ?: DEFAULT_GH_REPO

    private fun getOrCreateSecretKey(): SecretKey {
        val keyStore = KeyStore.getInstance(ANDROID_KEYSTORE).apply { load(null) }
        val existing = keyStore.getKey(KEY_ALIAS, null) as? SecretKey
        if (existing != null) return existing

        val keyGenerator = KeyGenerator.getInstance(
            KeyProperties.KEY_ALGORITHM_AES,
            ANDROID_KEYSTORE
        )
        val spec = KeyGenParameterSpec.Builder(
            KEY_ALIAS,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
        )
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .build()
        keyGenerator.init(spec)
        return keyGenerator.generateKey()
    }

    companion object {
        private const val ANDROID_KEYSTORE = "AndroidKeyStore"
        private const val KEY_ALIAS = "cleo_studio_ai_key_v1"
        private const val TRANSFORMATION = "AES/GCM/NoPadding"
        private const val PREFS_NAME = "cleo_studio_secure_prefs"
        private const val KEY_IV = "ai_key_iv"
        private const val KEY_CIPHERTEXT = "ai_key_ct"
        private const val GH_KEY_IV = "gh_token_iv"
        private const val GH_KEY_CIPHERTEXT = "gh_token_ct"
        private const val GH_OWNER_KEY = "gh_owner"
        private const val GH_REPO_KEY = "gh_repo"
        const val DEFAULT_GH_REPO = "cleo-studio-sanny-builder"
    }
}
