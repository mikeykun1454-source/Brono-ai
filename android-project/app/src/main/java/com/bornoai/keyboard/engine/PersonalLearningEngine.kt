package com.bornoai.keyboard.engine

import com.bornoai.keyboard.data.BornoDao
import com.bornoai.keyboard.data.LearnedPreference

class PersonalLearningEngine(private val dao: BornoDao) {

    suspend fun recordChoice(token: String, chosenWord: String, allowLearning: Boolean) {
        if (!allowLearning) return
        val key = token.trim().lowercase()
        if (key.isEmpty() || chosenWord.isBlank()) return
        val existing = dao.getLearned(key)
        val count = if (existing != null && existing.preferredWord == chosenWord) existing.count + 1 else 1
        dao.upsertLearned(LearnedPreference(token = key, preferredWord = chosenWord, count = count))
    }

    suspend fun getPreferred(token: String, allowLearning: Boolean): String? {
        if (!allowLearning) return null
        return dao.getLearned(token.trim().lowercase())?.preferredWord
    }
}
