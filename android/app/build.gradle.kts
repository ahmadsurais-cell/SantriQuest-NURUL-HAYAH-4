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
        versionCode = 5
        versionName = "1.4"
        // Masuk dengan Carios (aplikasi "SantriQuest" di cariosin.com/developers/apps, jenis terpasang, PKCE).
        // Client ID boleh terlihat: aplikasi ini tidak memakai client secret.
        buildConfigField("String", "CARIOS_URL", "\"https://cariosin.com\"")
        buildConfigField("String", "CARIOS_CLIENT_ID", "\"7xkjs6yu88xsxyffvbcjteo7\"")
        buildConfigField("String", "CARIOS_REDIRECT", "\"com.nurulhayah4.santriquest:/callback\"")
        // Sama dengan yang diminta server game. "school" membawa peran dan putra/putri.
        buildConfigField("String", "CARIOS_SCOPE", "\"openid profile username school\"")
        // Server game: satu-satunya pintu masuk. Aplikasi ini membukanya dan menukar kode masuk Carios di sana.
        buildConfigField("String", "SERVER_URL", "\"https://semesta.nurulhayah.com\"")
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
