# WORLDHUB Android wrapper

This Android app opens the WORLDHUB HTTPS web application in a secure WebView.

## Build and artifacts

The GitHub Actions workflow is **WORLDHUB Android APK and Play Store bundle**:
https://github.com/muzamiltofail8900-droid/Global-humas-need/actions/workflows/build-android.yml

A successful run uploads the artifact **WORLDHUB-Android-Packages**, containing:
- `app-debug.apk`: direct-install debug build, with a fresh-install package ID suffix.
- `app-release.aab`: release bundle build output; it is not a direct-install APK.

## Production release limitations

The debug APK is signed with the ephemeral CI debug key and is intended for testing. A production APK/AAB requires a securely managed release keystore, signing configuration and protected CI secrets. Physical-device testing and Google Play submission are separate steps and are not completed by compiling the package.
