package com.bornoai.keyboard.ime

import android.view.inputmethod.InputConnection

class InputConnectionManager(private val provider: () -> InputConnection?) {

    fun commitText(text: String) {
        provider()?.commitText(text, 1)
    }

    fun setComposing(text: String) {
        provider()?.setComposingText(text, 1)
    }

    fun finishComposing() {
        provider()?.finishComposingText()
    }

    fun deleteBackward(chars: Int = 1) {
        val ic = provider() ?: return
        val selected = ic.getSelectedText(0)
        if (!selected.isNullOrEmpty()) {
            ic.commitText("", 1)
        } else {
            ic.deleteSurroundingText(chars, 0)
        }
    }

    fun getWordBeforeCursor(maxLen: Int = 32): String {
        val before = provider()?.getTextBeforeCursor(maxLen, 0)?.toString() ?: return ""
        val idx = before.lastIndexOfAny(charArrayOf(' ', '\n', '\t', ',', '.', '।', '?', '!'))
        return if (idx >= 0) before.substring(idx + 1) else before
    }

    fun replaceWordBeforeCursor(replacement: String, maxLen: Int = 32) {
        val ic = provider() ?: return
        val word = getWordBeforeCursor(maxLen)
        if (word.isNotEmpty()) {
            ic.deleteSurroundingText(word.length, 0)
        }
        ic.commitText(replacement, 1)
    }

    fun performEnter() {
        provider()?.commitText("\n", 1)
    }

    fun moveCursor(delta: Int) {
        val ic = provider() ?: return
        val extracted = ic.getExtractedText(android.view.inputmethod.ExtractedTextRequest(), 0) ?: return
        val pos = (extracted.selectionEnd + delta).coerceAtLeast(0)
        ic.setSelection(pos, pos)
    }
}
