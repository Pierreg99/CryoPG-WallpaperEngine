#include <iostream>
#include <chrono>
#include <filesystem>
#if defined(_WIN32)
#define NOMINMAX
#include <windows.h>
#endif
int main(int argc, char** argv) {
#if defined(_WIN32)
    const char* platform = "windows";
#elif defined(__APPLE__)
    const char* platform = "macos";
#elif defined(__ANDROID__)
    const char* platform = "android";
#elif defined(__linux__)
    const char* platform = "linux";
#else
    const char* platform = "unknown";
#endif
    static_assert(std::chrono::steady_clock::is_steady);
    if(argc==1) {
        std::cout << "Platform: " << platform << "\nNative live attachment: not implemented\n";
        return 0;
    }
    if(argc!=3 || std::string(argv[1])!="--set-static-bmp") { std::cerr<<"Usage: native_probe [--set-static-bmp ABSOLUTE_BMP]\n"; return 2; }
#if defined(_WIN32)
    std::error_code ec;
    auto path=std::filesystem::u8path(argv[2]);
    if(!path.is_absolute() || path.extension()!=L".bmp" || !std::filesystem::is_regular_file(path,ec)) { std::cerr<<"Choose an existing absolute .bmp path\n"; return 2; }
    if(!SystemParametersInfoW(SPI_SETDESKWALLPAPER,0,const_cast<wchar_t*>(path.c_str()),SPIF_UPDATEINIFILE|SPIF_SENDCHANGE)) { std::cerr<<"Wallpaper update failed\n"; return 1; }
    return 0;
#else
    std::cerr<<"Static BMP setter is Windows-only\n"; return 2;
#endif
}
