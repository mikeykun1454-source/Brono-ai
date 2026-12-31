package com.bornoai.keyboard.ai

import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import org.json.JSONObject
import java.util.concurrent.ConcurrentHashMap

data class AiContextResult(
    val detectedLanguage: String,
    val input: String,
    val correctedText: String,
    val alternatives: List<String>,
    val nextWords: List<String>,
    val emojiSuggestions: List<String>,
    val confidence: Double
)

/**
 * Privacy-safe Gemini AI integration layer designed for Firebase AI Logic + App Check.
 * Never embeds API keys in the APK. Normal typing always runs offline via Local Engine -> Context Engine.
 * Enable live Firebase Vertex AI calls by following FIREBASE_AI_SETUP.md.
 */
class GeminiAIService {
    private val cache = ConcurrentHashMap<String, Pair<Long, AiContextResult>>()
    private val cacheTtlMs = 5 * 60 * 1000L
    private val minIntervalMs = 1500L
    private var lastCallMs = 0L
    private var pendingJob: Job? = null

    suspend fun analyzeContext(
        text: String,
        aiAllowed: Boolean,
        offlineFallback: () -> AiContextResult
    ): AiContextResult {
        val clean = text.trim()
        if (!aiAllowed || clean.isEmpty()) return offlineFallback()

        val now = System.currentTimeMillis()
        cache[clean]?.let { (ts, cached) ->
            if (now - ts < cacheTtlMs) return cached
        }
        if (now - lastCallMs < minIntervalMs) return offlineFallback()

        // Debounce rapid keystrokes before any remote call
        delay(450L)
        lastCallMs = System.currentTimeMillis()

        // Replace this fallback block with Firebase Vertex AI call once google-services.json is configured.
        val fallback = offlineFallback()
        cache[clean] = System.currentTimeMillis() to fallback
        return fallback
    }

    fun cancelPending() {
        pendingJob?.cancel()
        pendingJob = null
    }

    fun parseStructuredJson(raw: String, originalInput: String): AiContextResult? = try {
        val obj = JSONObject(raw)
        AiContextResult(
            detectedLanguage = obj.optString("detected_language", "Banglish"),
            input = obj.optString("input", originalInput),
            correctedText = obj.optString("corrected_text", originalInput),
            alternatives = obj.optJSONArray("alternatives")?.let { arr ->
                List(arr.length()) { arr.optString(it) }.filter { it.isNotBlank() }
            } ?: emptyList(),
            nextWords = obj.optJSONArray("next_words")?.let { arr ->
                List(arr.length()) { arr.optString(it) }.filter { it.isNotBlank() }
            } ?: emptyList(),
            emojiSuggestions = obj.optJSONArray("emoji_suggestions")?.let { arr ->
                List(arr.length()) { arr.optString(it) }.filter { it.isNotBlank() }
            } ?: emptyList(),
            confidence = obj.optDouble("confidence", 0.75)
        )
    } catch (_: Exception) {
        null
    }
}
