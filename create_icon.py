"""
GoalChain App Icon Generator
Creates a 256x256 PNG icon for the Electron app
"""

from PIL import Image, ImageDraw, ImageFont
import os

OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))
ICON_PATH = os.path.join(OUTPUT_DIR, "renderer", "icon.png")

# Colors
DARK_BG = (15, 15, 35)
ACCENT_BLUE = (0, 217, 255)
ACCENT_GREEN = (0, 255, 136)
WHITE = (255, 255, 255)

def create_icon():
    # Create 256x256 icon
    size = 256
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Draw circle background
    margin = 10
    draw.ellipse(
        [(margin, margin), (size - margin, size - margin)],
        fill=DARK_BG,
        outline=ACCENT_BLUE,
        width=4
    )

    # Draw football (soccer ball) - simplified
    center_x, center_y = size // 2, size // 2 - 10
    ball_radius = 60

    # Ball outline
    draw.ellipse(
        [(center_x - ball_radius, center_y - ball_radius),
         (center_x + ball_radius, center_y + ball_radius)],
        fill=WHITE,
        outline=DARK_BG,
        width=2
    )

    # Pentagon pattern on ball (simplified)
    pentagon_size = 25
    pentagon_positions = [
        (center_x, center_y),
        (center_x - 30, center_y - 20),
        (center_x + 30, center_y - 20),
        (center_x - 25, center_y + 25),
        (center_x + 25, center_y + 25)
    ]

    for px, py in pentagon_positions:
        draw.regular_polygon(
            (px, py, pentagon_size // 2),
            5,
            fill=DARK_BG,
            outline=DARK_BG
        )

    # Draw text "GC" below ball
    try:
        font = ImageFont.truetype("arial.ttf", 48)
    except:
        font = ImageFont.load_default()

    text = "GC"
    text_bbox = draw.textbbox((0, 0), text, font=font)
    text_width = text_bbox[2] - text_bbox[0]
    text_x = (size - text_width) // 2
    text_y = size - 55

    draw.text((text_x, text_y), text, fill=ACCENT_GREEN, font=font)

    # Save icon
    os.makedirs(os.path.dirname(ICON_PATH), exist_ok=True)
    img.save(ICON_PATH, "PNG")
    print(f"Icon created: {ICON_PATH}")

    # Also create.ico for Windows
    ico_path = os.path.join(OUTPUT_DIR, "renderer", "icon.ico")
    img.save(ico_path, format="ICO", sizes=[(256, 256), (128, 128), (64, 64), (32, 32), (16, 16)])
    print(f"ICO created: {ico_path}")

if __name__ == "__main__":
    create_icon()
