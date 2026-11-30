# -*- coding: utf-8 -*-
import os, math
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'frontend', 'public', 'beacon')
os.makedirs(OUT, exist_ok=True)
W, H = 640, 480
HOR = 300

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def gradient(draw, x0, y0, x1, y1, c0, c1, vertical=True):
    if vertical:
        for y in range(y0, y1):
            t = (y - y0) / max(1, y1 - y0 - 1)
            draw.line([(x0, y), (x1, y)], fill=lerp(c0, c1, t))
    else:
        for x in range(x0, x1):
            t = (x - x0) / max(1, x1 - x0 - 1)
            draw.line([(x, y0), (x, y1)], fill=lerp(c0, c1, t))

SKIES = [((186, 216, 238), (238, 247, 252)), ((176, 205, 232), (236, 244, 250)),
         ((168, 198, 226), (232, 242, 248)), ((190, 214, 232), (241, 246, 249))]
SEAS = [((96, 140, 160), (52, 92, 112)), ((84, 132, 148), (44, 84, 104)),
        ((104, 146, 158), (58, 98, 112)), ((92, 136, 152), (48, 88, 106))]

def tower_seg(dr, y0, y1, color, cx=380, base=46.0, top=25.0):
    def half(y):
        t = (HOR + 12 - y) / float(HOR + 12 - 150)
        return top + (base - top) * max(0.0, min(1.0, t))
    pts = [(cx - half(y0), y0), (cx + half(y0), y0), (cx + half(y1), y1), (cx - half(y1), y1)]
    dr.polygon(pts, fill=color)

