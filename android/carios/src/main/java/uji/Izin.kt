package uji
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.util.Log
class Izin : Activity() {
  override fun onCreate(b: Bundle?) { super.onCreate(b)
    val u = intent.data!!; Log.i("UJI", "Carios tiruan menerima ${u.path} redirect=${u.getQueryParameter("redirect_uri")}")
    window.decorView.postDelayed({ startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(u.getQueryParameter("redirect_uri") + "?code=" + "k".repeat(43) + "&state=" + u.getQueryParameter("state"))).addCategory(Intent.CATEGORY_BROWSABLE)); finish() }, 1500) }
}
