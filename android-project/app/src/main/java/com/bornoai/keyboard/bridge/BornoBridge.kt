package com.bornoai.keyboard.bridge

import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import android.webkit.JavascriptInterface
import com.bornoai.keyboard.data.BornoDatabase
import com.bornoai.keyboard.data.DataStoreRepository
import com.bornoai.keyboard.data.DictionaryEntry
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.json.JSONObject

class BornoBridge(
    private val context: Context,
    private val repo: DataStoreRepository,
    private val scope: CoroutineScope,
    private val onRequestMic: () -> Unit,
    private val onOpenPicker: () -> Unit
) {
    @JavascriptInterface
    fun syncPreferences(json: String) {
        if (json.length > 250_000) return
        scope.launch(Dispatchers.IO) {
            try {
                repo.saveFromJson(json)
                val obj = JSONObject(json)
                val dictArr = obj.optJSONArray("dictionary")
                if (dictArr != null) {
                    val dao = BornoDatabase.get(context).dao()
                    dao.clearDictionary()
                    for (i in 0 until dictArr.length()) {
                        val item = dictArr.optJSONObject(i) ?: continue
                        val word = item.optString("word").trim()
                        val trig = item.optString("trigger").ifBlank { word }.trim()
                        if (word.isNotEmpty() && trig.isNotEmpty()) {
                            dao.upsertDictionary(DictionaryEntry(trigger = trig, word = word))
                        }
                    }
                }
            } catch (_: Exception) {
            }
        }
    }

    @JavascriptInterface
    fun getImeStatus(): String {
        val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
        val pkg = context.packageName
        val enabled = imm.enabledInputMethodList.any { it.packageName == pkg }
        val defaultIme = Settings.Secure.getString(context.contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD) ?: ""
        val selected = defaultIme.startsWith(pkg)
        return JSONObject().put("enabled", enabled).put("selected", selected).toString()
    }

    @JavascriptInterface
    fun openImeSettings() {
        val intent = Intent(Settings.ACTION_INPUT_METHOD_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }

    @JavascriptInterface
    fun openInputMethodPicker() {
        onOpenPicker()
    }

    @JavascriptInterface
    fun requestMicrophonePermission() {
        onRequestMic()
    }
}
