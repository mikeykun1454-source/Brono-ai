package com.bornoai.keyboard.tools

enum class WritingMode(val label: String) {
    FIX_GRAMMAR("Fix Grammar"),
    CORRECT_BANGLA("Correct Bangla"),
    NATURAL("More Natural"),
    POLITE("More Polite"),
    PROFESSIONAL("Professional"),
    FRIENDLY("Friendly"),
    SHORTEN("Shorten"),
    EXPAND("Expand"),
    BN_TO_EN("BN → EN"),
    EN_TO_BN("EN → BN"),
    BANGLISH_TO_BN("Banglish → BN"),
    SMART_REPLY("Smart Reply")
}

object WritingAssistant {
    val allModes: List<WritingMode> = WritingMode.entries.toList()
}
