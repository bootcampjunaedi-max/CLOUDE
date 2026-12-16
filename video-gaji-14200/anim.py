"""2D cartoon explainer, 1080x1920, 30 fps, 60 s. Every frame is a pure function of time t."""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, SS, FPS, DUR = 1080, 1920, 2, 30, 60
NFR = FPS * DUR
ENV = np.load("env.npy")

# ---------------------------------------------------------------- palette
OUT = (22, 22, 26)
BG = (204, 244, 212)
BG_DOT = (188, 236, 198)
NIGHT = (38, 48, 88)
WARM = (255, 228, 192)
SUNNY = (236, 250, 200)
SKIN = (255, 212, 168)
SKIN_D = (240, 180, 140)
HAIR = (255, 136, 28)
HAIR_D = (226, 100, 10)
HOOD = (26, 178, 166)
HOOD_D = (16, 138, 128)
SHORTS = (255, 208, 60)
SHORTS_D = (232, 176, 30)
WHITE = (255, 255, 255)
ORANGE = (255, 122, 0)
RED = (232, 60, 52)
GREEN = (40, 180, 90)
GOLD = (255, 198, 50)
GOLD_D = (230, 160, 20)
BROWN = (150, 92, 50)
PINK = (255, 150, 170)
BLUE = (70, 150, 240)
GRAY = (200, 205, 210)

FB = "C:/Windows/Fonts/seguibl.ttf"  # Segoe UI Black
FS = "C:/Windows/Fonts/segoeuib.ttf"  # Segoe UI Bold
_fc = {}


def font(path, size):
    k = (path, int(size))
    if k not in _fc:
        _fc[k] = ImageFont.truetype(path, max(4, int(size)))
    return _fc[k]


# ---------------------------------------------------------------- easing
def cl(x, a=0.0, b=1.0): return max(a, min(b, x))
def pr(t, a, b): return cl((t - a) / (b - a)) if b != a else float(t >= a)
def eo(x): return 1 - (1 - x) ** 3
def eio(x): return x * x * (3 - 2 * x)
def lerp(a, b, x): return a + (b - a) * x
def lc(c1, c2, x): return tuple(int(round(lerp(a, b, x))) for a, b in zip(c1, c2))


def bo(x):
    c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def pop(t, t0, d=0.35, t1=None, dout=0.2):
    """scale for an element that pops in at t0 and (optionally) out at t1"""
    if t < t0: return 0.0
    s = bo(pr(t, t0, t0 + d))
    if t1 is not None and t > t1 - dout:
        s *= 1 - eio(pr(t, t1 - dout, t1))
    return max(0.0, s)


def amp(t):
    i = int(t * FPS)
    return float(ENV[i]) if 0 <= i < len(ENV) else 0.0


# ---------------------------------------------------------------- drawing helper
class G:
    def __init__(s, img):
        s.img = img
        s.d = ImageDraw.Draw(img)

    def S(s, v): return v * SS
    def P(s, pts): return [(x * SS, y * SS) for x, y in pts]

    def ell(s, cx, cy, rx, ry, fill, ow=6, oc=OUT):
        if rx <= 0.5 or ry <= 0.5: return
        b = [(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS]
        s.d.ellipse(b, fill=fill, outline=oc if ow else None, width=max(1, int(ow * SS)) if ow else 0)

    def poly(s, pts, fill, ow=6, oc=OUT):
        p = s.P(pts)
        if fill is not None: s.d.polygon(p, fill=fill)
        if ow:
            s.d.line(p + [p[0], p[1]], fill=oc, width=max(1, int(ow * SS)), joint="curve")

    def line(s, pts, col, w, cap=True):
        p = s.P(pts)
        s.d.line(p, fill=col, width=max(1, int(w * SS)), joint="curve")
        if cap:
            r = w * SS / 2
            for x, y in (p[0], p[-1]):
                s.d.ellipse([x - r, y - r, x + r, y + r], fill=col)

    def limb(s, pts, col, w, ow=6):
        s.line(pts, OUT, w + 2 * ow)
        s.line(pts, col, w)

    def rrect(s, x0, y0, x1, y1, r, fill, ow=6, oc=OUT):
        if x1 - x0 < 1 or y1 - y0 < 1: return
        s.d.rounded_rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], radius=r * SS, fill=fill,
                              outline=oc if ow else None, width=max(1, int(ow * SS)) if ow else 0)

    def arc(s, cx, cy, rx, ry, a0, a1, col, w):
        if rx <= 0 or ry <= 0: return
        s.d.arc([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], a0, a1, fill=col,
                width=max(1, int(w * SS)))

    def pie(s, cx, cy, rx, ry, a0, a1, fill, ow=5):
        if rx <= 0.5 or ry <= 0.5: return
        s.d.pieslice([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], a0, a1, fill=fill,
                     outline=OUT if ow else None, width=max(1, int(ow * SS)) if ow else 0)

    def text(s, x, y, txt, size, fill=OUT, path=FB, stroke=0, sc=OUT, anchor="mm"):
        if size < 3: return
        s.d.text((x * SS, y * SS), txt, font=font(path, size * SS), fill=fill, anchor=anchor,
                 stroke_width=int(stroke * SS), stroke_fill=sc)

    def tlen(s, txt, size, path=FB):
        return font(path, size * SS).getlength(txt) / SS


