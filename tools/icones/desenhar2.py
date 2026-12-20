"""Ícones 3D extras: embalagens e alimentos que antes repetiam a mesma imagem.
Reaproveita a classe S de desenhar.py (gradientes, brilho, sombra). Uso:
  python3 desenhar2.py  -> grava SVG em /tmp/claude-0/draw2/svg (renderizar.cjs + webp 128 px depois)
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from desenhar import S, lt, dk, mix

D2 = {}
def item(f): D2[f.__name__] = f; return f

def cyl(s, c, a=.5, b=.3):
    """Gradiente horizontal de cilindro: luz à esquerda, sombra à direita."""
    from desenhar import gid
    i = gid()
    s.defs.append(f'<linearGradient id="{i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{lt(c,a)}"/><stop offset=".3" stop-color="{c}"/><stop offset="1" stop-color="{dk(c,b)}"/></linearGradient>')
    return f'url(#{i})'

def rrect(s, x, y, w, h, r, c, grad=True):
    s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{cyl(s,c) if grad else c}"/>')

def gloss(s, x, y, h, w=4):
    s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{w/2}" fill="#fff" opacity=".55"/>')

def label(s, x, y, w, h, c='#ffffff', stripe=None, dot=None):
    s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{c}" opacity=".92"/>')
    if stripe: s.add(f'<rect x="{x}" y="{y+h*.35}" width="{w}" height="{h*.3}" fill="{stripe}" opacity=".9"/>')
    if dot: s.add(f'<circle cx="{x+w/2}" cy="{y+h/2}" r="{min(w,h)*.22}" fill="{dot}"/>')

# ---------- construtores ----------
def pump_bottle(body, cap='#f2f2f2', stripe=None, dot=None, w=40, h=66, lab='#ffffff'):
    s = S(); s.shadow(64, 117, 28, 5)
    x = 64 - w/2; y = 118 - h
    rrect(s, x, y, w, h, 12, body)
    rrect(s, 64-8, y-8, 16, 10, 3, cap)
    rrect(s, 64-4, y-20, 8, 14, 3, cap)
    s.add(f'<path d="M60 {y-20} L84 {y-20} Q92 {y-20} 92 {y-14} L92 {y-12} L60 {y-12}Z" fill="{cyl(s,cap)}"/>')
    label(s, x+6, y+h*.32, w-12, h*.38, lab, stripe, dot)
    gloss(s, x+4, y+8, h*.5); return s

def squeeze_bottle(body, tip, lab='#ffffff', dot=None, stripe=None):
    s = S(); s.shadow(64, 117, 26, 5)
    s.add(f'<path d="M44 52 C44 40 54 34 60 28 L68 28 C74 34 84 40 84 52 L84 108 C84 114 80 118 74 118 L54 118 C48 118 44 114 44 108Z" fill="{cyl(s,body)}"/>')
    rrect(s, 58, 18, 12, 14, 3, tip); s.add(f'<path d="M61 18 L64 6 L67 18Z" fill="{tip}"/>')
    label(s, 50, 62, 28, 36, lab, stripe, dot); gloss(s, 48, 54, 44); return s

def jar(body_glass, lid, content=None, lab='#ffffff', stripe=None, dot=None, w=52, h=58):
    s = S(); s.shadow(64, 117, 32, 5)
    x = 64 - w/2; y = 118 - h
    s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{cyl(s,body_glass,.6,.18)}" opacity=".96"/>')
    if content: s.add(f'<rect x="{x+4}" y="{y+h*.25}" width="{w-8}" height="{h*.7}" rx="9" fill="{cyl(s,content,.3,.25)}"/>')
    rrect(s, x-2, y-12, w+4, 15, 5, lid)
    s.add(f'<rect x="{x}" y="{y-8}" width="{w}" height="2.5" fill="#fff" opacity=".4"/>')
    label(s, x+7, y+h*.3, w-14, h*.42, lab, stripe, dot); gloss(s, x+4, y+8, h*.55); return s

def can(body, band=None, w=44, h=70, top='#d9dde2', dot=None):
    s = S(); s.shadow(64, 118, 28, 5)
    x = 64 - w/2; y = 118 - h
    s.add(f'<path d="M{x} {y+6} L{x} {y+h-6} Q64 {y+h+8} {x+w} {y+h-6} L{x+w} {y+6}Z" fill="{cyl(s,body,.45,.32)}"/>')
    s.add(f'<ellipse cx="64" cy="{y+6}" rx="{w/2}" ry="7" fill="{cyl(s,top,.3,.15)}"/><ellipse cx="64" cy="{y+6}" rx="{w/2-5}" ry="4" fill="{dk(top,.12)}"/>')
    if band: s.add(f'<path d="M{x} {y+h*.38} Q64 {y+h*.38+10} {x+w} {y+h*.38} L{x+w} {y+h*.7} Q64 {y+h*.7+10} {x} {y+h*.7}Z" fill="{band}" opacity=".95"/>')
    if dot: s.add(f'<circle cx="64" cy="{y+h*.58}" r="7" fill="{dot}"/>')
    gloss(s, x+5, y+14, h*.6); return s

def pet_bottle(liquid, cap, lab=None, h=88):
    s = S(); s.shadow(64, 118, 24, 5)
    s.add(f'<path d="M54 22 L74 22 L74 32 C86 40 88 52 88 62 L88 108 C88 114 84 118 78 118 L50 118 C44 118 40 114 40 108 L40 62 C40 52 42 40 54 32Z" fill="{cyl(s,liquid,.5,.3)}" opacity=".95"/>')
    rrect(s, 54, 10, 20, 14, 4, cap)
    if lab: s.add(f'<rect x="40" y="62" width="48" height="26" fill="{lab}" opacity=".95"/><circle cx="64" cy="75" r="6" fill="#fff" opacity=".85"/>')
    s.add('<path d="M42 96 Q64 102 86 96" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/>'); gloss(s, 46, 46, 52); return s

def jug(body, cap, handle=None, stripe=None, dot=None):
    s = S(); s.shadow(64, 118, 34, 5)
    s.add(f'<path d="M38 52 C38 40 46 34 52 30 L52 22 L82 22 L82 30 C92 34 98 42 98 54 L98 108 C98 114 94 118 88 118 L48 118 C42 118 38 114 38 108Z" fill="{cyl(s,body,.5,.28)}"/>')
    hc = handle or cap
    s.add(f'<path d="M82 24 C100 20 108 30 104 44" stroke="{dk(hc,.1)}" stroke-width="7" fill="none" stroke-linecap="round"/>')
    rrect(s, 50, 10, 34, 14, 4, cap)
    label(s, 46, 62, 44, 38, '#ffffff', stripe, dot); gloss(s, 44, 50, 46); return s

def tube(body, cap, dot=None, stripe=None):
    s = S(); s.shadow(64, 116, 30, 5)
    s.add(f'<path d="M42 28 L86 28 L82 100 Q64 108 46 100Z" fill="{cyl(s,body,.5,.3)}"/>')
    s.add(f'<path d="M46 100 L82 100 L84 112 L44 112Z" fill="{dk(body,.1)}"/>' + ''.join(f'<line x1="{x}" y1="102" x2="{x}" y2="111" stroke="{dk(body,.4)}" stroke-width="1.4" opacity=".7"/>' for x in range(50, 80, 5)))
    rrect(s, 52, 8, 24, 22, 5, cap)
    if stripe: s.add(f'<path d="M44 50 L84 50 L83 70 L45 70Z" fill="{stripe}" opacity=".9"/>')
    if dot: s.add(f'<circle cx="64" cy="60" r="8" fill="{dot}"/>')
    gloss(s, 48, 34, 50); return s

def spray_bottle(body, head, liquid_dot=None):
    s = S(); s.shadow(64, 118, 28, 5)
    s.add(f'<path d="M40 66 C40 56 46 50 52 46 L52 40 L76 40 L76 46 C82 50 88 56 88 66 L88 108 C88 114 84 118 78 118 L50 118 C44 118 40 114 40 108Z" fill="{cyl(s,body,.5,.28)}" opacity=".95"/>')
    s.add(f'<path d="M50 40 L50 28 Q50 20 58 20 L96 20 Q104 20 104 26 L104 30 L74 30 L74 40Z" fill="{cyl(s,head)}"/>')
    s.add(f'<path d="M62 40 L62 58 Q62 64 68 64" stroke="{dk(head,.1)}" stroke-width="5" fill="none" stroke-linecap="round"/>')
    label(s, 46, 72, 36, 28, '#ffffff', None, liquid_dot); gloss(s, 44, 62, 40); return s

def carton(body, top, lab=None, dot=None):
    s = S(); s.shadow(64, 118, 32, 5)
    s.add(f'<path d="M36 40 L92 40 L92 112 Q92 118 86 118 L42 118 Q36 118 36 112Z" fill="{cyl(s,body,.4,.25)}"/>')
    s.add(f'<path d="M36 40 L48 14 L80 14 L92 40Z" fill="{lt(top,.1)}"/><path d="M48 14 L80 14 L80 20 L48 20Z" fill="{dk(top,.15)}"/>')
    if lab: s.add(f'<rect x="42" y="56" width="44" height="40" rx="6" fill="{lab}" opacity=".95"/>')
    if dot: s.add(f'<circle cx="64" cy="76" r="11" fill="{dot}"/>')
    gloss(s, 40, 48, 54); return s

def paper_roll(paper='#ffffff', core='#c49a6c', color_band=None, metal=False):
    s = S(); s.shadow(64, 118, 36, 5)
    c = paper
    s.add(f'<path d="M34 40 L34 98 Q34 112 64 112 Q94 112 94 98 L94 40Z" fill="{cyl(s,c,.15,.28)}"/>')
    s.add(f'<ellipse cx="64" cy="40" rx="30" ry="12" fill="{lt(c,.1)}" stroke="{dk(c,.18)}" stroke-width="1.5"/><ellipse cx="64" cy="40" rx="11" ry="4.5" fill="{core}"/>')
    if color_band: s.add(f'<path d="M34 66 Q64 80 94 66 L94 80 Q64 94 34 80Z" fill="{color_band}" opacity=".85"/>')
    if metal:
        s.add('<path d="M30 54 L16 62 L22 70 L36 62Z" fill="#c9ced6"/>')
    s.shine(48, 56, 5, 14, 8); return s

def tray_pack(c1, c2, lines=None):
    """Bandeja de alimento fatiado (embutidos)."""
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M16 62 L112 62 L104 104 Q102 110 94 110 L34 110 Q26 110 24 104Z" fill="#f4f6f8" stroke="#cfd6dd" stroke-width="2"/>')
    for i, (x, y) in enumerate([(30, 72), (54, 68), (78, 72), (42, 88), (68, 86)]):
        s.ell(x + 12, y + 8, 16, 11, c1 if i % 2 == 0 else c2, shine=False)
    s.add('<path d="M18 62 L110 62" stroke="#fff" stroke-width="3" opacity=".7"/>'); return s

# ---------- Molhos e potes ----------
@item
def ketchup():  return squeeze_bottle('#d62828', '#f4f4f4', dot='#d62828')
@item
def mustard():  return squeeze_bottle('#f2c200', '#f4f4f4', dot='#c98f00')
@item
def mayo():     return jar('#f3f7fb', '#ffd23f', content='#fff6d1', dot='#f2b705')
@item
def soy_sauce():
    s = S(); s.shadow(64, 118, 22, 5)
    s.add(f'<path d="M50 46 C50 38 54 34 56 30 L56 22 L72 22 L72 30 C74 34 78 38 78 46 L78 108 C78 114 74 118 70 118 L58 118 C54 118 50 114 50 108Z" fill="{cyl(s,"#3b2418",.5,.3)}"/>')
    rrect(s, 56, 12, 16, 12, 3, '#c0392b'); label(s, 53, 62, 22, 34, '#f5e9d2', None, '#c0392b'); gloss(s, 53, 50, 40); return s
@item
def vinegar():  return pet_bottle('#f1d9a1', '#8e2f2f', lab='#f5ecd4', h=80)
@item
def spice():    return jar('#e9f3f8', '#7a4a2a', content='#c35a1a', dot='#c35a1a', w=44, h=52)
@item
def milk_powder(): return can('#f4f0e6', band='#2b7bd9', h=66, w=50, top='#e8e8e8', dot='#ffffff')
@item
def yeast():
    s = S(); s.shadow(64, 116, 28, 5)
    s.add(f'<path d="M36 22 L92 22 L88 108 Q64 118 40 108Z" fill="{cyl(s,"#f0c24b",.45,.3)}"/>')
    s.add('<path d="M36 22 L92 22 L91 30 L37 30Z" fill="#c99a22"/>' + ''.join(f'<line x1="{x}" y1="22" x2="{x}" y2="30" stroke="#8a6410" stroke-width="1.6"/>' for x in range(42, 90, 6)))
    label(s, 44, 48, 40, 40, '#ffffff', '#e9573f', '#c0392b'); gloss(s, 40, 36, 56); return s
@item
def requeijao_copo(): return jar('#eef5f9', '#e9573f', content='#fff3d6', stripe='#e9573f', w=46, h=50)
@item
def container(): return jar('#e3f1fa', '#4a90d9', content=None, w=56, h=40)
@item
def lid():
    s = S(); s.shadow(64, 108, 38, 5)
    s.add(f'<ellipse cx="64" cy="76" rx="44" ry="18" fill="{lt("#9aa3ad",.2)}"/><ellipse cx="64" cy="70" rx="44" ry="18" fill="{s.rad("#e8ecf0")}"/><ellipse cx="64" cy="68" rx="30" ry="10" fill="#d4dae1"/><rect x="58" y="44" width="12" height="16" rx="4" fill="#c1c8d0"/>')
    s.shine(40, 62, 10, 3, -20); return s

# ---------- Higiene e limpeza ----------
@item
def shampoo():     return pump_bottle('#7e57c2', cap='#ece6f7', dot='#7e57c2')
@item
def conditioner(): return pump_bottle('#ec6a9c', cap='#fbe4ee', dot='#ec6a9c')
@item
def liquid_soap(): return pump_bottle('#3fb5a7', cap='#e3f7f4', w=44, h=60, dot='#3fb5a7')
@item
def hand_sanitizer(): return pump_bottle('#9edcf7', cap='#2b8fd0', w=34, h=54, stripe='#2b8fd0')
@item
def lotion():      return pump_bottle('#f6c28b', cap='#fff1df', w=42, h=60, dot='#f08a24')
@item
def mouthwash():   return pet_bottle('#4fd1c5', '#1f8fe5', lab='#e8f7fb', h=86)
@item
def sunscreen():   return tube('#ffcf33', '#ff8a00', dot='#ff8a00', stripe='#ffffff')
@item
def talc():
    s = S(); s.shadow(64, 117, 28, 5)
    s.add(f'<path d="M42 40 L86 40 L88 108 Q88 118 78 118 L50 118 Q40 118 40 108Z" fill="{cyl(s,"#f7b7d2",.5,.28)}"/>')
    rrect(s, 46, 24, 36, 18, 6, '#ffffff'); s.add(''.join(f'<circle cx="{x}" cy="33" r="1.8" fill="#c8cfd6"/>' for x in (54, 61, 68, 75)))
    label(s, 46, 62, 36, 32, '#ffffff', None, '#ec6a9c'); gloss(s, 44, 48, 48); return s
@item
def softener():    return jug('#6ec6f5', '#ff7eb3', stripe='#ff7eb3', dot='#ff7eb3')
@item
def bleach():      return jug('#ffffff', '#2f6fd0', handle='#2f6fd0', stripe='#2f6fd0', dot='#2f6fd0')
@item
def perfume():
    s = S(); s.shadow(64, 117, 30, 5)
    s.add(f'<path d="M34 66 C34 54 44 48 52 48 L76 48 C84 48 94 54 94 66 L94 104 C94 112 88 118 80 118 L48 118 C40 118 34 112 34 104Z" fill="{cyl(s,"#e6a8f0",.55,.25)}" opacity=".95"/>')
    s.add('<rect x="42" y="78" width="44" height="30" rx="8" fill="#fff" opacity=".4"/>')
    rrect(s, 54, 26, 20, 24, 4, '#ffd54f'); rrect(s, 50, 16, 28, 14, 5, '#f5b400'); gloss(s, 40, 58, 40); return s
@item
def deodorant():   return can('#c9d6e2', band='#2b8fd0', h=74, w=38, top='#2b8fd0', dot='#ffffff')
@item
def detergent():
    s = S(); s.shadow(64, 118, 28, 5)
    s.add(f'<path d="M44 54 C44 44 52 40 58 36 L58 28 L70 28 L70 36 C76 40 84 44 84 54 L84 108 C84 114 80 118 74 118 L54 118 C48 118 44 114 44 108Z" fill="{cyl(s,"#7be07b",.5,.28)}" opacity=".96"/>')
    s.add('<path d="M58 28 L58 20 Q58 14 66 14 L84 14 L84 20 L70 20 L70 28Z" fill="#2f9e44"/>')
    label(s, 48, 66, 32, 36, '#ffffff', None, '#2f9e44'); s.add('<circle cx="100" cy="30" r="7" fill="#bfeaff" opacity=".8"/><circle cx="110" cy="46" r="4.5" fill="#bfeaff" opacity=".8"/>'); gloss(s, 47, 52, 46); return s
@item
def laundry_liquid(): return jug('#4aa3f0', '#1d4ed8', stripe='#ffffff', dot='#1d4ed8')
@item
def degreaser():   return spray_bottle('#ffb347', '#e8590c', liquid_dot='#e8590c')
@item
def disinfectant(): return spray_bottle('#a0e8c0', '#2f9e44', liquid_dot='#2f9e44')
@item
def multipurpose(): return spray_bottle('#b6d9ff', '#1971c2', liquid_dot='#1971c2')
@item
def glass_cleaner(): return spray_bottle('#8fe3f2', '#0b7285', liquid_dot='#0b7285')
@item
def furniture_polish(): return can('#c7a27a', band='#7b4a1e', h=72, w=40, top='#8d5a2b', dot='#ffffff')
@item
def stain_remover(): return pump_bottle('#ff7a8a', cap='#ffffff', w=42, h=58, dot='#e03131')
@item
def wax():         return jug('#f3d36b', '#b8860b', stripe='#b8860b', dot='#b8860b')
@item
def sponge():
    s = S(); s.shadow(64, 112, 42, 5)
    s.add(f'<path d="M20 70 L24 54 Q26 48 32 48 L96 48 Q102 48 104 54 L108 70 L108 90 Q108 98 100 98 L28 98 Q20 98 20 90Z" fill="{s.lin("#ffe066","#f5b800",0,0,0,1)}"/>')
    s.add('<path d="M20 70 L108 70 L108 90 Q108 98 100 98 L28 98 Q20 98 20 90Z" fill="#2f9e44"/>')
    s.dots([(36,58),(52,56),(70,58),(88,56),(100,60),(44,64),(80,64)], 2.4, '#d99a00'); s.shine(36, 54, 10, 3, -5); return s
@item
def sponge_bath():
    s = S(); s.shadow(64, 112, 40, 5)
    s.ell(64, 68, 42, 32, '#ff9ecb', shine=True)
    s.dots([(40,58),(56,50),(74,52),(90,62),(48,78),(70,80),(86,76),(60,64)], 3.6, '#f06aa8'); s.dots([(40,58),(74,52)],1.6,'#ffd0e6'); return s
@item
def steel_wool():
    s = S(); s.shadow(64, 112, 36, 5)
    s.ell(64, 68, 34, 32, '#b9c0c9', shine=True)
    import math
    for k in range(14):
        a = k * .55; s.curve(f'M{64+math.cos(a)*10:.0f} {68+math.sin(a)*10:.0f} Q{64+math.cos(a+1)*30:.0f} {68+math.sin(a+1)*28:.0f} {64+math.cos(a+2)*24:.0f} {68+math.sin(a+2)*24:.0f}', '#6f7882', 2, .6)
    return s
@item
def floor_cloth():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M20 44 L100 36 L110 98 L28 108Z" fill="{s.lin("#9ad0ff","#4a90d9",0,0,1,1)}"/>')
    for k in range(6): s.add(f'<line x1="{26+k*14}" y1="{42-k*1.2}" x2="{34+k*14}" y2="{106-k*1.2}" stroke="#ffffff" stroke-width="2" opacity=".5"/>')
    s.add('<path d="M20 44 L100 36 L102 48 L22 56Z" fill="#fff" opacity=".25"/>'); return s
@item
def dish_cloth():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M22 40 L104 36 L108 100 L26 106Z" fill="{s.lin("#fff6f0","#ffd9c2",0,0,1,1)}"/>')
    for k in range(5): s.add(f'<line x1="{30+k*18}" y1="38" x2="{34+k*18}" y2="104" stroke="#e8590c" stroke-width="3" opacity=".55"/>')
    for k in range(4): s.add(f'<line x1="24" y1="{50+k*16}" x2="106" y2="{46+k*16}" stroke="#e8590c" stroke-width="3" opacity=".55"/>')
    return s
@item
def squeegee():
    s = S(); s.shadow(64, 114, 40, 5)
    s.add('<rect x="60" y="10" width="8" height="74" rx="4" fill="#c49a6c"/>')
    s.add(f'<rect x="24" y="78" width="80" height="14" rx="5" fill="{s.lin("#ffd166","#f08c00",0,0,0,1)}"/><rect x="26" y="90" width="76" height="8" rx="3" fill="#2d3340"/>'); return s
@item
def dustpan():
    s = S(); s.shadow(64, 114, 40, 5)
    s.add('<rect x="82" y="8" width="8" height="64" rx="4" fill="#d9a066" transform="rotate(18 86 40)"/>')
    s.add(f'<path d="M16 96 L22 70 L100 62 L110 96 Q110 104 100 104 L26 104 Q16 104 16 96Z" fill="{s.lin("#ff8787","#e03131",0,0,0,1)}"/>'); s.shine(34, 78, 12, 3, -8); return s
@item
def scrub_brush():
    s = S(); s.shadow(64, 114, 40, 5)
    s.add(f'<rect x="18" y="56" width="92" height="24" rx="12" fill="{s.lin("#74c0fc","#1c7ed6",0,0,0,1)}"/>')
    for x in range(26, 104, 7): s.add(f'<rect x="{x}" y="78" width="4" height="16" rx="2" fill="#f1c40f"/>')
    s.shine(40, 62, 14, 3, 0); return s
@item
def toiletpaper(): return paper_roll('#ffffff', core='#c49a6c')
@item
def paper_towel(): return paper_roll('#fff8e6', core='#c49a6c', color_band='#74c0fc')
@item
def napkin():
    s = S(); s.shadow(64, 112, 38, 5)
    for k, c in enumerate(('#ffe3ec', '#fff', '#ffd0df')):
        s.add(f'<path d="M{24+k*3} {94-k*9} L{54+k*3} {72-k*9} L{104+k*3} {80-k*9} L{74+k*3} {102-k*9}Z" fill="{c}" stroke="#e9a3bb" stroke-width="1.4"/>')
    s.add('<path d="M40 74 L88 82" stroke="#e9a3bb" stroke-width="1.6" opacity=".7"/>'); return s
@item
def foil():
    s = paper_roll('#d9dee5', core='#c49a6c'); return s
@item
def tape():
    s = S(); s.shadow(64, 112, 38, 5)
    s.add(f'<circle cx="64" cy="64" r="40" fill="{s.rad("#ffd54f")}"/><circle cx="64" cy="64" r="22" fill="#f4f4f4"/><circle cx="64" cy="64" r="22" fill="none" stroke="#c9a227" stroke-width="3"/>')
    s.add('<path d="M96 88 L116 100 L108 108 L88 96Z" fill="#ffe27a"/>'); s.shine(44, 42, 12, 5); return s
@item
def plastic_roll(): return paper_roll('#cfe8ff', core='#7a8793')
@item
def pvc_film():    return paper_roll('#e8f6ff', core='#2f9e44', color_band='#2f9e44')

# ---------- Bebidas ----------
@item
def soda():        return can('#d62828', band='#ffffff', dot='#d62828')
@item
def bottle_soda(): return pet_bottle('#7a3b1c', '#d62828', lab='#d62828')
@item
def guarana():     return can('#2f9e44', band='#ffd43b', dot='#2f9e44')
@item
def energy_drink(): return can('#212529', band='#74c0fc', w=36, h=76, dot='#ffd43b')
@item
def isotonic():    return pet_bottle('#ffa94d', '#f08c00', lab='#f08c00', h=84)
@item
def water():       return pet_bottle('#a5d8ff', '#1971c2', lab='#74c0fc')
@item
def sparkling_water(): return pet_bottle('#d0ebff', '#2b8fd0', lab='#2b8fd0')
@item
def milk_box():    return carton('#f4f8ff', '#2b7bd9', lab='#2b7bd9', dot='#ffffff')
@item
def juice():       return carton('#ffcf6b', '#f08c00', lab='#ffffff', dot='#f08c00')
@item
def orange_juice(): return carton('#ffb347', '#e8590c', lab='#ffffff', dot='#f08c00')
@item
def grape_juice(): return carton('#a98bd8', '#6741d9', lab='#ffffff', dot='#6741d9')
@item
def chocolate_milk(): return carton('#a0623a', '#5c3317', lab='#ffe8cf', dot='#5c3317')
@item
def soda_pack():
    s = S(); s.shadow(64, 118, 44, 5)
    for x in (30, 64, 98): 
        c = can('#d62828', band='#ffffff', w=34, h=60, dot='#d62828')
        s.body.append(f'<g transform="translate({x-64+0} 12) scale(1)">' + ''.join(c.body[1:]) + '</g>'); s.defs += c.defs
    return s

# ---------- Carnes e frios ----------
@item
def ground_beef():
    s = S(); s.shadow(64, 112, 40, 5)
    s.add(f'<path d="M20 90 C16 64 36 40 64 38 C92 40 112 64 108 90 C108 102 20 102 20 90Z" fill="{s.rad("#c0392b")}"/>')
    import random; random.seed(7)
    for _ in range(34):
        x = random.randint(30, 98); y = random.randint(50, 92); s.add(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="3" fill="{random.choice(["#e0675a","#a52d22","#d4574a"])}" transform="rotate({random.randint(0,180)} {x} {y})" opacity=".85"/>')
    s.shine(46, 52, 12, 5); return s
@item
def ham():
    s = S(); s.shadow(64, 114, 40, 5)
    s.add(f'<path d="M26 56 C26 36 56 26 84 36 C108 46 112 70 100 88 C88 106 52 110 36 98 C26 90 26 70 26 56Z" fill="{s.rad("#f2a0a0")}"/>')
    s.add('<ellipse cx="84" cy="52" rx="14" ry="12" fill="#fff4ef" opacity=".9"/><circle cx="84" cy="52" r="6" fill="#f6d8c9"/>'); s.shine(48, 52, 14, 6); s.curve('M40 80 C54 90 78 92 92 80', '#c06060', 2, .5); return s
@item
def pork():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M16 72 C16 46 42 34 72 38 C100 42 114 62 108 84 C102 100 62 108 36 100 C22 96 16 86 16 72Z" fill="{s.rad("#f4a6a0")}"/>')
    s.add('<path d="M24 84 C46 96 84 98 104 84 L104 90 C86 106 44 106 26 92Z" fill="#fff3e6"/>'); s.add('<circle cx="42" cy="62" r="7" fill="#fff1e0"/><circle cx="42" cy="62" r="3.5" fill="#e8b79a"/>'); s.shine(60, 50, 14, 5); return s
@item
def salami():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M14 74 C14 58 24 52 36 52 L104 40 C116 40 120 48 118 56 L110 90 C108 100 100 104 92 104 L34 104 C20 104 14 92 14 74Z" fill="{s.rad("#b5453a")}"/>')
    s.ell(36, 78, 22, 24, '#d96a5c', shine=False); s.dots([(30,70),(40,82),(34,90),(44,68),(28,82)], 3.2, '#fff0e0'); s.dots([(34,76),(42,74)], 2.4, '#8a2a22'); return s
@item
def mortadella():
    s = S(); s.shadow(64, 114, 40, 5)
    s.ell(64, 68, 42, 38, '#f0a3a3', shine=True)
    s.dots([(46,56),(66,50),(82,62),(52,76),(72,84),(40,72),(88,80),(62,64)], 4.4, '#fff4e8'); s.dots([(60,76),(78,70)], 3.4, '#4d8f3a'); return s
@item
def carne_seca():
    s = S(); s.shadow(64, 114, 42, 5)
    for k, (x, y, r) in enumerate(((28, 52, -14), (36, 74, 8), (30, 96, -4))):
        s.add(f'<path d="M{x} {y} C{x+30} {y-12} {x+60} {y+4} {x+70} {y-2} C{x+74} {y+12} {x+50} {y+22} {x+20} {y+16} C{x+4} {y+14} {x-4} {y+4} {x} {y}Z" fill="{s.rad("#8a3b2a")}" transform="rotate({r} {x+30} {y+8})"/>')
    s.curve('M36 58 C58 50 80 60 96 52', '#d98b6a', 2, .5); return s
@item
def chicken_breast():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M16 76 C14 50 40 32 70 36 C100 40 114 62 104 86 C94 104 50 110 30 98 C20 92 16 84 16 76Z" fill="{s.rad("#f6d2b8")}"/>')
    s.curve('M36 62 C54 52 80 56 92 68', '#d9a888', 2.4, .6); s.curve('M32 82 C56 74 82 80 98 88', '#d9a888', 2.4, .5); s.shine(50, 52, 14, 5); return s
@item
def chicken_wing():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M20 86 C16 62 40 40 70 42 C96 44 112 62 104 78 C98 88 80 82 70 90 C56 104 28 102 20 86Z" fill="{s.rad("#e8a24c")}"/>')
    s.add('<rect x="96" y="70" width="14" height="8" rx="4" fill="#fff3df" transform="rotate(30 100 74)"/><circle cx="110" cy="84" r="5" fill="#fff3df"/>'); s.curve('M30 76 C46 60 70 58 88 64', '#b9702a', 2, .5); s.shine(46, 62, 12, 5); return s
@item
def chicken_heart():
    s = S(); s.shadow(64, 112, 38, 5)
    for (x, y, sc) in ((46, 66, 1.0), (80, 62, .9), (64, 88, .95)):
        s.add(f'<path d="M0 -14 C-6 -26 -26 -22 -24 -6 C-22 8 -8 16 0 26 C8 16 22 8 24 -6 C26 -22 6 -26 0 -14Z" fill="{s.rad("#9d3a3a")}" transform="translate({x} {y}) scale({sc*.78})"/>')
    return s
@item
def mozzarella():
    s = S(); s.shadow(64, 112, 38, 5)
    s.ell(64, 66, 40, 38, '#fff8ee', shine=True); s.curve('M42 54 C52 46 72 46 82 54', '#e8d7b5', 2, .6); return s
@item
def parmesan():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M14 62 L74 40 L114 58 L114 96 L54 112 L14 96Z" fill="{s.lin("#ffe08a","#e0a82e",0,0,1,1)}"/>')
    s.add('<path d="M14 62 L54 78 L114 58 L74 40Z" fill="#fff0b3"/><path d="M54 78 L54 112 L14 96 L14 62Z" fill="#d9a229"/>'); s.dots([(34,86),(64,92),(90,80),(80,98)], 2.2, '#b9801a'); return s
@item
def cheddar():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M14 76 L40 38 L112 52 L112 92 L38 106 L14 96Z" fill="{s.lin("#ffb347","#e8590c",0,0,1,1)}"/><path d="M14 76 L40 38 L112 52 L88 64Z" fill="#ffc870"/>'); s.dots([(48,82),(74,76),(92,86)], 4, '#c2410c'); return s
@item
def minas_cheese():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M18 56 L74 38 L110 54 L110 92 L52 108 L18 92Z" fill="{s.lin("#ffffff","#e9e4d6",0,0,1,1)}"/><path d="M18 56 L52 72 L110 54 L74 38Z" fill="#fffdf6"/><path d="M52 72 L52 108 L18 92 L18 56Z" fill="#e2dccb"/>'); s.dots([(32,82),(76,88),(88,70)], 1.8, '#cfc7b0'); return s
@item
def queijo_prato():
    s = S(); s.shadow(64, 114, 42, 5)
    for k, y in enumerate((94, 78, 62)): s.add(f'<path d="M20 {y} L64 {y-14} L108 {y} L64 {y+14}Z" fill="{["#f4c542","#f8d56a","#fbe28a"][k]}" stroke="#d9a229" stroke-width="1.5"/>')
    return s
@item
def provolone():
    s = S(); s.shadow(64, 114, 36, 5)
    s.add(f'<path d="M64 12 C80 12 90 24 90 40 L90 104 C90 112 82 116 72 116 L56 116 C46 116 38 112 38 104 L38 40 C38 24 48 12 64 12Z" fill="{cyl(s,"#f1c75b",.4,.3)}"/>')
    s.add('<path d="M36 44 L92 44 M36 62 L92 62 M36 80 L92 80 M36 98 L92 98" stroke="#a87a1e" stroke-width="3" opacity=".55"/>'); s.add('<circle cx="64" cy="14" r="5" fill="#a87a1e"/>'); gloss(s, 44, 28, 70); return s
@item
def gorgonzola():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M14 62 L74 40 L114 58 L114 96 L54 112 L14 96Z" fill="{s.lin("#fff6df","#e9dcb8",0,0,1,1)}"/><path d="M14 62 L54 78 L114 58 L74 40Z" fill="#fffaf0"/>')
    s.dots([(40,90),(62,96),(84,82),(94,72),(52,70),(76,56)], 3.4, '#3d5f8a'); s.dots([(40,90),(84,82)], 1.6, '#7aa6d8'); return s
@item
def brie():
    s = S(); s.shadow(64, 114, 42, 5)
    s.ell(64, 74, 46, 28, '#fff3d6', shine=False); s.add('<path d="M64 74 L64 46 A46 28 0 0 1 108 74Z" fill="#ffffff" opacity="0"/>')
    s.add(f'<ellipse cx="64" cy="64" rx="46" ry="26" fill="{s.rad("#fff8e6")}"/><path d="M64 64 L108 56 L108 70Z" fill="#ffd96e" opacity=".0"/>')
    s.add('<path d="M64 64 L110 58 A46 26 0 0 1 108 70Z" fill="#f6c453"/><path d="M18 64 L18 78 Q64 112 110 78 L110 64 Q64 96 18 64Z" fill="#f1e4c4"/>'); s.shine(40, 56, 12, 4); return s
@item
def bacon():
    s = S(); s.shadow(64, 114, 40, 5)
    for k, x in enumerate((26, 50, 74)):
        s.add(f'<path d="M{x} 20 C{x+14} 34 {x-10} 48 {x+4} 62 C{x+18} 76 {x-8} 90 {x+4} 108 L{x+22} 106 C{x+10} 88 {x+34} 76 {x+20} 62 C{x+6} 48 {x+30} 34 {x+16} 20Z" fill="{s.lin("#d4574a","#8a2a22",0,0,1,1)}"/>')
        s.add(f'<path d="M{x+6} 30 C{x+12} 44 {x-4} 56 {x+8} 72" stroke="#f6d6c4" stroke-width="4" fill="none" opacity=".8" stroke-linecap="round"/>')
    return s
@item
def turkey_breast(): return tray_pack('#f3b3a8', '#f7c9bf')
@item
def calabresa():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M16 86 C12 66 34 40 62 42 C92 44 116 62 110 84 C104 100 70 96 48 100 C30 104 18 98 16 86Z" fill="{s.rad("#b5472f")}"/>')
    s.dots([(42,70),(64,62),(86,70),(56,84),(78,86)], 3, '#ffcf8a'); s.shine(46, 58, 14, 4); return s
@item
def toscana():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M16 86 C12 66 34 40 62 42 C92 44 116 62 110 84 C104 100 70 96 48 100 C30 104 18 98 16 86Z" fill="{s.rad("#e0a07a")}"/>')
    s.dots([(42,70),(64,62),(86,70),(56,84),(78,86),(70,74)], 2.6, '#8a4a2a'); s.shine(46, 58, 14, 4); return s

# ---------- Segunda leva: cortes, peixes, laticínios, folhas ----------
def steak(c, fat='#fff1de', bone=False, w=42, h=34, rot=0, marbling=True):
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<g transform="rotate({rot} 64 70)"><path d="M{64-w} 70 C{64-w} {70-h} {64-w*.4} {70-h-6} 64 {70-h} C{64+w*.6} {70-h-4} {64+w} {70-h*.6} {64+w} 72 C{64+w} {70+h} {64+w*.4} {70+h+4} 64 {70+h} C{64-w*.6} {70+h+6} {64-w} {70+h*.6} {64-w} 70Z" fill="{s.rad(c)}"/>')
    s.add(f'<path d="M{64-w+4} 70 C{64-w+4} {70-h+6} 64 {70-h+8} {64+w*.6} {70-h+10}" stroke="{fat}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>')
    if marbling: s.add(f'<path d="M44 66 C56 60 72 64 84 60 M46 82 C58 76 74 82 86 76" stroke="{lt(c,.55)}" stroke-width="2.2" fill="none" opacity=".7"/>')
    if bone: s.add(f'<circle cx="{64+w*.45}" cy="74" r="7" fill="#fff6e8"/><circle cx="{64+w*.45}" cy="74" r="3" fill="#e8d3b5"/>')
    s.add('</g>'); return s
@item
def picanha():       return steak('#d9534f', w=44, h=30)
@item
def alcatra():       return steak('#c94a46', w=42, h=32, rot=-6)
@item
def filet_mignon():
    s = S(); s.shadow(64, 114, 36, 5)
    s.ell(64, 68, 38, 34, '#d65a52', shine=True); s.add('<ellipse cx="64" cy="68" rx="38" ry="34" fill="none" stroke="#f3b6a8" stroke-width="3" opacity=".8"/><path d="M96 58 C108 62 108 78 96 82" stroke="#9c2f29" stroke-width="3" fill="none"/>'); return s
@item
def fraldinha():     return steak('#b83f3a', w=48, h=22, rot=-14)
@item
def acem():          return steak('#a8403a', w=40, h=34, rot=8, marbling=True)
@item
def patinho():       return steak('#c4473f', w=40, h=30, rot=4, marbling=False)
@item
def cupim():         return steak('#9e3b34', w=44, h=34, bone=False)
@item
def lombo():         return steak('#f2a9a0', fat='#ffffff', w=46, h=26, marbling=False)
@item
def pernil():        return steak('#e8938a', fat='#fff4ea', w=42, h=36, bone=True)
@item
def meat():          return steak('#d24c46', bone=True, w=42, h=32, rot=-4)
@item
def salmon():
    s = S(); s.shadow(64, 114, 38, 5)
    s.add(f'<path d="M18 70 C18 46 42 34 68 38 C96 42 110 60 104 80 C98 98 64 106 40 98 C26 94 18 84 18 70Z" fill="{s.rad("#ff8a65")}"/>')
    s.add('<path d="M30 62 C50 52 78 56 96 66" stroke="#ffe0cc" stroke-width="4" fill="none" opacity=".85"/><path d="M28 78 C52 70 80 76 98 84" stroke="#ffe0cc" stroke-width="4" fill="none" opacity=".8"/><path d="M96 56 C108 60 110 74 102 84" stroke="#d6502e" stroke-width="5" fill="none"/>'); s.shine(48, 52, 12, 4); return s
@item
def fish_fillet():
    s = S(); s.shadow(64, 114, 40, 5)
    s.add(f'<path d="M14 72 C20 48 52 40 80 46 C102 50 116 62 112 74 C108 88 78 98 48 96 C28 94 12 86 14 72Z" fill="{s.rad("#fbe3cf")}"/>')
    for x in (34, 52, 70, 88): s.curve(f'M{x} 54 C{x+4} 66 {x+4} 78 {x} 90', '#e6bfa0', 2, .6)
    s.shine(40, 58, 12, 4); return s
@item
def cod_fish():
    s = S(); s.shadow(64, 114, 40, 5)
    s.add(f'<path d="M16 66 C24 44 54 36 84 42 C106 46 116 60 108 78 C98 98 56 104 34 96 C20 90 12 78 16 66Z" fill="{s.rad("#f0e6d2")}"/>')
    s.dots([(40,62),(60,56),(80,62),(50,80),(72,84),(92,76)], 2.2, '#cbbd9f'); s.add('<path d="M20 70 C30 60 40 60 46 66" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/>'); return s
@item
def fish():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M14 64 C30 36 70 34 96 58 L116 42 L112 64 L116 86 L96 70 C70 94 30 92 14 64Z" fill="{s.rad("#6fa8dc")}"/>')
    s.add('<circle cx="34" cy="60" r="5" fill="#fff"/><circle cx="33" cy="60" r="2.4" fill="#222"/><path d="M52 44 C58 60 58 70 52 84" stroke="#3d7ab8" stroke-width="2.4" fill="none" opacity=".6"/>'); s.shine(48, 48, 12, 3); return s
@item
def hotdog():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M12 80 C8 62 28 52 64 52 C100 52 120 62 116 80 C114 96 14 96 12 80Z" fill="{s.rad("#f0b869")}"/>')
    s.add(f'<path d="M16 70 C14 58 34 44 64 44 C94 44 114 58 112 70 C110 78 18 78 16 70Z" fill="{s.rad("#c0392b")}"/>')
    s.add('<path d="M30 56 C44 62 54 50 68 58 C82 66 92 52 100 58" stroke="#ffd43b" stroke-width="4" fill="none" stroke-linecap="round"/>'); return s
@item
def sausage():
    s = S(); s.shadow(64, 114, 42, 5)
    for k, y in enumerate((52, 78)):
        s.add(f'<rect x="14" y="{y-12}" width="100" height="26" rx="13" fill="{cyl(s,"#d9825b",.4,.3)}" transform="rotate({-4+k*5} 64 {y})"/>')
    s.shine(36, 48, 14, 3, -4); return s
@item
def bone():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M14 78 C14 52 40 42 66 46 C92 50 110 62 108 84 C106 100 70 104 44 100 C24 96 14 90 14 78Z" fill="{s.rad("#c9453e")}"/>')
    s.add('<path d="M30 52 L22 36 C16 34 12 40 16 46 C10 50 14 58 22 56 L36 60Z" fill="#fff4e0"/>'); s.add('<path d="M30 80 C54 74 80 78 100 86" stroke="#fff1de" stroke-width="5" fill="none" opacity=".85"/>'); return s
@item
def costelinha():
    s = S(); s.shadow(64, 114, 42, 5)
    s.add(f'<path d="M12 82 C12 52 40 38 68 40 C96 42 116 58 114 84 C112 100 70 106 42 102 C22 98 12 92 12 82Z" fill="{s.rad("#e08a80")}"/>')
    for x in (30, 50, 70, 90): s.add(f'<rect x="{x}" y="46" width="6" height="52" rx="3" fill="#fff2dd" transform="rotate(8 {x} 70)"/>')
    return s
@item
def skimmed_milk():
    s = S(); s.shadow(64, 114, 30, 5)
    s.add(f'<path d="M36 34 L92 34 L86 108 Q85 116 77 116 L51 116 Q43 116 42 108Z" fill="{cyl(s,"#eaf6ff",.4,.12)}"/><path d="M39 56 L89 56 L86 108 Q85 116 77 116 L51 116 Q43 116 42 108Z" fill="#ffffff"/><rect x="46" y="74" width="36" height="16" rx="4" fill="#4aa3f0"/>'); gloss(s, 41, 40, 60); return s
@item
def lactose_free_milk():
    s = S(); s.shadow(64, 114, 30, 5)
    s.add(f'<path d="M36 34 L92 34 L86 108 Q85 116 77 116 L51 116 Q43 116 42 108Z" fill="{cyl(s,"#eaf6ff",.4,.12)}"/><path d="M39 56 L89 56 L86 108 Q85 116 77 116 L51 116 Q43 116 42 108Z" fill="#ffffff"/><rect x="46" y="74" width="36" height="16" rx="4" fill="#2f9e44"/>'); gloss(s, 41, 40, 60); return s
@item
def soy_milk():     return carton('#f7f3e3', '#7cb342', lab='#7cb342', dot='#ffffff')
@item
def fermented_milk():
    s = S(); s.shadow(64, 116, 20, 5)
    s.add(f'<path d="M52 40 C52 32 56 30 58 26 L70 26 C72 30 76 32 76 40 L76 108 C76 114 72 118 68 118 L60 118 C56 118 52 114 52 108Z" fill="{cyl(s,"#fff7e6",.3,.2)}"/>')
    rrect(s, 56, 16, 16, 12, 3, '#e03131'); label(s, 53, 58, 22, 30, '#ffffff', '#e03131'); gloss(s, 54, 44, 50, 3); return s
@item
def yogurt():
    s = S(); s.shadow(64, 116, 30, 5)
    s.add(f'<path d="M34 46 L94 46 L86 108 Q85 116 77 116 L51 116 Q43 116 42 108Z" fill="{cyl(s,"#ffffff",.1,.2)}"/><path d="M36 52 L92 52 L90 66 L38 66Z" fill="#ff7eb3"/>')
    s.add('<ellipse cx="64" cy="46" rx="30" ry="6" fill="#ffd9e8"/><circle cx="64" cy="84" r="10" fill="#ff7eb3"/>'); gloss(s, 40, 54, 50); return s
@item
def oats():
    s = S(); s.shadow(64, 114, 40, 5)
    s.add(f'<path d="M20 64 L108 64 Q108 108 64 108 Q20 108 20 64Z" fill="{s.rad("#b7c9f0")}"/><ellipse cx="64" cy="64" rx="44" ry="12" fill="#d9a548"/>')
    s.dots([(40,62),(56,58),(72,64),(88,60),(50,68),(76,69),(64,62)], 3.4, '#f1c67a'); s.shine(36, 82, 8, 3, 30); return s
@item
def lettuce():
    s = S(); s.shadow(64, 114, 42, 5)
    for k, (cx, cy, rx, ry, c) in enumerate(((64, 76, 44, 32, '#74c043'), (50, 66, 32, 30, '#8fd45a'), (78, 66, 32, 30, '#8fd45a'), (64, 58, 26, 28, '#b5e57a'))):
        s.ell(cx, cy, rx, ry, c, shine=False)
    s.curve('M64 40 C60 60 62 80 64 98', '#4a9a24', 2.4, .5); s.curve('M44 62 C54 72 58 84 62 96', '#4a9a24', 2, .4); s.curve('M84 62 C74 72 70 84 66 96', '#4a9a24', 2, .4); s.shine(46, 54, 10, 4); return s
@item
def spinach():
    s = S(); s.shadow(64, 114, 40, 5)
    s.leaf(64, 100, 70, -90, '#2f8f3a', 26); s.leaf(64, 100, 62, -125, '#3da048', 22); s.leaf(64, 100, 62, -55, '#3da048', 22); s.add('<path d="M64 100 L64 118" stroke="#9bc53d" stroke-width="5" stroke-linecap="round"/>'); return s
@item
def chicory():
    s = S(); s.shadow(64, 114, 40, 5)
    import math
    for k in range(-3, 4):
        ang = -90 + k * 17; s.leaf(64, 104, 72 - abs(k) * 4, ang, '#6bb840' if k % 2 else '#7fcb50', 12)
    return s
@item
def cilantro():
    s = S(); s.shadow(64, 114, 36, 5)
    for k, a in enumerate((-110, -90, -70)): s.add(f'<path d="M64 112 L64 70" stroke="#4a9a24" stroke-width="3.5" stroke-linecap="round" transform="rotate({a+90} 64 112)"/>')
    for (x, y) in ((64, 40), (40, 50), (88, 50), (52, 70), (76, 70), (64, 58)): s.ell(x, y, 13, 11, '#4caf3a', shine=False)
    s.shine(58, 36, 6, 3); return s
@item
def arugula():
    s = S(); s.shadow(64, 114, 38, 5)
    for a in (-120, -98, -82, -60): s.leaf(64, 108, 78, a, '#2e7d32', 15)
    return s
@item
def watercress():
    s = S(); s.shadow(64, 114, 36, 5)
    for (x, y) in ((64, 36), (44, 48), (84, 48), (36, 70), (92, 70), (52, 70), (76, 70), (64, 58)): s.ell(x, y, 11, 10, '#388e3c', shine=False)
    s.add('<path d="M64 112 L64 60 M64 80 L44 50 M64 80 L84 50" stroke="#66bb6a" stroke-width="3" fill="none" stroke-linecap="round"/>'); return s
@item
def coconut_water():
    s = S(); s.shadow(64, 114, 36, 5)
    s.ell(64, 74, 38, 36, '#8d6e3f', shine=True); s.add('<path d="M44 40 C56 30 72 30 84 40 C76 44 52 44 44 40Z" fill="#f1e6c9"/><rect x="70" y="8" width="5" height="44" rx="2.5" fill="#e03131" transform="rotate(14 72 30)"/>'); return s

if __name__ == '__main__':
    out = '/tmp/claude-0/draw2/svg'; os.makedirs(out, exist_ok=True)
    for k, f in D2.items(): open(f'{out}/{k}.svg', 'w').write(f().svg())
    print(len(D2), 'desenhos')
