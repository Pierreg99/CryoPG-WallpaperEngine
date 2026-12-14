package it.cryopg.wallpaper
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Shader
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.service.wallpaper.WallpaperService
import android.view.SurfaceHolder
import kotlin.math.sin
class AuroraService: WallpaperService() {
 override fun onCreateEngine(): Engine = AuroraEngine()
 inner class AuroraEngine: Engine() {
  private val handler=Handler(Looper.getMainLooper())
  private val paint=Paint(Paint.ANTI_ALIAS_FLAG)
  private var visible=false
  private var ready=false
  private var destroyed=false
  private val frame=Runnable { drawFrame() }
  private fun schedule() { handler.removeCallbacks(frame); if(visible && ready && !destroyed) handler.post(frame) }
  override fun onVisibilityChanged(v:Boolean) { visible=v; schedule() }
  override fun onSurfaceCreated(holder:SurfaceHolder) { super.onSurfaceCreated(holder); ready=true; schedule() }
  override fun onSurfaceChanged(holder:SurfaceHolder,format:Int,width:Int,height:Int) { super.onSurfaceChanged(holder,format,width,height); schedule() }
  override fun onSurfaceDestroyed(holder:SurfaceHolder) { ready=false; handler.removeCallbacks(frame); super.onSurfaceDestroyed(holder) }
  override fun onDestroy() { destroyed=true; handler.removeCallbacks(frame); super.onDestroy() }
  private fun drawFrame() {
   if(!visible || !ready || destroyed) return
   var canvas:Canvas?=null
   try {
    canvas=surfaceHolder.lockCanvas()
    if(canvas!=null) {
     val t=SystemClock.elapsedRealtime()/2000.0
     val shift=(sin(t)*70+110).toInt()
     paint.shader=LinearGradient(0f,0f,canvas.width.toFloat(),canvas.height.toFloat(),intArrayOf(Color.rgb(5,9,24),Color.rgb(35,shift,180),Color.rgb(90,35,150)),null,Shader.TileMode.CLAMP)
     canvas.drawRect(0f,0f,canvas.width.toFloat(),canvas.height.toFloat(),paint)
    }
   } catch (_: IllegalArgumentException) { /* surface changed */ }
   catch (_: IllegalStateException) { /* surface unavailable */ }
   finally { canvas?.let { try { surfaceHolder.unlockCanvasAndPost(it) } catch (_: IllegalArgumentException) { } catch (_: IllegalStateException) { } } }
   val lowPower=getSystemService(PowerManager::class.java)?.isPowerSaveMode==true
   if(visible && ready && !destroyed) handler.postDelayed(frame,if(lowPower) 100L else 33L)
  }
 }
}
