// Experimental X11 desktop-type window; window manager decides placement.
#include <X11/Xlib.h>
#include <X11/Xatom.h>
#include <chrono>
#include <csignal>
#include <cmath>
#include <iostream>
#include <thread>
static volatile std::sig_atomic_t active=1;
static void stop(int){active=0;}
int main(int argc,char** argv){
 if(argc!=2 || std::string(argv[1])!="--preview-desktop"){std::cerr<<"Use --preview-desktop explicitly\n";return 2;}
 Display* d=XOpenDisplay(nullptr);if(!d){std::cerr<<"No X11 display\n";return 1;}
 int s=DefaultScreen(d);Window root=RootWindow(d,s);
 Window w=XCreateSimpleWindow(d,root,0,0,DisplayWidth(d,s),DisplayHeight(d,s),0,0,BlackPixel(d,s));
 Atom type=XInternAtom(d,"_NET_WM_WINDOW_TYPE",False),desktop=XInternAtom(d,"_NET_WM_WINDOW_TYPE_DESKTOP",False);
 XChangeProperty(d,w,type,XA_ATOM,32,PropModeReplace,reinterpret_cast<unsigned char*>(&desktop),1);
 Atom state=XInternAtom(d,"_NET_WM_STATE",False),below=XInternAtom(d,"_NET_WM_STATE_BELOW",False);
 XChangeProperty(d,w,state,XA_ATOM,32,PropModeReplace,reinterpret_cast<unsigned char*>(&below),1);
 XStoreName(d,w,"Cryo experimental live wallpaper");XSelectInput(d,w,StructureNotifyMask);XMapWindow(d,w);XLowerWindow(d,w);
 GC gc=XCreateGC(d,w,0,nullptr);std::signal(SIGINT,stop);std::signal(SIGTERM,stop);
 Visual* v=DefaultVisual(d,s);if(v->c_class!=TrueColor){XFreeGC(d,gc);XDestroyWindow(d,w);XCloseDisplay(d);return 1;}
 auto component=[](unsigned n,unsigned long mask){if(!mask)return 0UL;unsigned shift=0;while(((mask>>shift)&1UL)==0)++shift;return (((mask>>shift)*n/255)<<shift)&mask;};
 unsigned tick=0;bool mapped=true;
 while(active){
  while(XPending(d)){XEvent e;XNextEvent(d,&e);if(e.type==DestroyNotify){active=0;w=0;}if(e.type==UnmapNotify)mapped=false;if(e.type==MapNotify)mapped=true;}
  if(!active)break;
  if(mapped){XWindowAttributes a;XGetWindowAttributes(d,w,&a);for(int y=0;y<a.height;y+=8){unsigned green=static_cast<unsigned>(105+80*std::sin(y*.012+tick*.04));unsigned long pixel=component(25,v->red_mask)|component(green,v->green_mask)|component(150,v->blue_mask);XSetForeground(d,gc,pixel);XFillRectangle(d,w,gc,0,y,a.width,8);}XFlush(d);++tick;}
  std::this_thread::sleep_for(std::chrono::milliseconds(50));
 }
 XFreeGC(d,gc);if(w)XDestroyWindow(d,w);XCloseDisplay(d);return 0;
}
