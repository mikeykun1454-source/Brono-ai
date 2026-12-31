package com.bornoai.keyboard.ime

import android.content.Context
import android.inputmethodservice.InputMethodService
import android.media.AudioManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import com.bornoai.keyboard.data.BornoDatabase
import com.bornoai.keyboard.data.DataStoreRepository
import com.bornoai.keyboard.data.KeyboardPreferences
import com.bornoai.keyboard.engine.ContextEngine
import com.bornoai.keyboard.engine.PersonalLearningEngine
import com.bornoai.keyboard.engine.PhoneticEngine
import com.bornoai.keyboard.engine.PredictionEngine
import com.bornoai.keyboard.privacy.PrivacyManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

class KeyboardService : InputMethodService() {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private lateinit var repo: DataStoreRepository
    private lateinit var db: BornoDatabase
    private lateinit var icm: InputConnectionManager
    private lateinit var controller: KeyboardController
    private var keyboardView: KeyboardView? = null
    private var prefs = KeyboardPreferences()

    override fun onCreate() {
        super.onCreate()
        repo = DataStoreRepository(applicationContext)
        db = BornoDatabase.get(applicationContext)
        icm = InputConnectionManager { currentInputConnection }
        val phonetic = PhoneticEngine()
        controller = KeyboardController(
            icm = icm,
            phonetic = phonetic,
            contextEngine = ContextEngine(phonetic),
            prediction = PredictionEngine(),
            learning = PersonalLearningEngine(db.dao()),
            privacy = PrivacyManager()
        )
        scope.launch {
            repo.preferencesFlow.collect { latest ->
                prefs = latest
                keyboardView?.updatePreferences(latest)
            }
        }
        scope.launch(Dispatchers.IO) {
            val userEntries = db.dao().getAllDictionary().map { it.trigger to it.word }
            phonetic.syncUserWords(userEntries)
        }
    }

    override fun onCreateInputView(): View {
        val view = KeyboardView(
            context = this,
            onKey = { code -> handleKey(code) },
            onSuggestion = { picked -> handleSuggestion(picked) }
        )
        view.updatePreferences(prefs)
        keyboardView = view
        return view
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        keyboardView?.updatePreferences(prefs)
        keyboardView?.updateSuggestions(emptyList())
    }

    private fun handleKey(code: String) {
        provideFeedback()
        when (code) {
            "BACKSPACE" -> {
                keyboardView?.updateSuggestions(controller.onBackspace(prefs))
            }
            "SPACE" -> {
                scope.launch {
                    val next = controller.onSpace(prefs, currentInputEditorInfo)
                    keyboardView?.updateSuggestions(next)
                }
            }
            "ENTER" -> icm.performEnter()
            "GLOBE" -> {
                val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
                imm.showInputMethodPicker()
            }
            else -> {
                val suggestions = controller.onChar(code, prefs)
                keyboardView?.updateSuggestions(suggestions)
            }
        }
    }

    private fun handleSuggestion(picked: String) {
        provideFeedback()
        scope.launch {
            controller.onSuggestionPicked(picked, prefs, currentInputEditorInfo)
            keyboardView?.updateSuggestions(controller.prediction.predictNext(picked))
        }
    }

    private fun provideFeedback() {
        if (prefs.vibrationEnabled) {
            val vib = getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            if (vib != null && vib.hasVibrator()) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vib.vibrate(VibrationEffect.createOneShot(prefs.vibrationStrengthMs.toLong(), VibrationEffect.DEFAULT_AMPLITUDE))
                } else {
                    @Suppress("DEPRECATION")
                    vib.vibrate(prefs.vibrationStrengthMs.toLong())
                }
            }
        }
        if (prefs.keySoundEnabled) {
            val am = getSystemService(Context.AUDIO_SERVICE) as? AudioManager
            am?.playSoundEffect(AudioManager.FX_KEYPRESS_STANDARD)
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        scope.cancel()
    }
}
