"""Tạo bản pixel thử từ asset sẵn có. Chạy thủ công với Python + Pillow."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "public" / "assets" / "pixel"
OUTPUT = ROOT / "generated"
OUTPUT.mkdir(exist_ok=True)


def pixelate(source, destination, block=5, frames=1):
    if (OUTPUT / destination).exists():
        raise FileExistsError(f"Không ghi đè asset hiện có: {destination}")
    image = Image.open(ROOT / source).convert("RGBA")
    width, height = image.size
    if width % frames:
        raise ValueError(f"Không chia được spritesheet {source}")
    frame_width = width // frames
    output = Image.new("RGBA", image.size)
    for index in range(frames):
        frame = image.crop((index * frame_width, 0, (index + 1) * frame_width, height))
        small = frame.resize((max(1, round(frame_width / block)), max(1, round(height / block))), Image.Resampling.NEAREST)
        output.paste(small.resize((frame_width, height), Image.Resampling.NEAREST), (index * frame_width, 0))
    output.save(OUTPUT / destination)


for appearance in ("male", "female"):
    pixelate(f"disciple-{appearance}.png", f"disciple-{appearance}.png")
    pixelate(f"disciple-{appearance}-meditating.png", f"disciple-{appearance}-meditating.png")
    pixelate(f"disciple-{appearance}-walk.png", f"disciple-{appearance}-walk.png", frames=4)

pixelate("Jade lake peach tree grotto.png", "cave-background.png", block=4)