# ---------------------------------------------------------------- the boy
def boy(g, x, y, s, P):
    """x,y = ground point between feet. s = scale. P = pose dict."""
    lift = P.get("lift", 0); sx = P.get("sx", 1); sy = P.get("sy", 1)
    lean = math.radians(P.get("lean", 0)); tilt = math.radians(P.get("tilt", 0))
    ow = 6.5 * s

    def T(lx, ly, upper=True):
        if upper and lean:
            dx, dy = lx, ly + 265
            lx = dx * math.cos(lean) - dy * math.sin(lean)
            ly = dx * math.sin(lean) + dy * math.cos(lean) - 265
        return (x + lx * sx * s, y + (ly * sy - lift) * s)

    def TH(lx, ly):  # head space: rotate about neck
        dx, dy = lx, ly + 540
        rx = dx * math.cos(tilt) - dy * math.sin(tilt)
        ry = dx * math.sin(tilt) + dy * math.cos(tilt) - 540
        return T(rx, ry)

    # shadow
    shw = 120 * s * (1 - min(0.5, lift / 500))
    g.ell(x, y + 4 * s, shw, 18 * s, (0, 0, 0, 0) if False else lc(P.get("bgc", BG), (0, 0, 0), 0.18), ow=0)

    # ---- legs
    for side, key in ((-1, "legL"), (1, "legR")):
        spread, fl = P.get(key, (0, 0))
        hip = T(side * 52, -262, upper=False)
        foot = T(side * (62 + spread), -fl - 24, upper=False)
        knee = ((hip[0] + foot[0]) / 2 + side * (8 + 0.45 * fl) * s, (hip[1] + foot[1]) / 2 - 0.1 * fl * s)
        g.limb([hip, knee, foot], SKIN, 40 * s, ow)
        # sock
        g.limb([(foot[0], foot[1] - 22 * s), (foot[0], foot[1] - 6 * s)], WHITE, 40 * s, ow * 0.6)
        # sneaker
        fx, fy = foot[0] + side * 14 * s, foot[1] + 8 * s
        g.ell(fx, fy, 54 * s, 27 * s, WHITE, ow)
        g.line([(fx - 46 * s, fy + 12 * s), (fx + 46 * s, fy + 12 * s)], OUT, 5 * s)
        g.arc(fx + side * 6 * s, fy - 4 * s, 26 * s, 12 * s, 200 if side < 0 else -20, 340 if side < 0 else 160,
              ORANGE, 6 * s)

    # ---- shorts
    sh = [T(-122, -318), T(122, -318), T(136, -196), T(18, -186), T(0, -214), T(-18, -186), T(-136, -196)]
    g.poly(sh, SHORTS, ow)
    g.line([T(-120, -300), T(120, -300)], SHORTS_D, 6 * s, cap=False)

    # ---- arms behind? (drawn after torso)
    # ---- torso
    torso = [T(-112, -520), T(112, -520), T(138, -312), T(-138, -312)]
    g.poly(torso, HOOD, ow)
    band = [T(-138, -336), T(138, -336), T(140, -306), T(-140, -306)]
    g.poly(band, HOOD_D, ow)
    pocket = [T(-68, -420), T(68, -420), T(86, -340), T(-86, -340)]
    g.poly(pocket, HOOD_D, ow * 0.8)
    g.line([T(0, -515), T(0, -336)], (220, 230, 232), 5 * s, cap=False)
    zp = T(0, -480)
    g.rrect(zp[0] - 7 * s, zp[1] - 4 * s, zp[0] + 7 * s, zp[1] + 18 * s, 3 * s, (220, 230, 232), ow * 0.5)

    # ---- neck + hood collar
    nk = T(0, -528)
    g.rrect(nk[0] - 30 * s, nk[1] - 28 * s, nk[0] + 30 * s, nk[1] + 14 * s, 8 * s, SKIN_D, 0)
    hc = T(0, -522)
    g.ell(hc[0], hc[1], 128 * s, 34 * s, HOOD, ow)
    g.ell(hc[0], hc[1] - 6 * s, 62 * s, 16 * s, HOOD_D, 0)
    for sd in (-1, 1):
        a = T(sd * 26, -508); b = T(sd * 30 + 4 * math.sin(P.get("t", 0) * 3), -440)
        g.line([a, b], WHITE, 6 * s)
        g.ell(b[0], b[1], 7 * s, 7 * s, WHITE, ow * 0.5)

    # ---- arms
    def arm(side, a, e, hand):
        shp = (side * 112, -496)
        d1 = (side * math.sin(math.radians(a)), math.cos(math.radians(a)))
        el = (shp[0] + 108 * d1[0], shp[1] + 108 * d1[1])
        d2 = (side * math.sin(math.radians(a + e)), math.cos(math.radians(a + e)))
        hd = (el[0] + 96 * d2[0], el[1] + 96 * d2[1])
        P1, P2, P3 = T(*shp), T(*el), T(*hd)
        g.limb([P1, P2, P3], HOOD, 50 * s, ow)
        cuff_a = T(el[0] + 78 * d2[0], el[1] + 78 * d2[1])
        g.limb([cuff_a, P3], HOOD_D, 46 * s, ow * 0.7)
        hx, hy = T(hd[0] + 22 * d2[0], hd[1] + 22 * d2[1])
        fdx, fdy = d2[0] * sx, d2[1] * sy
        if hand == "peace":
            for sp in (-0.32, 0.12):
                ca, sa = math.cos(sp), math.sin(sp)
                vx, vy = fdx * ca - fdy * sa, fdx * sa + fdy * ca
                tip = (hx + vx * 58 * s, hy + vy * 58 * s)
                g.limb([(hx, hy), tip], SKIN, 15 * s, ow * 0.8)
            g.ell(hx, hy, 25 * s, 25 * s, SKIN, ow)
            g.arc(hx, hy, 14 * s, 10 * s, 0, 180, OUT, 3.5 * s)
        elif hand == "point":
            tip = (hx + fdx * 62 * s, hy + fdy * 62 * s)
            g.limb([(hx, hy), tip], SKIN, 15 * s, ow * 0.8)
            g.ell(hx, hy, 25 * s, 25 * s, SKIN, ow)
        elif hand == "mug":
            g.rrect(hx - 4 * s, hy - 52 * s, hx + 58 * s, hy + 26 * s, 10 * s, RED, ow)
            g.arc(hx + 62 * s, hy - 14 * s, 18 * s, 20 * s, -90, 90, OUT, 7 * s)
            g.ell(hx + 27 * s, hy - 52 * s, 30 * s, 7 * s, BROWN, ow * 0.6)
            for k in range(2):  # steam
                ph = P.get("t", 0) * 3 + k
                g.arc(hx + (18 + 18 * k) * s, hy - (78 + 6 * math.sin(ph)) * s, 8 * s, 16 * s, 100, 260,
                      (255, 255, 255), 4 * s)
            g.ell(hx, hy, 25 * s, 25 * s, SKIN, ow)
        else:  # open
            g.ell(hx, hy, 27 * s, 27 * s, SKIN, ow)
            tx, ty = hx - side * 0 + fdy * side * 0, hy
            g.ell(hx + side * 22 * s * (1 if fdy >= 0 else -1) * 0 + (-fdy) * 20 * s * side * 0 + side * 20 * s,
                  hy - 8 * s, 11 * s, 9 * s, SKIN, ow * 0.7)
            g.ell(hx, hy, 26 * s, 26 * s, SKIN, 0)

    aL = P.get("armL", (18, 20, "open")); aR = P.get("armR", (18, 20, "open"))
    arm(-1, *aL)
    arm(1, *aR)

    # ---- head
    hc = (0, -660)
    for sd in (-1, 1):
        ex, ey = TH(sd * 134, -650)
        g.ell(ex, ey, 24 * s, 28 * s, SKIN, ow)
        g.ell(ex, ey, 10 * s, 13 * s, SKIN_D, 0)
    cx, cy = TH(*hc)
    g.ell(cx, cy, 140 * s, 130 * s, SKIN, ow)
    # hair
    rel = [(-140, 8), (-168, -50), (-140, -66), (-176, -122), (-112, -120), (-130, -194), (-62, -150),
           (-44, -228), (0, -160), (44, -234), (62, -150), (128, -200), (110, -122), (176, -132),
           (140, -66), (166, -48), (140, 8),
           (124, -36), (100, -76), (72, -40), (42, -86), (12, -44), (-20, -90), (-52, -44), (-82, -84),
           (-108, -40), (-126, -62)]
    hp = [TH(hc[0] + a, hc[1] + b) for a, b in rel]
    g.poly(hp, HAIR, ow)
    for a, b, c, d in ((-40, -186, -20, -140), (40, -190, 22, -140), (-110, -150, -86, -112), (112, -160, 92, -116)):
        g.line([TH(hc[0] + a, hc[1] + b), TH(hc[0] + c, hc[1] + d)], HAIR_D, 6 * s)

    eyes = P.get("eyes", "open"); mouth = P.get("mouth", "smile"); mo = P.get("mo", 0)
    gx, gy = P.get("gaze", (0, 0))
    for sd in (-1, 1):
        ex, ey = TH(sd * 50, hc[1] + 22)
        if eyes == "blink":
            g.arc(ex, ey - 2 * s, 22 * s, 10 * s, 20, 160, OUT, 6 * s)
        elif eyes == "happy":
            g.arc(ex, ey + 10 * s, 22 * s, 18 * s, 200, 340, OUT, 7 * s)
        elif eyes == "closed":
            g.arc(ex, ey - 6 * s, 22 * s, 14 * s, 20, 160, OUT, 7 * s)
        elif eyes == "wide":
            g.ell(ex, ey, 31 * s, 38 * s, WHITE, ow * 0.8)
            g.ell(ex + gx * 6 * s, ey + gy * 6 * s, 8 * s, 8 * s, OUT, 0)
        else:
            g.ell(ex, ey, 24 * s, 30 * s, WHITE, ow * 0.8)
            px, py = ex + gx * 7 * s, ey + 4 * s + gy * 7 * s
            g.ell(px, py, 13 * s, 15 * s, OUT, 0)
            g.ell(px + 4 * s, py - 5 * s, 4.5 * s, 4.5 * s, WHITE, 0)
        # brows
        bw = P.get("brow", 0)  # >0 worried (inner up), <0 angry
        b0 = TH(sd * 26, hc[1] - 28 - bw * 10)
        b1 = TH(sd * 70, hc[1] - 28 + bw * 6 - (10 if eyes == "wide" else 0))
        g.line([b0, b1], OUT, 9 * s)
    # cheeks
    for sd in (-1, 1):
        ckx, cky = TH(sd * 88, hc[1] + 64)
        g.ell(ckx, cky, 20 * s, 11 * s, (255, 160, 150), 0)
    mx, my = TH(0, hc[1] + 78)
    if mouth == "O":
        g.ell(mx, my + 4 * s, 18 * s, 24 * s, (120, 24, 36), ow * 0.8)
    elif mouth == "talk" and mo > 0.08:
        hh = (10 + 40 * mo) * s
        g.pie(mx, my - 6 * s, 40 * s, hh, 0, 180, (120, 24, 36), ow * 0.7)
        g.pie(mx, my - 6 * s + hh * 0.55, 20 * s, hh * 0.45, 180, 360, (255, 120, 130), 0)
        g.line([(mx - 40 * s, my - 6 * s), (mx + 40 * s, my - 6 * s)], OUT, ow * 0.7, cap=False)
    elif mouth == "grin":
        g.pie(mx, my - 8 * s, 46 * s, 40 * s, 0, 180, (120, 24, 36), ow * 0.7)
        g.pie(mx, my - 8 * s, 40 * s, 12 * s, 0, 180, WHITE, 0)
        g.line([(mx - 46 * s, my - 8 * s), (mx + 46 * s, my - 8 * s)], OUT, ow * 0.7, cap=False)
    elif mouth == "flat":
        g.arc(mx, my + 14 * s, 26 * s, 12 * s, 220, 320, OUT, 6 * s)
    else:
        g.arc(mx, my - 14 * s, 36 * s, 22 * s, 20, 160, OUT, 7 * s)
    if P.get("sweat"):
        wx, wy = TH(150, hc[1] - 70)
        k = P["sweat"]
        g.poly([(wx, wy - 26 * s * k), (wx + 14 * s * k, wy), (wx, wy + 14 * s * k), (wx - 14 * s * k, wy)],
               (130, 200, 255), 4 * s)


