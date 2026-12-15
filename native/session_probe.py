"""Read-only session hint; environment values are not proof of compositor support."""
import os
import json

def classify(env):
    kind=env.get("XDG_SESSION_TYPE","").lower()
    if kind=="wayland" or env.get("WAYLAND_DISPLAY"):
        return {"session":"wayland","live_adapter":"unsupported","reason":"compositor-specific wallpaper integration required"}
    if kind=="x11" or env.get("DISPLAY"):
        return {"session":"x11","live_adapter":"experimental","reason":"explicit X11 adapter; visual acceptance required"}
    return {"session":"unknown","live_adapter":"unsupported","reason":"no display session detected"}

if __name__=="__main__":
    print(json.dumps(classify(os.environ)))
