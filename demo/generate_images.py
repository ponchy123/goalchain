"""
GoalChain Demo Image Generator
Creates placeholder images for demo video
"""

from PIL import Image, ImageDraw, ImageFont
import os

# Output directory
OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))

# Colors
DARK_BG = (15, 15, 35)
ACCENT_BLUE = (0, 217, 255)
ACCENT_GREEN = (0, 255, 136)
WHITE = (255, 255, 255)
GRAY = (160, 160, 160)

def create_thumbnail():
    """Create YouTube thumbnail"""
    img = Image.new('RGB', (1920, 1080), DARK_BG)
    draw = ImageDraw.Draw(img)

    # Draw gradient effect
    for y in range(1080):
        r = int(15 + (y / 1080) * 20)
        g = int(15 + (y / 1080) * 10)
        b = int(35 + (y / 1080) * 30)
        draw.line([(0, y), (1920, y)], fill=(r, g, b))

    # Draw accent lines
    draw.rectangle([(100, 200), (1820, 202)], fill=ACCENT_BLUE)
    draw.rectangle([(100, 878), (1820, 880)], fill=ACCENT_GREEN)

    # Draw text
    try:
        font_large = ImageFont.truetype("arial.ttf", 120)
        font_medium = ImageFont.truetype("arial.ttf", 60)
        font_small = ImageFont.truetype("arial.ttf", 40)
    except:
        font_large = ImageFont.load_default()
        font_medium = ImageFont.load_default()
        font_small = ImageFont.load_default()

    # Title
    draw.text((960, 350), "GoalChain", fill=WHITE, font=font_large, anchor="mm")
    draw.text((960, 480), "Decentralized Football Fan Platform", fill=GRAY, font=font_medium, anchor="mm")

    # Tech badges
    badges = ["QVAC", "Pears Stack", "WDK"]
    x_start = 460
    for i, badge in enumerate(badges):
        x = x_start + i * 350
        draw.rounded_rectangle([(x, 600), (x + 280, 680)], radius=10, fill=ACCENT_BLUE)
        draw.text((x + 140, 640), badge, fill=DARK_BG, font=font_small, anchor="mm")

    # Footer
    draw.text((960, 950), "Tether Developers Cup 2026", fill=GRAY, font=font_small, anchor="mm")

    img.save(os.path.join(OUTPUT_DIR, "thumbnail.png"))
    print("Created: thumbnail.png")

def create_community_screenshot():
    """Create P2P Community tab screenshot"""
    img = Image.new('RGB', (1200, 800), DARK_BG)
    draw = ImageDraw.Draw(img)

    # Header
    draw.rectangle([(0, 0), (1200, 80)], fill=(20, 20, 45))
    draw.text((600, 40), "GoalChain - P2P Community", fill=WHITE, anchor="mm")

    # Tabs
    tabs = ["Community", "AI Analyst", "Wallet"]
    for i, tab in enumerate(tabs):
        x = 200 + i * 300
        color = ACCENT_GREEN if i == 0 else GRAY
        draw.rounded_rectangle([(x - 100, 100), (x + 100, 150)], radius=8, fill=color if i == 0 else (40, 40, 60))
        draw.text((x, 125), tab, fill=DARK_BG if i == 0 else WHITE, anchor="mm")

    # Room input
    draw.rounded_rectangle([(100, 180), (800, 230)], radius=8, fill=(30, 30, 50))
    draw.text((120, 205), "worldcup2026", fill=GRAY)
    draw.rounded_rectangle([(820, 180), (1000, 230)], radius=8, fill=ACCENT_BLUE)
    draw.text((910, 205), "Join Room", fill=DARK_BG, anchor="mm")

    # Chat area
    draw.rounded_rectangle([(100, 260), (1100, 550)], radius=10, fill=(20, 20, 40))

    # Messages
    messages = [
        ("Fan_8f3a", "Brazil vs Argentina - Brazil wins 2-1!", False),
        ("You", "I predict 3-1 for Brazil!", True),
        ("Fan_2b7c", "Mbappe will score twice", False),
    ]
    y = 290
    for sender, text, is_own in messages:
        if is_own:
            draw.rounded_rectangle([(700, y), (1080, y + 50)], radius=8, fill=ACCENT_GREEN)
            draw.text((890, y + 25), text, fill=DARK_BG, anchor="mm")
        else:
            draw.rounded_rectangle([(120, y), (500, y + 50)], radius=8, fill=(40, 40, 60))
            draw.text((140, y + 15), sender, fill=ACCENT_BLUE, anchor="lm")
            draw.text((140, y + 35), text, fill=WHITE, anchor="lm")
        y += 70

    # Input area
    draw.rounded_rectangle([(100, 580), (900, 630)], radius=8, fill=(30, 30, 50))
    draw.text((120, 605), "Send a message...", fill=GRAY)
    draw.rounded_rectangle([(920, 580), (1100, 630)], radius=8, fill=ACCENT_BLUE)
    draw.text((1010, 605), "Send", fill=DARK_BG, anchor="mm")

    # Predictions panel
    draw.rounded_rectangle([(100, 660), (1100, 780)], radius=10, fill=(20, 20, 40))
    draw.text((120, 680), "Live Predictions", fill=ACCENT_GREEN)
    draw.text((120, 720), "• Fan_8f3a: Brazil 2-1 Argentina", fill=WHITE)
    draw.text((120, 750), "• You: Brazil 3-1 Argentina", fill=WHITE)

    img.save(os.path.join(OUTPUT_DIR, "screenshot_community.png"))
    print("Created: screenshot_community.png")

