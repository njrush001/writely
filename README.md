# Writely

Writely is a writing workspace. It checks your text for common problems, such as passive voice, comma splices, wordy phrasing and hedging. It shows each issue in the text and gives a suggestion to fix it.

The web app is built with Next.js and React. The Android app wraps the same web app with Capacitor.

All data stays in `localStorage` on your device. Writely has no accounts, no server and no keys. Your documents do not leave your device.

## Build the Android app on your PC

You need:

- Java 26
- Android SDK Platform 37
- Windows (the steps below use `gradlew.bat`)

The Android project has its own copy of the Capacitor libraries in `android/capacitor-libs/`. You do not need Node.js or `node_modules` to build the Android app.

1. Go to the `android` folder:

   ```bat
   cd android
   ```

2. Build the debug APK:

   ```bat
   gradlew.bat assembleDebug
   ```

   The APK is written to `app\build\outputs\apk\debug\app-debug.apk`.

3. Connect your phone with USB debugging on, then install the APK:

   ```bat
   adb install -r app\build\outputs\apk\debug\app-debug.apk
   ```

If Gradle cannot find Java, set `org.gradle.java.home` in `android\gradle.properties` to your JDK folder. Use forward slashes, for example:

```properties
org.gradle.java.home=C:/Program Files/Java/jdk-26.0.2.1
```

## Build the web app

You need Node.js and npm.

```bat
npm install
npm run build
```

The static site is written to the `out` folder.
