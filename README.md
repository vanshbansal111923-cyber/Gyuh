# What If Thor Aimed For The Head — Full 58s v2 Studio

Complete 21-shot, 4-Act **Remotion + Three.js** 1080×1920 60fps vertical Short with your 58.02s VO (`public/audio/vo.mp3`) and 4-Act cinematic SFX/score (`public/audio/sfx_bed.wav`) pre-bundled.

## 1-Click GitHub Actions Render (Parallel 4x Speed)
1. Unzip and upload all files to a GitHub repository (including `.github/workflows/render.yml`).
2. Open **Actions** → **Render Full 58s v2 Short (Parallel + QA Sheet)** → click **Run workflow**.
3. Choose either:
   - `full_video` (default): Renders the **8-frame QA Contact Sheet** (~2 min) + renders all 58.6s at 60fps across **4 parallel GitHub runners** and stitches the final `thor-head-58s-final.mp4` (~12 min total).
   - `qa_sheet_only`: Renders only the 8-frame QA Contact Sheet in ~2 minutes for quick visual checks.
