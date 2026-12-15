// Read-only enumeration: never changes display configuration.
#define NOMINMAX
#include <windows.h>
#include <iostream>
static BOOL CALLBACK report(HMONITOR monitor,HDC,LPRECT,LPARAM count) {
    MONITORINFO info{};
    info.cbSize=sizeof(info);
    if(!GetMonitorInfoW(monitor,&info)) return FALSE;
    const RECT& r=info.rcMonitor;
    std::cout << "monitor x=" << r.left << " y=" << r.top
              << " width=" << r.right-r.left << " height=" << r.bottom-r.top
              << " primary=" << ((info.dwFlags & MONITORINFOF_PRIMARY)!=0) << '\n';
    ++*reinterpret_cast<unsigned*>(count);
    return TRUE;
}
int main() {
    unsigned count=0;
    if(!EnumDisplayMonitors(nullptr,nullptr,report,reinterpret_cast<LPARAM>(&count)) || count==0) {
        std::cerr << "No interactive monitor enumeration available\n"; return 1;
    }
    std::cout << "count=" << count << '\n';
    return 0;
}
