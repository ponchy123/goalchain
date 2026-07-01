@echo off
title GoalChain Demo Video Builder
color 0A

echo ========================================
echo    GoalChain Demo Video Builder
echo ========================================
echo.

cd /d "%~dp0"

REM Check for FFmpeg
echo [1/4] Checking for FFmpeg...
where ffmpeg >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: FFmpeg not found!
    echo.
    echo Please install FFmpeg:
    echo 1. Download from https://ffmpeg.org/download.html
    echo 2. Add to PATH environment variable
    echo.
    pause
    exit /b 1
)
echo       FFmpeg found!
echo.

REM Check for images
echo [2/4] Checking for images...
if not exist "thumbnail.png" (
    echo ERROR: thumbnail.png not found!
    echo Run generate_images.py first.
    pause
    exit /b 1
)
if not exist "screenshot_community.png" (
    echo ERROR: screenshot_community.png not found!
    pause
    exit /b 1
)
if not exist "screenshot_ai.png" (
    echo ERROR: screenshot_ai.png not found!
    pause
    exit /b 1
)
if not exist "screenshot_wallet.png" (
    echo ERROR: screenshot_wallet.png not found!
    pause
    exit /b 1
)
echo       All images found!
echo.

REM Create simple slideshow video
echo [3/4] Creating video...

echo       Creating scene 1/5: Intro...
ffmpeg -y -hide_banner -loglevel error -loop 1 -t 5 -i thumbnail.png -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fade=t=in:st=0:d=1,fade=t=out:st=4:d=1" -c:v libx264 -crf 23 -pix_fmt yuv420p scene1.mp4

echo       Creating scene 2/5: Community...
ffmpeg -y -hide_banner -loglevel error -loop 1 -t 15 -i screenshot_community.png -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fade=t=in:st=0:d=1,fade=t=out:st=14:d=1" -c:v libx264 -crf 23 -pix_fmt yuv420p scene2.mp4

echo       Creating scene 3/5: AI Analyst...
ffmpeg -y -hide_banner -loglevel error -loop 1 -t 15 -i screenshot_ai.png -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fade=t=in:st=0:d=1,fade=t=out:st=14:d=1" -c:v libx264 -crf 23 -pix_fmt yuv420p scene3.mp4

echo       Creating scene 4/5: Wallet...
ffmpeg -y -hide_banner -loglevel error -loop 1 -t 15 -i screenshot_wallet.png -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fade=t=in:st=0:d=1,fade=t=out:st=14:d=1" -c:v libx264 -crf 23 -pix_fmt yuv420p scene4.mp4

echo       Creating scene 5/5: Outro...
ffmpeg -y -hide_banner -loglevel error -loop 1 -t 5 -i thumbnail.png -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fade=t=in:st=0:d=1,fade=t=out:st=4:d=1" -c:v libx264 -crf 23 -pix_fmt yuv420p scene5.mp4

echo       All scenes created!
echo.

REM Concatenate scenes
echo [4/4] Combining scenes...

echo file 'scene1.mp4' > filelist.txt
echo file 'scene2.mp4' >> filelist.txt
echo file 'scene3.mp4' >> filelist.txt
echo file 'scene4.mp4' >> filelist.txt
echo file 'scene5.mp4' >> filelist.txt

ffmpeg -y -hide_banner -loglevel error -f concat -safe 0 -i filelist.txt -c copy goalchain_demo.mp4

REM Cleanup
del scene1.mp4 scene2.mp4 scene3.mp4 scene4.mp4 scene5.mp4 filelist.txt 2>nul

echo.
echo ========================================
echo    Video created successfully!
echo ========================================
echo.
echo Output: goalchain_demo.mp4
echo Duration: ~55 seconds
echo Resolution: 1920x1080
echo.
echo To extend to 3 minutes, duplicate scenes
echo or add more content.
echo.
pause
