@echo off
REM GoalChain Demo Video Creator
REM Creates a 3-minute demo video from screenshots

echo ========================================
echo GoalChain Demo Video Creator
echo ========================================

cd /d "%~dp0"

REM Check if FFmpeg is available
where ffmpeg >nul 2>nul
if %errorlevel% neq 0 (
    echo FFmpeg not found! Please install FFmpeg.
    echo Download from: https://ffmpeg.org/download.html
    pause
    exit /b 1
)

echo.
echo Creating demo video from screenshots...
echo.

REM Create video from images (slideshow)
REM Each image shows for 5 seconds, total ~3 minutes

ffmpeg -y -hide_banner ^
  -loop 1 -t 5 -i thumbnail.png ^
  -loop 1 -t 45 -i screenshot_community.png ^
  -loop 1 -t 45 -i screenshot_ai.png ^
  -loop 1 -t 45 -i screenshot_wallet.png ^
  -loop 1 -t 5 -i thumbnail.png ^
  -filter_complex ^
  "[0:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fade=t=out:st=4:d=1[v0]; ^
   [1:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fade=t=in:st=0:d=1,fade=t=out:st=44:d=1[v1]; ^
   [2:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fade=t=in:st=0:d=1,fade=t=out:st=44:d=1[v2]; ^
   [3:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fade=t=in:st=0:d=1,fade=t=out:st=44:d=1[v3]; ^
   [4:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fade=t=in:st=0:d=1[v4]; ^
   [v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[outv]" ^
  -map "[outv]" ^
  -c:v libx264 -crf 23 -preset medium ^
  -pix_fmt yuv420p ^
  "goalchain_demo.mp4"

echo.
echo ========================================
echo Video created: goalchain_demo.mp4
echo ========================================
echo.
pause
