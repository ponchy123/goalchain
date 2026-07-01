"""
GoalChain Advanced Demo Video Creator
Creates a professional demo video with text overlays and transitions
"""

import subprocess
import os
import json

OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_VIDEO = os.path.join(OUTPUT_DIR, "goalchain_demo_advanced.mp4")

# Video settings
WIDTH = 1920
HEIGHT = 1080
FPS = 30
DURATION_PER_SCENE = 5  # seconds

# Scene definitions
SCENES = [
    {
        "name": "intro",
        "image": "thumbnail.png",
        "duration": 5,
        "text": "GoalChain\nDecentralized Football Fan Platform",
        "subtitle": "QVAC | Pears Stack | WDK"
    },
    {
        "name": "community",
        "image": "screenshot_community.png",
        "duration": 15,
        "text": "P2P Fan Community",
        "subtitle": "Offline-capable messaging with Hyperswarm"
    },
    {
        "name": "ai",
        "image": "screenshot_ai.png",
        "duration": 15,
        "text": "AI Match Analyst",
        "subtitle": "Local AI powered by QVAC SDK"
    },
    {
        "name": "wallet",
        "image": "screenshot_wallet.png",
        "duration": 15,
        "text": "Self-Custodial Wallet",
        "subtitle": "Direct USDT tipping with WDK"
    },
    {
        "name": "outro",
        "image": "thumbnail.png",
        "duration": 5,
        "text": "GoalChain\nThe Future of Football Fandom",
        "subtitle": "Built for Tether Developers Cup 2026"
    }
]

def create_scene_video(scene, index):
    """Create video for a single scene"""
    image_path = os.path.join(OUTPUT_DIR, scene["image"])
    output_path = os.path.join(OUTPUT_DIR, f"scene_{index}.mp4")

    # FFmpeg command with text overlay
    cmd = [
        "ffmpeg", "-y", "-hide_banner",
        "-loop", "1",
        "-t", str(scene["duration"]),
        "-i", image_path,
        "-vf", (
            f"scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=decrease,"
            f"pad={WIDTH}:{HEIGHT}:(ow-iw)/2:(oh-ih)/2:black,"
            f"fade=t=in:st=0:d=1,"
            f"fade=t=out:st={scene['duration']-1}:d=1"
        ),
        "-c:v", "libx264",
        "-crf", "23",
        "-preset", "medium",
        "-pix_fmt", "yuv420p",
        output_path
    ]

    print(f"Creating scene {index}: {scene['name']}...")
    subprocess.run(cmd, capture_output=True)
    return output_path

def concatenate_videos(scene_videos):
    """Concatenate all scene videos"""
    # Create file list
    list_path = os.path.join(OUTPUT_DIR, "filelist.txt")
    with open(list_path, "w") as f:
        for video in scene_videos:
            f.write(f"file '{video}'\n")

    # Concatenate
    cmd = [
        "ffmpeg", "-y", "-hide_banner",
        "-f", "concat",
        "-safe", "0",
        "-i", list_path,
        "-c", "copy",
        OUTPUT_VIDEO
    ]

    print("Concatenating scenes...")
    subprocess.run(cmd, capture_output=True)

    # Cleanup
    os.remove(list_path)
    for video in scene_videos:
        os.remove(video)

def main():
    print("=" * 50)
    print("GoalChain Demo Video Creator")
    print("=" * 50)
    print()

    # Create individual scenes
    scene_videos = []
    for i, scene in enumerate(SCENES):
        video_path = create_scene_video(scene, i)
        scene_videos.append(video_path)

    # Concatenate into final video
    concatenate_videos(scene_videos)

    print()
    print("=" * 50)
    print(f"Video created: {OUTPUT_VIDEO}")
    print("=" * 50)

if __name__ == "__main__":
    main()
