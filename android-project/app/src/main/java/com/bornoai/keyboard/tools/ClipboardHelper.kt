package com.bornoai.keyboard.tools

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context

class ClipboardHelper(context: Context) {
    private val appContext = context.applicationContext
    private val manager = appContext.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager

    fun readLatest(): String? {
        val clip = manager.primaryClip ?: return null
        if (clip.itemCount == 0) return null
        return clip.getItemAt(0).coerceToText(appContext)?.toString()?.trim()?.takeIf { it.isNotEmpty() }
    }

    fun copy(text: String, label: String = "BORNO AI") {
        manager.setPrimaryClip(ClipData.newPlainText(label, text))
    }
}
