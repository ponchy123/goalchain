"""
GoalChain Synced Demo Video Creator
Creates video with synchronized audio, video, and subtitles
"""

import subprocess
import os
import json
import sys

OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))
FINAL_OUTPUT = os.path.join(OUTPUT_DIR, "goalchain_demo_final.mp4")

# Video settings
WIDTH = 1920
HEIGHT = 1080
FPS = 30

# Scene definitions with exact timing
SCENES = [
    {
        "name": "intro",
        "image": "thumbnail.png",
        "start": 0,
        "end": 5,
        "narration": "GoalChain is a decentralized football fan platform, built for the Tether Developers Cup.",
        "subtitles": [
            {"start": 0, "end": 2.5, "text": "GoalChain is a decentralized\nfootball fan platform"},
            {"start": 2.5, "end": 5, "text": "Built for the Tether Developers Cup"}
        ]
    },
    {
        "name": "community",
        "image": "screenshot_community.png",
        "start": 5,
        "end": 20,
        "narration": "First, let's explore the P2P Community feature. Using Pears Stack's Hyperswarm, fans can connect directly to each other. No servers needed. Join a room like World Cup 2026, and start chatting with fans worldwide. Even in a stadium with no internet, you can share predictions and messages in real time.",
        "subtitles": [
            {"start": 5.5, "end": 8, "text": "First, let's explore the\nP2P Community feature"},
            {"start": 8, "end": 11.5, "text": "Using Pears Stack's Hyperswarm\nfans can connect directly"},
            {"start": 11.5, "end": 14, "text": "No servers needed"},
            {"start": 14, "end": 17, "text": "Join a room like World Cup 2026\nand start chatting"},
            {"start": 17, "end": 20, "text": "Even with no internet\nyou can share predictions"}
        ]
    },
    {
        "name": "ai",
        "image": "screenshot_ai.png",
        "start": 20,
        "end": 35,
        "narration": "Now, let's analyze a match using QVAC's local AI. The AI runs entirely on your device. No data leaves your machine. Watch as it generates a detailed analysis with predicted score, key players, and tactical insights. This is privacy-first AI.",
        "subtitles": [
            {"start": 20.5, "end": 23.5, "text": "Now let's analyze a match\nusing QVAC's local AI"},
            {"start": 23.5, "end": 26.5, "text": "The AI runs entirely on your device"},
            {"start": 26.5, "end": 29, "text": "No data leaves your machine"},
            {"start": 29, "end": 32, "text": "Watch as it generates\na detailed analysis"},
            {"start": 32, "end": 35, "text": "This is privacy-first AI"}
        ]
    },
    {
        "name": "wallet",
        "image": "screenshot_wallet.png",
        "start": 35,
        "end": 50,
        "narration": "Finally, let's tip another fan using WDK. GoalChain creates a self-custodial wallet where you own your keys. Send USDT directly to other fans. No middlemen, no fees. The transaction is recorded on-chain and viewable on the explorer.",
        "subtitles": [
            {"start": 35.5, "end": 38.5, "text": "Finally let's tip another fan\nusing WDK"},
            {"start": 38.5, "end": 41.5, "text": "GoalChain creates\na self-custodial wallet"},
            {"start": 41.5, "end": 44, "text": "You own your keys"},
            {"start": 44, "end": 47, "text": "Send USDT directly\nto other fans"},
            {"start": 47, "end": 50, "text": "No middlemen no fees\nrecorded on-chain"}
        ]
    },
    {
        "name": "outro",
        "image": "thumbnail.png",
        "start": 50,
        "end": 60,
        "narration": "GoalChain brings together QVAC, Pears Stack, and WDK to create a complete football fan experience. The future of football fandom is decentralized. Try it out today.",
        "subtitles": [
            {"start": 50.5, "end": 53.5, "text": "GoalChain brings together\nQVAC Pears and WDK"},
            {"start": 53.5, "end": 56.5, "text": "The future of football fandom\nis decentralized"},
            {"start": 56.5, "end": 60, "text": "Try it out today"}
        ]
    }
]

def check_dependencies():
    """Check if required tools are available"""
    print("Checking dependencies...")

    # Check FFmpeg
    try:
        subprocess.run(["ffmpeg", "-version"], capture_output=True, check=True)
        print("  ✓ FFmpeg found")
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("  ✗ FFmpeg not found! Please install FFmpeg.")
        return False

    # Check edge-tts
    try:
        subprocess.run(["edge-tts", "--version"], capture_output=True, check=True)
        print("  ✓ edge-tts found")
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("  Installing edge-tts...")
        subprocess.run([sys.executable, "-m", "pip", "install", "edge-tts", "-q"], capture_output=True)
        print("  ✓ edge-tts installed")

    return True

def generate_audio():
    """Generate voiceover audio using edge-tts"""
    print("\n[1/4] Generating voiceover audio...")

    audio_dir = os.path.join(OUTPUT_DIR, "audio")
    os.makedirs(audio_dir, exist_ok=True)

    # Full narration text
    full_narration = " ".join([scene["narration"] for scene in SCENES])

    # Generate audio with edge-tts
    audio_file = os.path.join(audio_dir, "narration.mp3")

    cmd = [
        "edge-tts",
        "--voice", "en-US-GuyNeural",
        "--rate", "+0%",
        "--text", full_narration,
        "--write-media", audio_file
    ]

    subprocess.run(cmd, capture_output=True)
    print(f"  ✓ Audio generated: {audio_file}")

    return audio_file

