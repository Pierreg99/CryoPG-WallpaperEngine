package it.cryopg.wallpaper
import android.app.Activity
import android.app.WallpaperManager
import android.content.ComponentName
import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.Toast
class MainActivity: Activity() {
 override fun onCreate(savedInstanceState: Bundle?) {
  super.onCreate(savedInstanceState)
  setContentView(Button(this).apply {
   text = "Preview Cryo Aurora wallpaper"
   setOnClickListener {
    try { startActivity(Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER).putExtra(WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT, ComponentName(this@MainActivity,AuroraService::class.java))) }
    catch (e: android.content.ActivityNotFoundException) { Toast.makeText(this@MainActivity,"Live wallpaper picker unavailable",Toast.LENGTH_LONG).show() }
   }
  })
 }
}
