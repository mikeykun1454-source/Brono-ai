# Optional Firebase AI Logic Setup for BORNO AI

BORNO AI works **100% offline** out of the box with its local phonetic engine, Trie dictionary, fuzzy matcher, and context ranker. Follow these steps only when you want to activate cloud-powered Gemini disambiguation inside the native APK:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Register your Android app using package name `com.bornoai.keyboard`.
3. Download `google-services.json` and place it in `app/google-services.json`.
4. Enable **Vertex AI in Firebase (Firebase AI Logic)** and **Firebase App Check (Play Integrity)**.
5. Uncomment the Firebase plugin line in `build.gradle.kts` and `app/build.gradle.kts`, and uncomment the `firebase-vertexai` and `firebase-appcheck-playintegrity` dependencies.
6. Uncomment `<uses-permission android:name="android.permission.INTERNET" />` in `app/src/main/AndroidManifest.xml`.
7. Inside `GeminiAIService.kt`, call `Firebase.vertexAI.generativeModel("gemini-2.5-flash")` with `responseMimeType = "application/json"` and pass the result to `parseStructuredJson(...)`.

**Security Reminder:** Never hardcode raw Gemini API keys inside Kotlin source code or commit `google-services.json` with unrestricted keys to a public repository.