def create_subtitle_file():
    """Create SRT subtitle file with proper timing"""
    print("\n[2/4] Creating subtitles...")

    srt_path = os.path.join(OUTPUT_DIR, "subtitles_final.srt")

    lines = []
    sub_index = 1

    for scene in SCENES:
        for sub in scene["subtitles"]:
            start_time = format_srt_time(sub["start"])
            end_time = format_srt_time(sub["end"])

            lines.append(f"{sub_index}")
            lines.append(f"{start_time} --> {end_time}")
            lines.append(sub["text"])
            lines.append("")
            sub_index += 1

    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    print(f"  ✓ Subtitles created: {srt_path}")
    return srt_path

def format_srt_time(seconds):
    """Convert seconds to SRT time format"""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    millis = int((seconds % 1) * 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"

def create_scene_videos():
    """Create individual scene videos"""
    print("\n[3/4] Creating scene videos...")

    scene_dir = os.path.join(OUTPUT_DIR, "scenes")
    os.makedirs(scene_dir, exist_ok=True)

    scene_videos = []

    for i, scene in enumerate(SCENES):
        duration = scene["end"] - scene["start"]
        image_path = os.path.join(OUTPUT_DIR, scene["image"])
        output_path = os.path.join(scene_dir, f"scene_{i:02d}.mp4")

        # Create video with fade effects
        cmd = [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-loop", "1",
            "-t", str(duration),
            "-i", image_path,
            "-vf", (
                f"scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=decrease,"
                f"pad={WIDTH}:{HEIGHT}:(ow-iw)/2:(oh-ih)/2:black,"
                f"fade=t=in:st=0:d=0.5,"
                f"fade=t=out:st={duration-0.5}:d=0.5"
            ),
            "-c:v", "libx264",
            "-crf", "23",
            "-preset", "medium",
            "-pix_fmt", "yuv420p",
            output_path
        ]

        subprocess.run(cmd, capture_output=True)
        scene_videos.append(output_path)
        print(f"  ✓ Scene {i+1}: {scene['name']} ({duration}s)")

    return scene_videos

def combine_video_and_audio(scene_videos, audio_file):
    """Combine scene videos with audio"""
    print("\n[4/4] Combining video and audio...")

    # First, concatenate all scene videos
    scene_dir = os.path.join(OUTPUT_DIR, "scenes")
    concat_file = os.path.join(scene_dir, "filelist.txt")

    with open(concat_file, "w") as f:
        for video in scene_videos:
            f.write(f"file '{video}'\n")

    temp_video = os.path.join(OUTPUT_DIR, "temp_video.mp4")

    cmd_concat = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "concat", "-safe", "0",
        "-i", concat_file,
        "-c", "copy",
        temp_video
    ]

    subprocess.run(cmd_concat, capture_output=True)
    print("  ✓ Video concatenated")

    # Add audio to video
    cmd_add_audio = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", temp_video,
        "-i", audio_file,
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        os.path.join(OUTPUT_DIR, "temp_with_audio.mp4")
    ]

    subprocess.run(cmd_add_audio, capture_output=True)
    print("  ✓ Audio added")

    # Burn subtitles
    srt_path = os.path.join(OUTPUT_DIR, "subtitles_final.srt")

    # Windows path needs escaping for FFmpeg
    srt_path_escaped = srt_path.replace("\\", "/").replace(":", "\\:")

    cmd_burn_subs = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", os.path.join(OUTPUT_DIR, "temp_with_audio.mp4"),
        "-vf", f"subtitles='{srt_path_escaped}':force_style='FontSize=24,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,Outline=2'",
        "-c:v", "libx264",
        "-crf", "23",
        "-c:a", "copy",
        FINAL_OUTPUT
    ]

    subprocess.run(cmd_burn_subs, capture_output=True)
    print("  ✓ Subtitles burned")

    # Cleanup temp files
    for f in [temp_video, os.path.join(OUTPUT_DIR, "temp_with_audio.mp4"), concat_file]:
        if os.path.exists(f):
            os.remove(f)

    print(f"\n  ✓ Final video: {FINAL_OUTPUT}")

def main():
    print("=" * 60)
    print("GoalChain Synced Demo Video Creator")
    print("=" * 60)

    # Check dependencies
    if not check_dependencies():
        return

    # Generate audio
    audio_file = generate_audio()

    # Create subtitles
    srt_path = create_subtitle_file()

    # Create scene videos
    scene_videos = create_scene_videos()

    # Combine everything
    combine_video_and_audio(scene_videos, audio_file)

    # Get video info
    print("\n" + "=" * 60)
    print("Video Information:")
    print("=" * 60)

    cmd_info = ["ffprobe", "-v", "error", "-show_entries",
                "format=duration,size", "-of", "json", FINAL_OUTPUT]

    result = subprocess.run(cmd_info, capture_output=True, text=True)
    if result.returncode == 0:
        info = json.loads(result.stdout)
        duration = float(info["format"]["duration"])
        size = int(info["format"]["size"])
        print(f"  Duration: {int(duration//60)}:{int(duration%60):02d}")
        print(f"  Size: {size/1024/1024:.1f} MB")
        print(f"  Resolution: {WIDTH}x{HEIGHT}")
        print(f"  File: {FINAL_OUTPUT}")

    print("\n" + "=" * 60)
    print("Demo video created successfully!")
    print("=" * 60)

if __name__ == "__main__":
    main()