# ---------------------------------------------------------------- poses
def blink(t, off=0.0):
    return ((t + off) % 3.4) < 0.11


def pose_jump(t, period=0.95, h=150, peace="R"):
    p = (t % period) / period
    P = {"t": t, "eyes": "happy", "mouth": "grin"}
    if p < 0.16:  # anticipation squash
        k = math.sin(math.pi * p / 0.16)
        P.update(sx=1 + 0.12 * k, sy=1 - 0.14 * k, lift=0, legL=(10, 0), legR=(10, 0))
        up = 0
    else:
        q = (p - 0.16) / 0.84
        up = math.sin(math.pi * q)
        st = 0.08 * math.cos(math.pi * q)
        P.update(lift=h * up, sx=1 - st * 0.6, sy=1 + st, legL=(18 * up, 60 * up), legR=(18 * up, 60 * up))
    wave = math.sin(t * 9)
    peace_arm = (160 + 10 * wave, 8, "peace")
    other = (55 + 40 * up, 35 + 25 * up, "open")
    if peace == "R":
        P.update(armR=peace_arm, armL=other)
    else:
        P.update(armL=peace_arm, armR=other)
    P["tilt"] = 5 * wave
    P["_air"] = up
    return P


def pose_talk(t, a, base=None):
    b = abs(math.sin(2 * math.pi * 1.55 * t))
    P = {"t": t, "lift": 10 * b, "sx": 1 + 0.025 * (1 - b), "sy": 1 - 0.025 * (1 - b),
         "armL": (30 + 22 * math.sin(2.1 * t) + 35 * a, 55 + 25 * math.sin(1.7 * t + 0.4), "open"),
         "armR": (34 + 22 * math.sin(1.9 * t + 1.2) + 28 * a, 62 + 25 * math.sin(2.4 * t + 0.6), "open"),
         "tilt": 4 * math.sin(1.3 * t), "mouth": "talk", "mo": a,
         "eyes": "blink" if blink(t) else "open", "legL": (0, 0), "legR": (0, 0)}
    if base: P.update(base)
    return P


def pose_walk(t, direction=1):
    ph = 2 * math.pi * t / 0.52
    P = {"t": t, "lift": 16 * abs(math.sin(ph)), "lean": 7 * direction,
         "legL": (4, 62 * max(0, math.sin(ph))), "legR": (4, 62 * max(0, -math.sin(ph))),
         "armL": (28 + 34 * math.sin(ph), 30, "open"), "armR": (28 - 34 * math.sin(ph), 30, "open"),
         "eyes": "open", "mouth": "grin", "tilt": 3 * math.sin(ph), "gaze": (direction * 0.6, 0)}
    return P


def walk_lines(g, x, y, s, direction, t):
    for i in range(4):
        ln = (70 + 40 * ((i * 37) % 3)) * s
        yy = y - (180 + i * 130) * s
        xx = x - direction * (170 + 20 * math.sin(t * 20 + i)) * s
        g.line([(xx, yy), (xx - direction * ln, yy)], OUT, 6 * s)


def jump_lines(g, x, y, s, air):
    if air < 0.25: return
    for i in (-1, 0, 1):
        g.line([(x + i * 50 * s, y - 20 * s), (x + i * 62 * s, y + 30 * s)], OUT, 6 * s)


# ---------------------------------------------------------------- props
def coin(g, cx, cy, r, spin=1.0, ow=5):
    rx = max(2, r * abs(spin))
    g.ell(cx, cy + r * 0.12, rx, r, GOLD_D, ow)
    g.ell(cx, cy, rx, r, GOLD, ow)
    g.ell(cx, cy, rx * 0.72, r * 0.72, (255, 220, 100), 0)
    if r > 16 and abs(spin) > 0.6:
        g.text(cx, cy + 1, "Rp", r * 0.62, GOLD_D, FB)


def wallet(g, cx, cy, k, openness=0.0):
    g.rrect(cx - 120 * k, cy - 80 * k, cx + 120 * k, cy + 80 * k, 22 * k, BROWN, 6)
    g.rrect(cx - 120 * k, cy - 80 * k - openness * 40 * k, cx + 120 * k, cy - 10 * k - openness * 40 * k,
            22 * k, (176, 112, 64), 6)
    g.rrect(cx + 50 * k, cy - 32 * k - openness * 40 * k, cx + 120 * k, cy + 10 * k - openness * 40 * k,
            12 * k, (120, 70, 36), 5)
    g.ell(cx + 82 * k, cy - 11 * k - openness * 40 * k, 9 * k, 9 * k, GOLD, 4)


def coin_flight(g, t, t0, src, dst, n=5, seed=0, dur=0.65, r=22):
    for i in range(n):
        st = t0 + i * 0.07
        p = pr(t, st, st + dur)
        if p <= 0 or p >= 1: continue
        e = eio(p)
        jx = ((seed * 31 + i * 17) % 50 - 25)
        x = lerp(src[0], dst[0] + jx, e)
        y = lerp(src[1], dst[1], e) - 220 * math.sin(math.pi * p)
        coin(g, x, y, r, math.cos((t - st) * 14 + i))


def card(g, cx, cy, w, h, k, fill=WHITE):
    if k <= 0.01: return False
    w2, h2 = w / 2 * k, h / 2 * k
    g.rrect(cx - w2 + 10, cy - h2 + 10, cx + w2 + 10, cy + h2 + 10, 28 * k, OUT, 0)
    g.rrect(cx - w2, cy - h2, cx + w2, cy + h2, 28 * k, fill, 6)
    return True


def icon_coffee(g, cx, cy, k):
    top, bot = cy - 80 * k, cy + 80 * k
    g.poly([(cx - 58 * k, top), (cx + 58 * k, top), (cx + 42 * k, bot), (cx - 42 * k, bot)], (235, 245, 250), 6)
    g.poly([(cx - 52 * k, cy - 34 * k), (cx + 52 * k, cy - 34 * k), (cx + 42 * k, bot - 4 * k),
            (cx - 42 * k, bot - 4 * k)], (170, 110, 70), 0)
    g.poly([(cx - 54 * k, cy - 50 * k), (cx + 54 * k, cy - 50 * k), (cx + 52 * k, cy - 34 * k),
            (cx - 52 * k, cy - 34 * k)], (245, 225, 200), 0)
    g.poly([(cx - 58 * k, top), (cx + 58 * k, top), (cx + 42 * k, bot), (cx - 42 * k, bot)], None, 6)
    g.pie(cx, top + 2 * k, 64 * k, 34 * k, 180, 360, (235, 245, 250), 6)
    g.limb([(cx + 14 * k, top - 20 * k), (cx + 34 * k, top - 82 * k)], GREEN, 12 * k, 4)


def icon_parcel(g, cx, cy, k):
    g.poly([(cx - 70 * k, cy - 40 * k), (cx + 70 * k, cy - 40 * k), (cx + 70 * k, cy + 70 * k),
            (cx - 70 * k, cy + 70 * k)], (214, 160, 100), 6)
    g.poly([(cx - 70 * k, cy - 40 * k), (cx - 40 * k, cy - 80 * k), (cx + 100 * k, cy - 80 * k),
            (cx + 70 * k, cy - 40 * k)], (236, 186, 126), 6)
    g.poly([(cx + 70 * k, cy - 40 * k), (cx + 100 * k, cy - 80 * k), (cx + 100 * k, cy + 30 * k),
            (cx + 70 * k, cy + 70 * k)], (190, 136, 80), 6)
    g.line([(cx - 10 * k, cy - 40 * k), (cx + 20 * k, cy - 80 * k)], (250, 230, 180), 12 * k, cap=False)
    g.line([(cx - 10 * k, cy - 40 * k), (cx - 10 * k, cy + 70 * k)], (250, 230, 180), 12 * k, cap=False)
    for i in range(3):
        g.line([(cx - 150 * k, cy - 20 * k + i * 30 * k), (cx - 95 * k, cy - 20 * k + i * 30 * k)], OUT, 6 * k)


