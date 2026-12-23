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
        versionCode = 2
        versionName = "1.1"
        // Masuk dengan Carios (aplikasi "SantriQuest" di cariosin.com/developers/apps, jenis terpasang, PKCE).
        // Client ID boleh terlihat: aplikasi ini tidak memakai client secret.
        buildConfigField("String", "CARIOS_URL", "\"https://cariosin.com\"")
        buildConfigField("String", "CARIOS_CLIENT_ID", "\"7xkjs6yu88xsxyffvbcjteo7\"")
        buildConfigField("String", "CARIOS_REDIRECT", "\"com.nurulhayah4.santriquest:/callback\"")
        // Tambahkan " school" setelah admin Carios mengizinkan data peran dan putra/putri.
        buildConfigField("String", "CARIOS_SCOPE", "\"openid profile username picture\"")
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
    sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("generated/peta"))
}

// Peta 3D dibawa di dalam APK: index.html di akar repo disalin menjadi assets/peta.html saat build.
val salinPeta by tasks.registering(Copy::class) {
    from(rootProject.file("../index.html"))
    into(layout.buildDirectory.dir("generated/peta"))
    rename { "peta.html" }
}
tasks.named("preBuild") { dependsOn(salinPeta) }
