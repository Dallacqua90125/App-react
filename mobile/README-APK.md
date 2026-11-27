# Gerar o APK (build local / gratuito)

1. Instale Android Studio + JDK 17/25
2. Configure `JAVA_HOME` para o JDK novo
3. No projeto:

```bash
cd mobile
npx expo prebuild -p android --clean
cd android
.\gradlew.bat assembleRelease
```

APK gerado em:

`android/app/build/outputs/apk/release/app-release.apk`
