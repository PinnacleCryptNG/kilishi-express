"""Makes the browser and phone icons from the K in the real logo. Run: python scripts/build-icons.py"""
from PIL import Image, ImageDraw, ImageFilter

GREEN, YELLOW = (20, 75, 50), (255, 194, 16)
logo = Image.open("public/images/studio/logo-clean.png").convert("RGBA")
flat = Image.new("RGBA", logo.size, "white")
flat.alpha_composite(logo)
# Dark green becomes black, everything else white; then keep only the K.
ink = flat.convert("RGB").getchannel("R").point(lambda v: 0 if v < 110 else 255)
ImageDraw.floodfill(ink, (70, 200), 128)
k = ink.point(lambda v: 255 if v == 128 else 0)
k = k.crop(k.getbbox())
# Enlarged, softened and cut again, so the edge is smooth at any size.
k = k.resize((k.width * 8, k.height * 8), Image.LANCZOS).filter(ImageFilter.GaussianBlur(14)).point(lambda v: 255 if v > 127 else 0)


def icon(size, fill, rounded=True):
    big = 2048
    tile = Image.new("RGBA", (big, big), (0, 0, 0, 0) if rounded else YELLOW + (255,))
    if rounded:
        ImageDraw.Draw(tile).rounded_rectangle((0, 0, big - 1, big - 1), radius=int(big * 0.21), fill=YELLOW)
    height = int(big * fill)
    letter = k.resize((round(k.width * height / k.height), height), Image.LANCZOS)
    tile.paste(GREEN, ((big - letter.width) // 2, (big - height) // 2), letter)
    return tile.resize((size, size), Image.LANCZOS)


icon(512, 0.74).save("src/app/icon.png", optimize=True)
icon(180, 0.64, rounded=False).convert("RGB").save("src/app/apple-icon.png", optimize=True)
small = [icon(size, 0.82) for size in (16, 32, 48)]
small[-1].save("public/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)], append_images=small[:-1])
