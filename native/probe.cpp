#include <iostream>
#include <chrono>
int main() {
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
    std::cout << "Platform: " << platform << "\nNative wallpaper attachment: not implemented\n";
    return 0;
}
