plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android { namespace = "uji.carios"; compileSdk = 35
  defaultConfig { applicationId = "uji.carios"; minSdk = 24; targetSdk = 35; versionCode = 1; versionName = "1" }
  compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
  kotlinOptions { jvmTarget = "17" } }