def make(idx):
    sky0, sky1 = SKIES[idx % 4]
    sea0, sea1 = SEAS[idx % 4]
    img = Image.new('RGB', (W, H), (240, 245, 250))
    dr = ImageDraw.Draw(img)
    gradient(dr, 0, 0, W, HOR, sky0, sky1)
    # sun glow
    glow = Image.new('L', (W, H), 0)
    gd = ImageDraw.Draw(glow)
    sx, sy = 150 + idx * 40, 90
    for r, a in [(150, 22), (100, 32), (60, 46), (32, 70)]:
        gd.ellipse([sx - r, sy - r, sx + r, sy + r], fill=a)
    glow = glow.filter(ImageFilter.GaussianBlur(18))
    warm = Image.new('RGB', (W, H), (255, 246, 220))
    img = Image.composite(warm, img, glow)
    dr = ImageDraw.Draw(img)
    # clouds
    cl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cl)
    for cx, cy, rw, rh, a in [(120, 70, 90, 26, 90), (200, 96, 70, 20, 70), (500, 60, 110, 24, 80), (560, 92, 60, 16, 60)]:
        cd.ellipse([cx - rw, cy - rh, cx + rw, cy + rh], fill=(255, 255, 255, a))
    cl = cl.filter(ImageFilter.GaussianBlur(9))
    img = Image.alpha_composite(img.convert('RGBA'), cl).convert('RGB')
    dr = ImageDraw.Draw(img)
    # distant bank
    dr.polygon([(0, HOR), (0, HOR - 10), (90, HOR - 22), (210, HOR - 14), (330, HOR - 24), (470, HOR - 12), (600, HOR - 18), (W, HOR - 8), (W, HOR)], fill=(198, 212, 208))
    dr.polygon([(0, HOR), (0, HOR - 4), (W, HOR - 4), (W, HOR)], fill=(176, 194, 192))
    # sea
    gradient(dr, 0, HOR, W, H, sea0, sea1)
    # reflection
    refl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    rd = ImageDraw.Draw(refl)
    for y in range(HOR, H - 20, 3):
        t = (y - HOR) / float(H - HOR)
        halfw = 26 + 46 * t
        col = (232, 228, 216, int(120 * (1 - t)))
        rd.rectangle([380 - halfw, y, 380 + halfw, y + 2], fill=col)
    refl = refl.filter(ImageFilter.GaussianBlur(4))
    img = Image.alpha_composite(img.convert('RGBA'), refl).convert('RGB')
    dr = ImageDraw.Draw(img)
    # water streaks
    for i in range(46):
        y = HOR + 6 + i * 4
        x = (i * 137) % W
        ln = 22 + (i * 13) % 70
        dr.line([(x, y), (x + ln, y)], fill=lerp(sea0, (235, 245, 250), 0.35), width=2)
    # base shadow
    dr.ellipse([380 - 70, HOR - 2, 380 + 70, HOR + 16], fill=(40, 70, 84))
    # tower body bands
    bands = [(150, 168, (216, 74, 60)), (168, 200, (244, 240, 232)), (200, 232, (216, 74, 60)),
             (232, 262, (244, 240, 232)), (262, 292, (216, 74, 60)), (292, HOR + 12, (244, 240, 232))]
    for y0, y1, col in bands:
        tower_seg(dr, y0, y1, col)
    # shading on right side
    shade = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    sd.polygon([(380, 150), (405, 152), (426, HOR + 12), (380, HOR + 12)], fill=(20, 40, 60, 46))
    shade = shade.filter(ImageFilter.GaussianBlur(3))
    img = Image.alpha_composite(img.convert('RGBA'), shade).convert('RGB')
    dr = ImageDraw.Draw(img)
    # gallery
    dr.rectangle([336, 132, 424, 142], fill=(96, 104, 108))
    dr.rectangle([336, 142, 424, 150], fill=(70, 78, 82))
    for x in range(340, 424, 10):
        dr.line([(x, 118), (x, 132)], fill=(120, 128, 130), width=2)
    dr.line([(338, 120), (422, 120)], fill=(120, 128, 130), width=3)
    # lantern room
    dr.rectangle([356, 96, 404, 132], fill=(228, 226, 214))
    dr.rectangle([360, 100, 400, 126], fill=(250, 216, 128))
    for x in (372, 388):
        dr.line([(x, 100), (x, 126)], fill=(120, 116, 100), width=3)
    dr.line([(360, 113), (400, 113)], fill=(120, 116, 100), width=2)
    # dome
    dr.pieslice([350, 74, 410, 114], 180, 360, fill=(150, 52, 46))
    dr.rectangle([376, 58, 384, 78], fill=(90, 44, 40))
    dr.ellipse([372, 50, 388, 62], fill=(210, 190, 120))
    # railing posts
    for x in range(340, 424, 12):
        dr.rectangle([x, 142, x + 4, 148], fill=(110, 118, 120))
    # door and windows
    dr.rectangle([368, 274, 392, 312], fill=(84, 62, 48))
    dr.rectangle([366, 268, 394, 276], fill=(240, 236, 228))
    for wy in (212, 244):
        dr.rectangle([366, wy, 380, wy + 12], fill=(70, 84, 96))
        dr.rectangle([384, wy, 396, wy + 12], fill=(70, 84, 96))
    # birds
    for bx, by in [(96, 150), (118, 138), (520, 168)]:
        dr.arc([bx, by, bx + 14, by + 8], 200, 340, fill=(90, 100, 110), width=2)
        dr.arc([bx + 12, by, bx + 26, by + 8], 200, 340, fill=(90, 100, 110), width=2)
    # vignette
    vg = Image.new('L', (W, H), 0)
    ImageDraw.Draw(vg).ellipse([-90, -120, W + 90, H + 120], fill=255)
    vg = vg.filter(ImageFilter.GaussianBlur(80))
    dark = Image.new('RGB', (W, H), (16, 28, 40))
    img = Image.composite(img, dark, vg.filter(ImageFilter.GaussianBlur(50)))
    img.save(os.path.join(OUT, 'b%d.png' % (idx + 1)), quality=92)
    print('saved b%d.png' % (idx + 1))

for i in range(4):
    make(i)
