plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.worldhub.app"
    compileSdk = 35

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    defaultConfig {
        applicationId = "com.worldhub.app"
        minSdk = 23
        targetSdk = 35
        versionCode = 3
        versionName = "1.0.2"
    }


    // Give the fresh installable debug APK its own package ID so an older
    // WORLDHUB install or a different signing certificate cannot block installation.
    buildTypes {
        getByName("debug") {
            applicationIdSuffix = ".fresh"
            versionNameSuffix = "-fresh"
        }
    }
}