def icon_chips(g, cx, cy, k):
    pts = []
    for i in range(7):
        pts.append((cx - 66 * k + i * 22 * k, cy - 90 * k - (12 * k if i % 2 else 0)))
    pts += [(cx + 58 * k, cy), (cx + 66 * k, cy + 90 * k)]
    for i in range(7):
        pts.append((cx + 66 * k - i * 22 * k, cy + 90 * k + (12 * k if i % 2 else 0)))
    pts += [(cx - 58 * k, cy)]
    g.poly(pts, RED, 6)
    g.ell(cx, cy, 42 * k, 42 * k, GOLD, 5)
    g.text(cx, cy, "!", 50 * k, RED)


def icon_sale_phone(g, cx, cy, k, t):
    g.rrect(cx - 62 * k, cy - 100 * k, cx + 62 * k, cy + 100 * k, 18 * k, OUT, 0)
    g.rrect(cx - 52 * k, cy - 86 * k, cx + 52 * k, cy + 86 * k, 8 * k, (40, 44, 70), 0)
    g.rrect(cx - 46 * k, cy - 50 * k, cx + 46 * k, cy - 12 * k, 6 * k, RED, 0)
    g.text(cx, cy - 31 * k, "SALE", 26 * k, WHITE)
    g.text(cx, cy + 22 * k, "00:00", 26 * k, GOLD)
    g.rrect(cx - 40 * k, cy + 48 * k, cx + 40 * k, cy + 72 * k, 10 * k, ORANGE if (t * 4) % 1 < 0.5 else GOLD, 0)
    g.ell(cx + 74 * k, cy - 92 * k, 26 * k, 26 * k, (250, 230, 120), 5)  # moon
    g.ell(cx + 86 * k, cy - 100 * k, 20 * k, 20 * k, (255, 255, 255), 0)


def icon_bag(g, cx, cy, k, label="?"):
    g.arc(cx, cy - 60 * k, 50 * k, 60 * k, 180, 360, OUT, 10 * k)
    g.poly([(cx - 100 * k, cy - 60 * k), (cx + 100 * k, cy - 60 * k), (cx + 120 * k, cy + 120 * k),
            (cx - 120 * k, cy + 120 * k)], (255, 160, 70), 7)
    g.text(cx, cy + 30 * k, label, 120 * k, WHITE, FB, stroke=5 * k)


def icon_diamond(g, cx, cy, k):
    g.poly([(cx - 90 * k, cy - 40 * k), (cx - 50 * k, cy - 90 * k), (cx + 50 * k, cy - 90 * k),
            (cx + 90 * k, cy - 40 * k), (cx, cy + 100 * k)], (120, 210, 255), 7)
    g.line([(cx - 90 * k, cy - 40 * k), (cx + 90 * k, cy - 40 * k)], OUT, 5 * k)
    g.line([(cx - 30 * k, cy - 40 * k), (cx, cy + 100 * k), (cx + 30 * k, cy - 40 * k)], OUT, 5 * k)
    g.poly([(cx - 40 * k, cy - 80 * k), (cx - 20 * k, cy - 80 * k), (cx - 50 * k, cy - 48 * k)], WHITE, 0)


def xmark(g, cx, cy, k):
    g.limb([(cx - 80 * k, cy - 80 * k), (cx + 80 * k, cy + 80 * k)], RED, 30 * k, 6)
    g.limb([(cx + 80 * k, cy - 80 * k), (cx - 80 * k, cy + 80 * k)], RED, 30 * k, 6)


def check(g, cx, cy, k, col=GREEN):
    g.ell(cx, cy, 44 * k, 44 * k, col, 6)
    g.line([(cx - 22 * k, cy), (cx - 6 * k, cy + 18 * k), (cx + 24 * k, cy - 16 * k)], WHITE, 10 * k)


def receipt(g, x, y, w, h, seed=0):
    zz = []
    n = 8
    for i in range(n + 1):
        zz.append((x + w - i * w / n, y + h + (10 if i % 2 else 0)))
    pts = [(x, y), (x + w, y)] + zz
    g.poly(pts, WHITE, 5)
    for i in range(3):
        g.line([(x + 18, y + 22 + i * 22), (x + w - 18 - ((seed + i) % 3) * 22, y + 22 + i * 22)], GRAY, 7)


