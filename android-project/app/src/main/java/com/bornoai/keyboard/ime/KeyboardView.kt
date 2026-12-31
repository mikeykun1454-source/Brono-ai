package com.bornoai.keyboard.ime

import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.util.TypedValue
import android.view.MotionEvent
import android.view.View
import com.bornoai.keyboard.data.KeyboardPreferences
import com.bornoai.keyboard.data.ThemeManager

class KeyboardView(
    context: Context,
    private val onKey: (String) -> Unit,
    private val onSuggestion: (String) -> Unit
) : View(context) {

    private var prefs = KeyboardPreferences()
    private var suggestions: List<String> = emptyList()
    private var shifted = false
    private var symbolMode = false
    private var emojiMode = false
    private var lastPressed: String? = null

    private val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val keyPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        textAlign = Paint.Align.CENTER
    }
    private val sugPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        textAlign = Paint.Align.CENTER
    }
    private val rect = RectF()

    private data class KeyBox(val label: String, val code: String, val rect: RectF, val special: Boolean, val accent: Boolean)
    private val keyBoxes = ArrayList<KeyBox>()
    private val sugBoxes = ArrayList<Pair<String, RectF>>()

    private val emojis = listOf(
        "😊","❤️","🥰","😂","😍","😔","🥺","👍","🙏","🫶","🔥","✨","🌙","🌸","☕","🎉",
        "👏","💪","💜","💙","🤍","🎧","😎","😅","😢","😭","🤝","🌟"
    )

    fun updatePreferences(newPrefs: KeyboardPreferences) {
        prefs = newPrefs
        requestLayout()
        invalidate()
    }

    fun updateSuggestions(items: List<String>) {
        suggestions = items
        invalidate()
    }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val w = MeasureSpec.getSize(widthMeasureSpec)
        val totalDp = prefs.keyboardHeightDp + 40 + prefs.bottomPaddingDp
        val h = dp(totalDp.toFloat()).toInt()
        setMeasuredDimension(w, h)
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val theme = prefs.theme
        bgPaint.color = theme.keyboardBg
        canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), bgPaint)

        val sugHeight = dp(38f)
        bgPaint.color = theme.suggestionBg
        canvas.drawRect(0f, 0f, width.toFloat(), sugHeight, bgPaint)
        drawSuggestions(canvas, sugHeight)

        val padSide = dp(4f)
        val padBottom = dp(prefs.bottomPaddingDp.toFloat())
        val innerTop = sugHeight + dp(4f)
        val innerBottom = height - padBottom - dp(4f)

        var startX = padSide
        var areaWidth = width - padSide * 2
        if (prefs.oneHandedMode == "left") {
            areaWidth *= 0.84f
        } else if (prefs.oneHandedMode == "right") {
            val narrow = areaWidth * 0.84f
            startX = width - padSide - narrow
            areaWidth = narrow
        } else if (prefs.oneHandedMode == "floating") {
            val narrow = areaWidth * 0.90f
            startX = (width - narrow) / 2f
            areaWidth = narrow
        }

        keyBoxes.clear()
        val gap = dp(prefs.keySpacingDp.toFloat())
        val radius = dp(theme.keyRadiusPx)
        textPaint.textSize = sp(prefs.keyFontSizeSp)
        val textOffset = (textPaint.descent() + textPaint.ascent()) / 2f

        val rows: List<List<Triple<String, String, Float>>> = when {
            emojiMode -> emojis.chunked(7).map { r -> r.map { Triple(it, "EMOJI:$it", 1f) } } +
                listOf(listOf(Triple("ABC", "MODE_ALPHA", 2f), Triple("⌫", "BACKSPACE", 1.2f)))
            symbolMode -> listOf(
                listOf("1","2","3","4","5","6","7","8","9","0").map { Triple(it, it, 1f) },
                listOf("@","#","৳","%","&","-","+","(",")","/").map { Triple(it, it, 1f) },
                listOf(Triple("?","?",1f), Triple("!","!",1f), Triple("।","।",1f), Triple(":",":",1f), Triple(";",";",1f), Triple("'","'",1f), Triple("\"","\"",1f), Triple("⌫","BACKSPACE",1.4f)),
                listOf(Triple("ABC","MODE_ALPHA",1.5f), Triple(",",",",1f), Triple("Space","SPACE",3.8f), Triple(".",".",1f), Triple("↵","ENTER",1.5f))
            )
            else -> buildAlphaRows()
        }

        val rowHeight = (innerBottom - innerTop - gap * (rows.size - 1)) / rows.size.coerceAtLeast(1)

        for (rIdx in rows.indices) {
            val row = rows[rIdx]
            val y = innerTop + rIdx * (rowHeight + gap)
            val totalWeight = row.sumOf { it.third.toDouble() }.toFloat()
            val usableW = areaWidth - gap * (row.size - 1)
            var x = startX
            for ((label, code, weight) in row) {
                val kw = usableW * (weight / totalWeight)
                val isAccent = code == "ENTER"
                val isSpecial = code in setOf("SHIFT", "BACKSPACE", "MODE_SYM", "MODE_ALPHA", "MODE_EMOJI", "GLOBE")
                rect.set(x, y, x + kw, y + rowHeight)
                val rawBg = when {
                    isAccent -> theme.accentColor
                    isSpecial -> theme.keySpecialBg
                    else -> theme.keyBg
                }
                keyPaint.color = if (lastPressed == code) {
                    theme.accentColor
                } else {
                    ThemeManager.applyTransparency(rawBg, theme.keyTransparency)
                }
                canvas.drawRoundRect(rect, radius, radius, keyPaint)
                textPaint.color = if (isAccent || lastPressed == code) theme.accentText else theme.keyText
                canvas.drawText(label, rect.centerX(), rect.centerY() - textOffset, textPaint)
                keyBoxes.add(KeyBox(label, code, RectF(rect), isSpecial, isAccent))
                x += kw + gap
            }
        }
    }

    private fun buildAlphaRows(): List<List<Triple<String, String, Float>>> {
        val list = ArrayList<List<Triple<String, String, Float>>>()
        if (prefs.showNumberRow) {
            val digits = if (prefs.language == "bn-direct") listOf("১","২","৩","৪","৫","৬","৭","৮","৯","০")
            else listOf("1","2","3","4","5","6","7","8","9","0")
            list.add(digits.map { Triple(it, it, 1f) })
        }
        val (r1, r2, r3) = if (prefs.language == "bn-direct") {
            Triple(
                listOf("অ","আ","ই","ঈ","উ","ঊ","ঋ","এ","ঐ","ও"),
                listOf("ক","খ","গ","ঘ","চ","ছ","জ","ঝ","ট"),
                listOf("ত","থ","দ","ধ","ন","প","ব")
            )
        } else {
            val up = { s: String -> if (shifted) s.uppercase() else s }
            Triple(
                listOf("q","w","e","r","t","y","u","i","o","p").map(up),
                listOf("a","s","d","f","g","h","j","k","l").map(up),
                listOf("z","x","c","v","b","n","m").map(up)
            )
        }
        list.add(r1.map { Triple(it, it, 1f) })
        list.add(r2.map { Triple(it, it, 1f) })
        list.add(listOf(Triple(if (shifted) "⇧" else "↑", "SHIFT", 1.3f)) + r3.map { Triple(it, it, 1f) } + listOf(Triple("⌫", "BACKSPACE", 1.3f)))
        val langLabel = when (prefs.language) {
            "bn-direct" -> "বাংলা"
            "bn-phonetic" -> "অ→ক"
            "en" -> "English"
            else -> "Banglish AI"
        }
        list.add(
            listOf(
                Triple("?123", "MODE_SYM", 1.35f),
                Triple("☺", "MODE_EMOJI", 1f),
                Triple("🌐", "GLOBE", 1f),
                Triple(langLabel, "SPACE", 3.6f),
                Triple(if (prefs.language == "en") "." else "।", if (prefs.language == "en") "." else "।", 0.95f),
                Triple("↵", "ENTER", 1.35f)
            )
        )
        return list
    }

    private fun drawSuggestions(canvas: Canvas, barH: Float) {
        sugBoxes.clear()
        val items = if (suggestions.isNotEmpty()) suggestions.take(4) else listOf("BORNO AI")
        val slotW = width.toFloat() / items.size
        sugPaint.textSize = sp(13.5f)
        val textOffset = (sugPaint.descent() + sugPaint.ascent()) / 2f
        for (i in items.indices) {
            val r = RectF(i * slotW, 0f, (i + 1) * slotW, barH)
            sugPaint.color = if (i == 0) prefs.theme.accentColor else prefs.theme.keyText
            canvas.drawText(items[i], r.centerX(), r.centerY() - textOffset, sugPaint)
            if (suggestions.isNotEmpty()) sugBoxes.add(items[i] to r)
        }
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                if (event.y <= dp(38f)) {
                    sugBoxes.firstOrNull { it.second.contains(event.x, event.y) }?.let {
                        onSuggestion(it.first)
                    }
                    return true
                }
                val hit = keyBoxes.firstOrNull { it.rect.contains(event.x, event.y) } ?: return true
                lastPressed = hit.code
                invalidate()
                when (hit.code) {
                    "SHIFT" -> { shifted = !shifted; invalidate() }
                    "MODE_SYM" -> { symbolMode = true; emojiMode = false; invalidate() }
                    "MODE_ALPHA" -> { symbolMode = false; emojiMode = false; invalidate() }
                    "MODE_EMOJI" -> { emojiMode = !emojiMode; symbolMode = false; invalidate() }
                    else -> {
                        if (hit.code.startsWith("EMOJI:")) {
                            onKey(hit.code.removePrefix("EMOJI:"))
                        } else {
                            onKey(hit.code)
                            if (shifted && hit.code.length == 1) shifted = false
                        }
                    }
                }
                return true
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                lastPressed = null
                invalidate()
                return true
            }
        }
        return super.onTouchEvent(event)
    }

    private fun dp(v: Float): Float = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, resources.displayMetrics)
    private fun sp(v: Float): Float = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, v, resources.displayMetrics)
}
