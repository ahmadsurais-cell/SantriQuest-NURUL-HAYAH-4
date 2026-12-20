plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.nurulhayah4.santriquest"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.nurulhayah4.santriquest"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
        // Alamat server game. Kosong: aplikasi menanyakannya saat pertama dibuka.
        buildConfigField("String", "SERVER_URL", "\"\"")
        buildConfigField("String", "CARIOS_URL", "\"https://cariosin.com\"")
    }
    buildFeatures { buildConfig = true }
    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}