def jar(g, cx, cy, k, fill, label, col, limit=None):
    w, h = 120 * k, 160 * k
    g.rrect(cx - w, cy - h, cx + w, cy + h, 40 * k, (235, 250, 255), 6)
    fh = 2 * (h - 14 * k) * fill
    if fh > 6:
        g.rrect(cx - w + 12 * k, cy + h - 12 * k - fh, cx + w - 12 * k, cy + h - 12 * k, 28 * k, col, 0)
        for i in range(int(fill * 6)):
            coin(g, cx - 50 * k + (i % 3) * 50 * k, cy + h - 40 * k - (i // 3) * 40 * k, 18 * k, 1, 3)
    g.rrect(cx - w, cy - h, cx + w, cy + h, 40 * k, None, 6)
    g.rrect(cx - w * 0.8, cy - h - 34 * k, cx + w * 0.8, cy - h + 6 * k, 10 * k, col, 6)
    if limit is not None:
        ly = cy + h - 12 * k - 2 * (h - 14 * k) * limit
        for i in range(6):
            x0 = cx - w + 6 * k + i * (2 * w / 6)
            g.line([(x0, ly), (x0 + w / 6, ly)], RED, 7 * k, cap=False)
        g.rrect(cx + w - 10 * k, ly - 22 * k, cx + w + 92 * k, ly + 22 * k, 10 * k, RED, 4)
        g.text(cx + w + 41 * k, ly, "LIMIT", 22 * k, WHITE)
    lines = label.split("\n")
    for i, ln in enumerate(lines):
        g.text(cx, cy + h + 48 * k + i * 40 * k, ln, 34 * k, OUT, FB)


def calendar(g, cx, cy, k):
    g.rrect(cx - 110 * k, cy - 100 * k, cx + 110 * k, cy + 110 * k, 20 * k, WHITE, 6)
    g.rrect(cx - 110 * k, cy - 100 * k, cx + 110 * k, cy - 40 * k, 20 * k, RED, 6)
    g.text(cx, cy - 70 * k, "AKHIR PEKAN", 24 * k, WHITE)
    for r in range(3):
        for c in range(5):
            col = GREEN if (r == 2 and c >= 3) else GRAY
            g.rrect(cx - 92 * k + c * 38 * k, cy - 26 * k + r * 42 * k, cx - 64 * k + c * 38 * k,
                    cy + 2 * k + r * 42 * k, 5 * k, col, 0)


def piggy(g, cx, cy, k):
    g.ell(cx - 70 * k, cy + 70 * k, 22 * k, 30 * k, PINK, 5)
    g.ell(cx + 60 * k, cy + 70 * k, 22 * k, 30 * k, PINK, 5)
    g.poly([(cx - 30 * k, cy - 90 * k), (cx - 60 * k, cy - 130 * k), (cx - 70 * k, cy - 70 * k)], PINK, 5)
    g.ell(cx, cy, 140 * k, 100 * k, PINK, 6)
    g.ell(cx + 130 * k, cy + 6 * k, 30 * k, 36 * k, (255, 120, 150), 5)
    g.ell(cx + 124 * k, cy, 5 * k, 7 * k, OUT, 0)
    g.ell(cx + 138 * k, cy + 10 * k, 5 * k, 7 * k, OUT, 0)
    g.ell(cx + 60 * k, cy - 30 * k, 8 * k, 10 * k, OUT, 0)
    g.rrect(cx - 40 * k, cy - 102 * k, cx + 30 * k, cy - 88 * k, 6 * k, OUT, 0)


def moneybag(g, cx, cy, k, t):
    g.ell(cx, cy + 30 * k, 110 * k, 100 * k, (120, 190, 90), 6)
    g.poly([(cx - 40 * k, cy - 60 * k), (cx + 40 * k, cy - 60 * k), (cx + 70 * k, cy - 120 * k),
            (cx - 70 * k, cy - 120 * k)], (120, 190, 90), 6)
    g.line([(cx - 44 * k, cy - 64 * k), (cx + 44 * k, cy - 64 * k)], BROWN, 12 * k)
    g.text(cx, cy + 34 * k, "Rp", 70 * k, WHITE, FB, stroke=4 * k)
    for i in range(3):  # leaking drops
        p = ((t * 1.3 + i / 3) % 1)
        dy = cy + 120 * k + p * 140 * k
        dx = cx + 50 * k + i * 6 * k
        g.ell(dx, dy, 12 * k, 16 * k, GOLD, 4)
    g.poly([(cx + 40 * k, cy + 110 * k), (cx + 70 * k, cy + 100 * k), (cx + 60 * k, cy + 126 * k)], OUT, 0)


def magnifier(g, cx, cy, k):
    g.limb([(cx + 50 * k, cy + 50 * k), (cx + 110 * k, cy + 110 * k)], BROWN, 26 * k, 6)
    g.ell(cx, cy, 70 * k, 70 * k, (220, 245, 255), 8)
    coin(g, cx, cy, 34 * k, 1, 4)


def phone_big(g, cx, cy, k, t, shake=0.0):
    cx += shake * math.sin(t * 90) * 10
    g.rrect(cx - 175 * k + 12, cy - 290 * k + 12, cx + 175 * k + 12, cy + 290 * k + 12, 44 * k, OUT, 0)
    g.rrect(cx - 175 * k, cy - 290 * k, cx + 175 * k, cy + 290 * k, 44 * k, (34, 34, 44), 6)
    g.rrect(cx - 154 * k, cy - 262 * k, cx + 154 * k, cy + 262 * k, 26 * k, (70, 90, 150), 0)
    g.rrect(cx - 50 * k, cy - 278 * k, cx + 50 * k, cy - 262 * k, 8 * k, (34, 34, 44), 0)
    g.text(cx, cy - 200 * k, "23:47", 58 * k, WHITE, FB)
    # notification
    nk = pop(t, 3.15, 0.4)
    if nk > 0:
        g.rrect(cx - 140 * k * nk, cy - 110 * k, cx + 140 * k * nk, cy + 90 * k, 22 * k, WHITE, 5)
        if nk > 0.6:
            g.ell(cx - 100 * k, cy - 66 * k, 22 * k, 22 * k, RED, 0)
            g.text(cx - 100 * k, cy - 66 * k, "!", 30 * k, WHITE)
            g.text(cx - 66 * k, cy - 66 * k, "Sisa Saldo", 30 * k, OUT, FS, anchor="lm")
            g.text(cx, cy + 22 * k, "Rp 14.200", 52 * k, RED, FB)


def chip(g, cx, cy, txt, k, fill=ORANGE, col=WHITE, size=40):
    if k <= 0.02: return
    w = g.tlen(txt, size) / 2 + 30
    g.rrect(cx - w * k + 8, cy - 40 * k + 8, cx + w * k + 8, cy + 40 * k + 8, 40 * k, OUT, 0)
    g.rrect(cx - w * k, cy - 40 * k, cx + w * k, cy + 40 * k, 40 * k, fill, 6)
    g.text(cx, cy, txt, size * k, col, FB)


def bigtext(g, cx, cy, txt, size, k, fill=ORANGE, stroke=9):
    if k <= 0.02: return
    g.text(cx + 8, cy + 10, txt, size * k, OUT, FB, stroke=stroke * k)
    g.text(cx, cy, txt, size * k, fill, FB, stroke=stroke * k)


# ---------------------------------------------------------------- captions
def caption(g, t, items, y=1052):
    for t0, t1, txt in items:
        if not (t0 <= t < t1): continue
        k = pop(t, t0, 0.28, t1, 0.15)
        if k <= 0.02: return
        size = 50
        words = [(w.lstrip("*"), w.startswith("*")) for w in txt.split()]
        maxw = 900
        lines, cur, cw = [], [], 0
        sp = g.tlen(" ", size)
        for w, hl in words:
            wl = g.tlen(w, size)
            if cur and cw + sp + wl > maxw:
                lines.append((cur, cw)); cur, cw = [], 0
            cw = cw + (sp if cur else 0) + wl
            cur.append((w, hl, wl))
        if cur: lines.append((cur, cw))
        lh = 64
        bh = len(lines) * lh + 44
        bw = max(l[1] for l in lines) + 70
        cx = W / 2
        x0, x1 = cx - bw / 2 * k, cx + bw / 2 * k
        y0, y1 = y - bh / 2 * k, y + bh / 2 * k
        g.rrect(x0 + 8, y0 + 9, x1 + 8, y1 + 9, 30 * k, OUT, 0)
        g.rrect(x0, y0, x1, y1, 30 * k, WHITE, 6)
        if k < 0.85: return
        sz = size * k
        for li, (ws, lw) in enumerate(lines):
            yy = y - (len(lines) - 1) * lh * k / 2 + li * lh * k
            xx = cx - lw * k / 2
            for w, hl, wl in ws:
                g.text(xx, yy, w, sz, ORANGE if hl else OUT, FB, anchor="lm")
                xx += (wl + sp) * k
        return


CAPS = [
    (0.4, 1.32, "Pernah nggak sih..."),
    (1.45, 3.3, "tanggal masih jauh dari *gajian,"),
    (3.4, 6.3, "tapi saldo kamu tiba-tiba sisa *belasan *ribu"),
    (6.35, 8.85, "padahal ngerasa nggak pernah beli *barang *mewah?"),
    (9.0, 11.45, "Masalahnya jarang ada di satu *belanjaan *besar."),
    (11.8, 14.6, "Yang bikin bokek *pelan-pelan..."),
    (14.7, 15.95, "justru *pengeluaran *mikro:"),
    (16.0, 17.25, "*kopi *harian,"),
    (17.25, 18.45, "*ongkir *dadakan,"),
    (18.45, 19.6, "*jajan *iseng,"),
    (19.6, 21.5, "sampai *checkout tengah malam cuma karena \"mumpung diskon\""),
    (21.8, 24.15, "*Lima *belas *ribu sehari"),
    (24.4, 26.15, "kelihatannya *sepele."),
    (26.26, 28.85, "Tapi dikali *tiga *puluh *hari,"),
    (29.0, 31.05, "itu sudah *Rp *450.000..."),
    (31.05, 33.0, "belum dihitung *biaya *admin dan *langganan yang lupa kamu matikan."),
    (33.3, 35.7, "Kuncinya bukan berhenti *menikmati *hidup,"),
    (35.84, 38.2, "tapi *pasang *batas jelas sejak awal."),
    (38.4, 39.85, "Pisahkan *pos *kebutuhan,"),
    (39.85, 41.55, "kasih *kuota *jajan *mingguan,"),
    (41.69, 44.7, "dan cek *arus *kas *5 *menit tiap akhir pekan."),
    (45.1, 50.8, "Uang kecil yang *terpantau jauh lebih aman daripada uang besar yang *bocor tanpa arah."),
    (51.0, 53.25, "Coba *cek *pengeluaran *kecilmu hari ini..."),
    (53.46, 57.4, "dan tulis di komentar: pos mana yang paling sering bikin *bocor?"),
]

BOY_S = 0.72
GROUND = 1792


# ---------------------------------------------------------------- backgrounds
def bg_fill(g, col, dots=True, t=0):
    g.d.rectangle([0, 0, W * SS, H * SS], fill=col)
    if dots:
        dc = lc(col, (255, 255, 255), 0.28)
        for r in range(11):
            for c in range(7):
                x = c * 170 + (85 if r % 2 else 0) + 30
                y = r * 190 + 40 + 10 * math.sin(t * 1.2 + c + r)
                g.ell(x, y, 16, 16, dc, 0)


def sun_rays(g, cx, cy, t, col, n=14, R=1600):
    for i in range(n):
        a0 = t * 0.15 + i * 2 * math.pi / n
        a1 = a0 + math.pi / n * 0.8
        g.poly([(cx, cy), (cx + R * math.cos(a0), cy + R * math.sin(a0)), (cx + R * math.cos(a1), cy + R * math.sin(a1))],
               col, 0)


# ---------------------------------------------------------------- scenes
def scene1(g, t):
    nf = eio(pr(t, 3.05, 3.5))
    bgc = lc(BG, NIGHT, nf)
    bg_fill(g, bgc, True, t)
    if nf > 0:
        # window with moon + stars
        k = nf
        g.rrect(70, 1180, 330, 1500, 14, lc(bgc, (20, 26, 60), 0.8), 7 * k)
        g.ell(250, 1260, 38 * k, 38 * k, (250, 236, 150), 0)
        g.ell(268, 1248, 32 * k, 32 * k, lc(bgc, (20, 26, 60), 0.8), 0)
        for sx_, sy_ in ((120, 1240), (170, 1400), (290, 1440), (140, 1330)):
            tw = 0.6 + 0.4 * math.sin(t * 5 + sx_)
            g.ell(sx_, sy_, 5 * k * tw, 5 * k * tw, (255, 255, 220), 0)
        g.line([(200, 1180), (200, 1500)], OUT, 7 * k, cap=False)
        g.line([(70, 1340), (330, 1340)], OUT, 7 * k, cap=False)

    # title
    tk = pop(t, 0.12, 0.45, 3.35, 0.3)
    if tk > 0:
        bigtext(g, W / 2, 330, "KENAPA GAJI", 104, tk, WHITE)
        bigtext(g, W / 2, 470, "TINGGAL Rp 14.200?", 92, pop(t, 0.35, 0.45, 3.35, 0.3), ORANGE)
        sk = pop(t, 0.7, 0.4, 3.35, 0.3)
        chip(g, W / 2, 620, "padahal nggak pernah beli barang mahal", sk, HOOD, WHITE, 36)

    # character
    x = W / 2
    if t < 3.1:
        P = pose_jump(t, 0.95, 120)
        P["bgc"] = bgc
        jump_lines(g, x, GROUND, BOY_S, P["_air"])
    else:
        a = amp(t)
        sh = 6 * math.sin(t * 40) * (1 - pr(t, 3.1, 3.8))
        if t < 6.2:
            P = {"t": t, "eyes": "wide", "mouth": "O", "sweat": 1 + 0.2 * math.sin(t * 6), "brow": 1,
                 "armL": (60, 80, "open"), "armR": (60, 80, "open"), "gaze": (0, -1), "lift": 0,
                 "sx": 1 + 0.06 * (1 - pr(t, 3.1, 3.4)), "sy": 1 - 0.08 * (1 - pr(t, 3.1, 3.4)),
                 "tilt": sh}
            if a > 0.15: P.update(mouth="talk", mo=a)
        else:
            sw = math.sin((t - 6.2) * 7)
            P = {"t": t, "eyes": "open", "mouth": "talk", "mo": a, "brow": 1, "sweat": 1,
                 "armL": (88, 60, "open"), "armR": (88, 60, "open"), "tilt": 8 * sw,
                 "lift": 6 * abs(sw)}
        P["bgc"] = bgc
    boy(g, x, GROUND, BOY_S, P)

    # dim character a bit in the night and draw phone glow on top
    if nf > 0:
        k = pop(t, 3.1, 0.45)
        pk = 1 - 0.18 * eio(pr(t, 6.1, 6.6))
        px = lerp(W / 2, 330, eio(pr(t, 6.1, 6.6)))
        glow = lc(bgc, (120, 150, 255), 0.35)
        g.ell(px, 560, 300 * k * pk, 380 * k * pk, glow, 0)
        if k > 0.02:
            phone_big(g, px, 560, k * pk * 0.92, t, shake=1 - pr(t, 3.2, 4.0))
        dk = pop(t, 6.3, 0.4)
        if dk > 0:
            g.ell(800, 540, 170 * dk, 170 * dk, lc(bgc, WHITE, 0.15), 0)
            icon_diamond(g, 800, 540, 1.1 * dk)
            xk = pop(t, 7.0, 0.3)
            if xk > 0: xmark(g, 800, 540, 1.0 * xk)
            chip(g, 800, 790, "barang mewah", dk, WHITE, OUT, 36)
    caption(g, t, CAPS)


def scene2(g, t):
    bgc = BG
    bg_fill(g, bgc, True, t)
    # walk in
    if t < 10.4:
        p = eio(pr(t, 8.9, 10.4))
        x = lerp(-180, 300, p)
        P = pose_walk(t, 1)
        walk_lines(g, x, GROUND, BOY_S, 1, t)
        if amp(t) > 0.1: P.update(mouth="talk", mo=amp(t))
    else:
        x = 300
        a = amp(t)
        P = pose_talk(t, a)
        if 14.7 <= t < 16.0:
            P["armR"] = (125, 10, "point"); P["gaze"] = (0.5, -1)
        if t >= 16.0:
            P["armR"] = (90 + 20 * math.sin(t * 2), 40, "open"); P["gaze"] = (0.7, -0.6)
    P["bgc"] = bgc
    boy(g, x, GROUND, BOY_S, P)

    # wallet bottom right
    wk = pop(t, 11.6, 0.4)
    wx, wy = 790, 1520
    if wk > 0:
        openness = 0.3 + 0.2 * math.sin(t * 3) if t > 16 else 0.15
        wallet(g, wx, wy + 6 * math.sin(t * 2.2), 0.95 * wk, openness)
        if 11.8 <= t < 15.9:  # slow drip of coins
            for i in range(4):
                p = ((t - 11.8) * 0.55 + i / 4) % 1
                coin(g, wx - 80 + i * 40, wy + 90 + p * 200, 18, math.cos(t * 8 + i))

    # 9.0-11.5 one big shopping bag (not the culprit)
    bk = pop(t, 9.1, 0.4, 11.6, 0.25)
    if bk > 0:
        icon_bag(g, W / 2, 560, 1.3 * bk, "?")
        chip(g, W / 2, 830, "satu belanjaan besar?", bk, WHITE, OUT, 38)
    # 11.8-14.6 saldo bar draining
    sk = pop(t, 11.8, 0.4, 14.65, 0.25)
    if sk > 0:
        lvl = lerp(1.0, 0.12, eio(pr(t, 12.0, 14.4)))
        g.text(W / 2, 430, "SALDO", 64 * sk, OUT, FB)
        x0, x1 = W / 2 - 380 * sk, W / 2 + 380 * sk
        g.rrect(x0, 500, x1, 640, 30 * sk, WHITE, 7)
        if sk > 0.5:
            col = lc(RED, GREEN, cl((lvl - 0.1) / 0.8))
            g.rrect(x0 + 14, 514, x0 + 14 + (x1 - x0 - 28) * lvl, 626, 22, col, 0)
        g.rrect(x1, 540, x1 + 30 * sk, 600, 8, OUT, 0)
        chip(g, W / 2, 760, "bocor pelan-pelan", sk, RED, WHITE, 40)
    # header + 4 cards
    hk = pop(t, 14.7, 0.4)
    hy = lerp(520, 270, eio(pr(t, 15.7, 16.1)))
    hs = lerp(1.0, 0.78, eio(pr(t, 15.7, 16.1)))
    if hk > 0:
        bigtext(g, W / 2, hy - 60 * hs, "PENGELUARAN", 104 * hs, hk, WHITE)
        bigtext(g, W / 2, hy + 60 * hs, "MIKRO", 130 * hs, pop(t, 14.85, 0.4), ORANGE)
    items = [(16.05, 290, 530, icon_coffee, "Kopi harian"),
             (17.25, 790, 530, icon_parcel, "Ongkir dadakan"),
             (18.45, 290, 810, icon_chips, "Jajan iseng"),
             (19.6, 790, 810, None, "Checkout tengah malam")]
    for i, (t0, cx, cy, fn, lab) in enumerate(items):
        k = pop(t, t0, 0.4)
        if card(g, cx, cy, 440, 270, k):
            wob = 3 * math.sin(t * 3 + i)
            if fn:
                fn(g, cx, cy - 30 + wob, 0.8 * k)
            else:
                icon_sale_phone(g, cx, cy - 30 + wob, 0.85 * k, t)
            g.text(cx, cy + 100 * k, lab, 34 * k, OUT, FB)
            # coin badge
            ck = pop(t, t0 + 0.55, 0.3)
            if ck > 0:
                coin(g, cx + 185 * k, cy - 110 * k, 32 * ck, 1)
        if t0 <= t < t0 + 1.2:
            coin_flight(g, t, t0 + 0.05, (wx, wy - 60), (cx, cy), n=5, seed=i)
    caption(g, t, CAPS)


def fmt(n):
    return "Rp " + f"{int(n):,}".replace(",", ".")


def scene3(g, t):
    wk = eio(pr(t, 21.6, 33.1))
    bgc = lc(BG, WARM, wk)
    bg_fill(g, bgc, True, t)
    # morning sun rising late
    sk = eio(pr(t, 26.0, 33.1))
    if sk > 0:
        g.ell(960, lerp(1250, 1000, sk), 110 * sk, 110 * sk, (255, 210, 90), 0)

    # receipts pile bottom-left growing
    nrec = int(cl((t - 21.9) / 0.35, 0, 22)) if t > 21.9 else 0
    for i in range(nrec):
        off = ((i * 37) % 30) - 15
        receipt(g, 120 + off, GROUND - 60 - i * 22, 230, 70, i)

    # character right
    x = 780
    a = amp(t)
    P = pose_talk(t, a)
    if 21.8 <= t < 24.2 or 29.0 <= t < 30.6:
        P["armL"] = (120, 10, "point"); P["gaze"] = (-0.7, -1)
    if 24.4 <= t < 26.1:  # shrug: "kelihatannya sepele"
        P["armL"] = (95, 70, "open"); P["armR"] = (95, 70, "open"); P["mouth"] = "talk"
    if 31.0 <= t:
        P["brow"] = 1
    P["bgc"] = bgc
    boy(g, x, GROUND, BOY_S, P)

    # Phase A: Rp 15.000 / hari
    ak = pop(t, 21.8, 0.4, 26.3, 0.25)
    if ak > 0:
        shrink = 1 - 0.35 * eio(pr(t, 24.4, 25.0))
        k = ak * shrink
        for i in range(5):
            ang = t * 1.4 + i * 2 * math.pi / 5
            coin(g, W / 2 + 300 * k * math.cos(ang), 520 + 150 * k * math.sin(ang), 30 * k, math.cos(t * 4 + i))
        bigtext(g, W / 2, 500, "Rp 15.000", 150, k, WHITE)
        bigtext(g, W / 2, 650, "/ hari", 80, k, ORANGE)
        if t > 24.4:
            chip(g, W / 2, 790, "kecil... sepele?", pop(t, 24.5, 0.35, 26.3, 0.25), WHITE, OUT, 38)
    # Phase B: x 30 hari calendar
    bk = pop(t, 26.26, 0.4, 29.0, 0.25)
    if bk > 0:
        bigtext(g, W / 2, 300, "Rp 15.000 × 30 hari", 82, bk, WHITE)
        cx0, cy0 = W / 2 - 3 * 120 + 60, 450
        g.rrect(W / 2 - 400 * bk, 380, W / 2 + 400 * bk, 900, 30, WHITE, 7)
        for d in range(30):
            r, c = divmod(d, 6)
            x_ = cx0 + c * 120
            y_ = cy0 + r * 96
            dk = pop(t, 26.4 + d * 0.072, 0.25)
            g.rrect(x_ - 46 * bk, y_ - 38 * bk, x_ + 46 * bk, y_ + 38 * bk, 12, (238, 240, 244), 0)
            if dk > 0:
                coin(g, x_, y_, 30 * dk * bk, 1, 4)
    # Phase C: bar chart through the roof + counter
    ck = pop(t, 29.0, 0.4)
    if ck > 0:
        heights = [0.18, 0.3, 0.46, 0.68, 1.6]
        for i, hgt in enumerate(heights):
            gp = eo(pr(t, 29.0 + i * 0.12, 29.9 + i * 0.12))
            bh = 620 * hgt * gp
            bx = 140 + i * 190
            g.rrect(bx, 930 - bh, bx + 130, 930, 14, ORANGE if i == 4 else lc(ORANGE, WHITE, 0.45), 6)
        g.line([(100, 932), (1000, 932)], OUT, 8)
        if t > 29.7:  # crack at the roof
            for j in range(4):
                g.line([(860 + 26, 0), (860 - 50 + j * 40, 40 + (j % 2) * 30)], OUT, 6)
        n = lerp(15000, 450000, eio(pr(t, 29.05, 30.4)))
        n = round(n / 1000) * 1000
        tk = pop(t, 29.0, 0.4)
        card(g, W / 2, 560, 760, 200, tk)
        if tk > 0.5:
            g.text(W / 2, 560, fmt(n), 120 * tk, RED, FB)
        k1 = pop(t, 31.2, 0.35)
        k2 = pop(t, 32.0, 0.35)
        chip(g, 300, 760, "+ biaya admin", k1, RED, WHITE, 40)
        chip(g, 640, 860, "+ langganan lupa dimatikan", k2, RED, WHITE, 38)
    caption(g, t, CAPS)


def scene4(g, t):
    bgc = lc(WARM, (222, 248, 214), eio(pr(t, 33.1, 34.5)))
    bg_fill(g, bgc, True, t)
    a = amp(t)
    if t < 34.4:
        p = eio(pr(t, 33.1, 34.4))
        x = lerp(1250, 790, p)
        P = pose_walk(t, -1)
        walk_lines(g, x, GROUND, BOY_S, -1, t)
        if a > 0.1: P.update(mouth="talk", mo=a)
    else:
        x = 790
        P = pose_talk(t, a)
        if t < 35.4:  # relieved breath
            br = math.sin(math.pi * pr(t, 34.4, 35.4))
            P.update(eyes="closed", sy=1 + 0.05 * br, armL=(40 + 30 * br, 30, "open"), armR=(40 + 30 * br, 30, "open"))
        if 38.4 <= t < 41.6:
            P["armL"] = (125, 10, "point"); P["gaze"] = (-0.6, -1)
    P["bgc"] = bgc
    boy(g, x, GROUND, BOY_S, P)

    # 33.3-35.8: still enjoying life
    ek = pop(t, 33.5, 0.4, 35.85, 0.25)
    if ek > 0:
        card(g, W / 2, 560, 520, 420, ek)
        icon_coffee(g, W / 2 - 60 * ek, 560, 1.15 * ek)
        hb = 1 + 0.1 * math.sin(t * 8)
        g.ell(W / 2 + 130 * ek - 22 * ek * hb, 480, 30 * ek * hb, 30 * ek * hb, RED, 0)
        g.ell(W / 2 + 130 * ek + 22 * ek * hb, 480, 30 * ek * hb, 30 * ek * hb, RED, 0)
        g.poly([(W / 2 + 130 * ek - 50 * ek * hb, 490), (W / 2 + 130 * ek + 50 * ek * hb, 490),
                (W / 2 + 130 * ek, 550 * 1 + 10 * hb)], RED, 0)
        chip(g, W / 2, 830, "tetap boleh menikmati hidup", ek, HOOD, WHITE, 36)
    # header
    hk = pop(t, 35.9, 0.4)
    if hk > 0:
        hy = lerp(520, 270, eio(pr(t, 37.9, 38.35)))
        hs = lerp(1.2, 0.85, eio(pr(t, 37.9, 38.35)))
        bigtext(g, W / 2, hy, "PASANG BATAS", 110 * hs, hk, WHITE)
        if t < 38.3:
            lk = eo(pr(t, 36.2, 36.8))
            for i in range(10):
                x0 = 100 + i * 90
                if x0 < 100 + 880 * lk:
                    g.line([(x0, hy + 110), (x0 + 50, hy + 110)], RED, 12, cap=False)
    jars = [(38.4, 210, "Kebutuhan\npokok", HOOD, 0.75, None),
            (39.0, 540, "Tabungan /\ndarurat", GREEN, 0.55, None),
            (39.85, 870, "Jajan\nmingguan", ORANGE, 0.45, 0.6)]
    for t0, cx, lab, col, fill, lim in jars:
        k = pop(t, t0, 0.4)
        if k > 0:
            f = fill * eo(pr(t, t0 + 0.2, t0 + 1.2))
            jar(g, cx, 560, 0.95 * k, f, lab, col, lim)
            if t0 <= t < t0 + 1.0:
                coin_flight(g, t, t0 + 0.1, (cx, 200), (cx, 560), n=3, seed=int(cx), dur=0.5, r=20)
    # bottom-left: phone limit notif then calendar check
    pk = pop(t, 40.6, 0.4, 41.75, 0.25)
    if pk > 0:
        cx, cy = 270, 1420
        g.rrect(cx - 150 * pk, cy - 190 * pk, cx + 150 * pk, cy + 190 * pk, 34 * pk, (34, 34, 44), 6)
        g.rrect(cx - 132 * pk, cy - 170 * pk, cx + 132 * pk, cy + 170 * pk, 20 * pk, (230, 246, 240), 0)
        if pk > 0.7:
            g.text(cx, cy - 110, "Jajan minggu ini", 30, OUT, FB)
            g.rrect(cx - 110, cy - 50, cx + 110, cy - 10, 20, WHITE, 5)
            g.rrect(cx - 104, cy - 44, cx - 104 + 208 * 0.7 * eo(pr(t, 40.8, 41.4)), cy - 16, 14, ORANGE, 0)
            g.text(cx, cy + 40, "70% dari kuota", 28, OUT, FS)
            check(g, cx, cy + 120, 0.8)
    ck = pop(t, 41.75, 0.4)
    if ck > 0:
        calendar(g, 270, 1400, 1.1 * ck)
        chip(g, 270, 1620, "5 menit", ck, HOOD, WHITE, 40)
        k2 = pop(t, 42.6, 0.35)
        if k2 > 0: check(g, 400, 1290, 1.0 * k2)
    caption(g, t, CAPS)


def scene5(g, t):
    bgc = SUNNY
    g.d.rectangle([0, 0, W * SS, H * SS], fill=bgc)
    sun_rays(g, W / 2, 620, t, lc(bgc, (255, 240, 150), 0.6))
    a = amp(t)
    x = 760 if t < 51.0 else lerp(760, 760, 0)
    if t < 51.0:
        P = pose_talk(t, a)
        sip = (t % 2.6) < 0.7 and a < 0.15
        P["armR"] = (150, 60, "mug") if sip else (60, 70 + 10 * math.sin(t * 2), "mug")
        if sip: P.update(eyes="happy", mouth="smile")
    elif t < 53.4:
        P = pose_jump(t - 51.0, 0.8, 130, peace="R")
        P["mouth"] = "talk" if a > 0.1 else "grin"; P["mo"] = a
        jump_lines(g, x, GROUND, BOY_S, P["_air"])
    else:
        P = pose_talk(t, a)
        P["armL"] = (140, 10, "point") if t < 57.3 else (40, 40, "open")
        P["gaze"] = (-0.8, -0.2)
        if t >= 57.3:
            P2 = pose_jump(t - 57.3, 0.9, 70, peace="R")
            P2["mouth"] = "grin"
            P = P2
    P["bgc"] = bgc
    boy(g, x, GROUND, BOY_S, P)

    # piggy bank bottom-left filling (until 53.4)
    pk = pop(t, 45.3, 0.4, 53.4, 0.25)
    if pk > 0:
        for i in range(6):
            st = 45.6 + i * 0.9
            p = pr(t, st, st + 0.6)
            if 0 < p < 1:
                coin(g, 270, lerp(1100, 1340, eio(p)), 26, math.cos(t * 9 + i))
        piggy(g, 270, 1450, 1.1 * pk)

    # comparison panels 45.1-50.8
    lk = pop(t, 45.3, 0.4, 50.9, 0.25)
    if card(g, 290, 520, 440, 560, lk):
        magnifier(g, 270, 470, 1.15 * lk)
        check(g, 390, 330, 0.9 * lk)
        g.text(290, 690, "kecil tapi", 34 * lk, OUT, FB)
        g.text(290, 735, "terpantau", 40 * lk, GREEN, FB)
    rk = pop(t, 48.6, 0.4, 50.9, 0.25)
    if card(g, 790, 520, 440, 560, rk):
        moneybag(g, 790, 440, 1.0 * rk, t)
        g.text(790, 690, "besar tapi", 34 * rk, OUT, FB)
        g.text(790, 735, "bocor", 40 * rk, RED, FB)
    # CTA from 51.0
    ck = pop(t, 51.0, 0.45)
    if ck > 0:
        bigtext(g, W / 2, 300, "CEK PENGELUARAN", 92, ck, WHITE)
        bigtext(g, W / 2, 420, "KECILMU HARI INI!", 92, pop(t, 51.2, 0.45), ORANGE)
        # savings graph rising steadily
        gk = pop(t, 51.4, 0.4)
        if card(g, W / 2, 700, 820, 340, gk) and gk > 0.6:
            pts = []
            prog = eo(pr(t, 51.6, 54.5))
            n = 9
            for i in range(n):
                fx = i / (n - 1)
                if fx > prog: break
                yv = 0.15 + 0.7 * fx + 0.05 * math.sin(i * 1.7)
                pts.append((W / 2 - 340 + fx * 680, 820 - yv * 230))
            if len(pts) > 1:
                g.line(pts, GREEN, 14)
                coin(g, pts[-1][0], pts[-1][1], 26, 1, 4)
            g.text(W / 2 - 330, 560, "Tabungan", 32, OUT, FB, anchor="lm")
    # comment bubble bottom-left from 53.46
    bk = pop(t, 53.46, 0.45)
    if bk > 0:
        cx, cy = 290, 1380
        g.rrect(cx - 240 * bk + 8, cy - 170 * bk + 8, cx + 240 * bk + 8, cy + 170 * bk + 8, 36 * bk, OUT, 0)
        g.poly([(cx + 60 * bk, cy + 160 * bk), (cx + 150 * bk, cy + 240 * bk), (cx + 140 * bk, cy + 150 * bk)], WHITE, 6)
        g.rrect(cx - 240 * bk, cy - 170 * bk, cx + 240 * bk, cy + 170 * bk, 36 * bk, WHITE, 6)
        g.poly([(cx + 66 * bk, cy + 164 * bk), (cx + 134 * bk, cy + 164 * bk), (cx + 136 * bk, cy + 160 * bk)], WHITE, 0)
        if bk > 0.7:
            g.text(cx, cy - 100, "Pos mana yang", 38, OUT, FB)
            g.text(cx, cy - 50, "paling sering", 38, OUT, FB)
            g.text(cx, cy + 2, "bikin BOCOR?", 44, RED, FB)
            chip(g, cx, cy + 100, "tulis di komentar", pop(t, 54.2, 0.35), ORANGE, WHITE, 32)
    caption(g, t, CAPS)


SCENES = [(0, 8.9, scene1), (8.9, 21.6, scene2), (21.6, 33.1, scene3), (33.1, 44.9, scene4), (44.9, 60.1, scene5)]


def band_wipe(g, t, tb, direction=1):
    p = pr(t, tb - 0.32, tb + 0.32)
    if p <= 0 or p >= 1: return
    L, sl = 1900, 320
    cx = lerp(-L / 2 - sl - 60, W + L / 2 + sl + 60, eio(p))
    if direction < 0: cx = W - cx
    cols = [GOLD, ORANGE, HOOD]
    for i, col in enumerate(cols):
        half = L / 2 - i * 260
        g.poly([(cx - half + sl, -20), (cx + half + sl, -20), (cx + half - sl, H + 20), (cx - half - sl, H + 20)], col, 8)
    for i in range(8):  # speed streaks
        yy = 140 + i * 230
        g.line([(cx - 500, yy), (cx + 500, yy)], lc(HOOD, WHITE, 0.4), 10)
    coin(g, cx, H / 2, 150, math.cos(p * 12), 10)


def iris(g, t, tb):
    p = pr(t, tb - 0.35, tb + 0.35)
    if p <= 0 or p >= 1: return
    R = 1200
    if p < 0.5:
        r = R * (1 - eio(p / 0.5))  # closing hole on old scene
    else:
        r = R * eio((p - 0.5) / 0.5)  # opening hole on new scene
    cx, cy = W / 2, H / 2
    big = 2400
    wdt = big - r
    g.d.ellipse([(cx - big) * SS, (cy - big) * SS, (cx + big) * SS, (cy + big) * SS], outline=GOLD, width=int(wdt * SS))
    if r > 2:
        g.ell(cx, cy, r, r, None, 10)


def render(t):
    img = Image.new("RGB", (W * SS, H * SS), BG)
    g = G(img)
    for a, b, fn in SCENES:
        if a <= t < b:
            fn(g, t)
            break
    for tb, dr in ((8.9, 1), (21.6, -1), (33.1, -1)):
        band_wipe(g, t, tb, dr)
    iris(g, t, 44.9)
    return img.resize((W, H), Image.LANCZOS)


def work(args):
    lo, hi = args
    os.makedirs("frames", exist_ok=True)
    for f in range(lo, hi):
        fn = f"frames/{f:05d}.png"
        if os.path.exists(fn): continue
        render(f / FPS).save(fn, compress_level=1)
    return hi - lo


if __name__ == "__main__":
    if sys.argv[1] == "preview":
        os.makedirs("preview", exist_ok=True)
        for ts in sys.argv[2:]:
            render(float(ts)).save(f"preview/t{float(ts):05.2f}.png")
    else:
        from multiprocessing import Pool
        n = int(sys.argv[2]) if len(sys.argv) > 2 else 7
        chunks = [(i, min(NFR, i + 30)) for i in range(0, NFR, 30)]
        with Pool(n) as pool:
            done = 0
            for c in pool.imap_unordered(work, chunks):
                done += c
                if done % 300 == 0: print("frames", done, flush=True)
        print("done")