def create_ai_screenshot():
    """Create AI Analyst tab screenshot"""
    img = Image.new('RGB', (1200, 800), DARK_BG)
    draw = ImageDraw.Draw(img)

    # Header
    draw.rectangle([(0, 0), (1200, 80)], fill=(20, 20, 45))
    draw.text((600, 40), "GoalChain - AI Match Analyst", fill=WHITE, anchor="mm")

    # Tabs
    tabs = ["Community", "AI Analyst", "Wallet"]
    for i, tab in enumerate(tabs):
        x = 200 + i * 300
        color = ACCENT_GREEN if i == 1 else GRAY
        draw.rounded_rectangle([(x - 100, 100), (x + 100, 150)], radius=8, fill=color if i == 1 else (40, 40, 60))
        draw.text((x, 125), tab, fill=DARK_BG if i == 1 else WHITE, anchor="mm")

    # Initialize button
    draw.rounded_rectangle([(100, 180), (350, 230)], radius=8, fill=ACCENT_BLUE)
    draw.text((225, 205), "Initialize AI", fill=DARK_BG, anchor="mm")

    # Status
    draw.text((380, 205), "✓ AI Ready (QVAC SDK)", fill=ACCENT_GREEN, anchor="lm")

    # Match input
    draw.rounded_rectangle([(100, 260), (1100, 350)], radius=10, fill=(20, 20, 40))
    draw.text((120, 280), "Brazil vs Argentina, World Cup 2026 Semi-Final", fill=WHITE)
    draw.rounded_rectangle([(100, 370), (350, 420)], radius=8, fill=ACCENT_GREEN)
    draw.text((225, 395), "Analyze Match", fill=DARK_BG, anchor="mm")

    # AI Response
    draw.rounded_rectangle([(100, 450), (1100, 780)], radius=10, fill=(20, 20, 40))
    draw.text((120, 470), "AI Analysis", fill=ACCENT_GREEN)

    analysis_lines = [
        "## Match Analysis: Brazil vs Argentina",
        "",
        "### Predicted Score",
        "**Brazil 2 - 1 Argentina**",
        "",
        "### Key Players to Watch",
        "- Brazil Midfielder: Excellent vision",
        "- Argentina Striker: Clinical finishing",
        "",
        "### Confidence Level: 7/10",
        "",
        "*Analysis by GoalChain AI (QVAC SDK)*"
    ]
    y = 510
    for line in analysis_lines:
        draw.text((140, y), line, fill=WHITE if line.startswith("#") or line.startswith("*") else GRAY)
        y += 22

    img.save(os.path.join(OUTPUT_DIR, "screenshot_ai.png"))
    print("Created: screenshot_ai.png")

