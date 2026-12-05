# Android Build Instructions — Arrow Route

Arrow Route is built as an offline-ready, lightweight 2D mobile puzzle game optimized for portrait Android devices (Android 8.0 Oreo / API 26 and newer, 4GB RAM or lower).

## Option 1: Build Native Android APK / AAB with Capacitor (Recommended)

### Prerequisites
- Node.js 18+
- Android Studio (with Android SDK Platform 34 & Build-Tools)
- Java JDK 17+

### Steps
1. **Build the production web bundle**
   ```bash
   npm install
   npm run build
   ```
2. **Add Capacitor & Android platform**
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init "Arrow Route" "com.arrowroute.puzzle" --web-dir dist
   npx cap add android
   ```
3. **Launcher Icons & Splash Screen (Pre-generated)**
   - All Android icon densities (`mipmap-mdpi` through `mipmap-xxxhdpi` including `ic_launcher.png`, `ic_launcher_round.png`, `ic_launcher_foreground.png`, adaptive `mipmap-anydpi-v26/*.xml`), Play Store `ic_launcher-playstore.png` (`512x512`), and light/dark `drawable/splash.png` are pre-generated in `android/app/src/main/res/` and `resources/`.
4. **Configure portrait orientation & Android 8+ minimum SDK**
   - In `android/app/src/main/AndroidManifest.xml`, add `android:screenOrientation="portrait"` to `<activity android:name=".MainActivity" ...>`.
   - In `android/variables.gradle`, verify `minSdkVersion = 26` (Android 8.0) and `targetSdkVersion = 34`.
5. **Sync assets and open in Android Studio**
   ```bash
   npx cap sync android
   npx cap open android
   ```
5. **Generate APK or Play Store AAB**
   - In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)** for testing, or **Build → Generate Signed Bundle / APK** for release.

## Option 2: Trusted Web Activity (TWA) via Bubblewrap
If hosting the built `dist/` bundle over HTTPS:
```bash
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://your-domain.com/manifest.json
bubblewrap build
```
