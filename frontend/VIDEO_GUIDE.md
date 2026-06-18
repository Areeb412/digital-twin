# 3D Portfolio Video Guide

The frontend hero is wired to play:

```text
frontend/public/media/areeb-3d-portfolio.mp4
```

## Best Format

- Export as `MP4` with `H.264`.
- Use `1920x1080` or `2560x1440`.
- Keep it between `8` and `18` seconds.
- Use `24fps` or `30fps`.
- Keep the file under `12 MB` if possible.
- Make it loop cleanly because the hero plays it on repeat.
- Avoid important text near the edges; the video is cropped with `object-cover`.

## How To Make It

1. Create a 3D scene in Blender, Spline, Unreal, Cinema 4D, or After Effects.
2. Use a dark cinematic environment with your avatar, name, or a futuristic AI workspace.
3. Animate a slow camera push, orbit, or reveal.
4. Render/export the clip.
5. Compress it with HandBrake or FFmpeg.
6. Save the final file as `frontend/public/media/areeb-3d-portfolio.mp4`.

## FFmpeg Compression

```bash
ffmpeg -i input-video.mp4 -vf "scale=1920:-2" -c:v libx264 -preset slow -crf 23 -an frontend/public/media/areeb-3d-portfolio.mp4
```

Use `-crf 20` for higher quality or `-crf 26` for a smaller file.

## Prompt Direction For AI Video Tools

```text
Cinematic 3D portfolio hero video for Areeb Sajid, an LLM engineer and agentic AI developer.
Dark premium technology environment, holographic AI interfaces, subtle amber and teal lighting,
camera slowly pushing through a futuristic workspace, clean depth of field, professional product
demo style, seamless loop, no readable text, no logos, 16:9.
```