def create_wallet_screenshot():
    """Create Wallet tab screenshot"""
    img = Image.new('RGB', (1200, 800), DARK_BG)
    draw = ImageDraw.Draw(img)

    # Header
    draw.rectangle([(0, 0), (1200, 80)], fill=(20, 20, 45))
    draw.text((600, 40), "GoalChain - Self-Custodial Wallet", fill=WHITE, anchor="mm")

    # Tabs
    tabs = ["Community", "AI Analyst", "Wallet"]
    for i, tab in enumerate(tabs):
        x = 200 + i * 300
        color = ACCENT_GREEN if i == 2 else GRAY
        draw.rounded_rectangle([(x - 100, 100), (x + 100, 150)], radius=8, fill=color if i == 2 else (40, 40, 60))
        draw.text((x, 125), tab, fill=DARK_BG if i == 2 else WHITE, anchor="mm")

    # Create wallet button
    draw.rounded_rectangle([(100, 180), (350, 230)], radius=8, fill=ACCENT_BLUE)
    draw.text((225, 205), "Create Wallet", fill=DARK_BG, anchor="mm")

    # Network selector
    draw.rounded_rectangle([(400, 180), (600, 230)], radius=8, fill=(40, 40, 60))
    draw.text((500, 205), "Sepolia Testnet", fill=WHITE, anchor="mm")

    # Wallet info
    draw.rounded_rectangle([(100, 260), (1100, 450)], radius=10, fill=(20, 20, 40))
    draw.text((120, 280), "Wallet Details", fill=ACCENT_GREEN)

    draw.text((120, 320), "Address:", fill=GRAY)
    draw.text((250, 320), "0x1234...5678", fill=WHITE)

    draw.text((120, 360), "ETH Balance:", fill=GRAY)
    draw.text((350, 360), "0.1 ETH", fill=WHITE)

    draw.text((120, 400), "USDT Balance:", fill=GRAY)
    draw.text((350, 400), "$100.00", fill=ACCENT_GREEN)

    # Tip form
    draw.rounded_rectangle([(100, 480), (1100, 650)], radius=10, fill=(20, 20, 40))
    draw.text((120, 500), "Send Tip", fill=ACCENT_GREEN)

    draw.text((120, 540), "Token:", fill=GRAY)
    draw.rounded_rectangle([(250, 530), (400, 570)], radius=5, fill=(40, 40, 60))
    draw.text((325, 550), "USDT", fill=WHITE, anchor="mm")

    draw.text((120, 590), "To:", fill=GRAY)
    draw.rounded_rectangle([(250, 580), (800, 620)], radius=5, fill=(40, 40, 60))
    draw.text((270, 600), "0xRecipient...", fill=GRAY)

    draw.text((850, 590), "Amount:", fill=GRAY)
    draw.rounded_rectangle([(980, 580), (1100, 620)], radius=5, fill=(40, 40, 60))
    draw.text((1040, 600), "10", fill=WHITE, anchor="mm")

    draw.rounded_rectangle([(100, 670), (350, 720)], radius=8, fill=ACCENT_GREEN)
    draw.text((225, 695), "Send Tip", fill=DARK_BG, anchor="mm")

    # Transaction history
    draw.rounded_rectangle([(100, 740), (1100, 790)], radius=10, fill=(20, 20, 40))
    draw.text((120, 755), "Recent Transactions", fill=ACCENT_GREEN)

    img.save(os.path.join(OUTPUT_DIR, "screenshot_wallet.png"))
    print("Created: screenshot_wallet.png")

def create_logo():
    """Create GoalChain logo"""
    img = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Circle background
    draw.ellipse([(50, 50), (462, 462)], fill=DARK_BG)
    draw.ellipse([(60, 60), (452, 452)], outline=ACCENT_BLUE, width=4)

    # Football icon (simplified)
    draw.ellipse([(180, 150), (332, 302)], fill=WHITE)
    draw.ellipse([(200, 170), (312, 282)], fill=DARK_BG)

    # Text
    try:
        font = ImageFont.truetype("arial.ttf", 48)
    except:
        font = ImageFont.load_default()

    draw.text((256, 380), "GoalChain", fill=ACCENT_GREEN, font=font, anchor="mm")

    img.save(os.path.join(OUTPUT_DIR, "logo.png"))
    print("Created: logo.png")

if __name__ == "__main__":
    print("Generating demo images...")
    create_thumbnail()
    create_community_screenshot()
    create_ai_screenshot()
    create_wallet_screenshot()
    create_logo()
    print("Done! All images created in demo/")
