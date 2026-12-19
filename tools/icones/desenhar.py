import colorsys, json, math, os
def hx(c): c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))
def mix(c,t,a):  # a 0..1 toward t
    r=hx(c); tt=hx(t); return '#%02x%02x%02x'%tuple(round(r[i]+(tt[i]-r[i])*a) for i in range(3))
def lt(c,a=.35): return mix(c,'#ffffff',a)
def dk(c,a=.3): return mix(c,'#000000',a)
_gid=[0]
def gid(): _gid[0]+=1; return f'g{_gid[0]}'
class S:
    def __init__(s): s.defs=[]; s.body=[]
    def rad(s,c,cx=.35,cy=.3,r=.85):
        i=gid(); s.defs.append(f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}"><stop offset="0" stop-color="{lt(c,.55)}"/><stop offset=".35" stop-color="{lt(c,.12)}"/><stop offset=".75" stop-color="{c}"/><stop offset="1" stop-color="{dk(c,.38)}"/></radialGradient>'); return f'url(#{i})'
    def lin(s,c1,c2,x1=0,y1=0,x2=1,y2=1):
        i=gid(); s.defs.append(f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>'); return f'url(#{i})'
    def add(s,x): s.body.append(x)
    def shadow(s,cx=64,cy=116,rx=34,ry=6): s.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#000" opacity=".14" filter="url(#blur)"/>')
    def ell(s,cx,cy,rx,ry,c,rot=0,shine=True,cxg=.35,cyg=.3):
        t=f' transform="rotate({rot} {cx} {cy})"' if rot else ''
        s.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{s.rad(c,cxg,cyg)}"{t}/>')
        if shine: s.shine(cx-rx*.38,cy-ry*.45,rx*.32,ry*.2,rot-20)
    def path(s,d,c,rad=True,stroke=None,sw=0,extra=''):
        f=s.rad(c) if rad else c
        st=f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"' if stroke else ''
        s.add(f'<path d="{d}" fill="{f}"{st} {extra}/>')
    def shine(s,cx,cy,rx,ry,rot=-20):
        s.add(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="#fff" opacity=".55" transform="rotate({rot} {cx:.1f} {cy:.1f})"/>')
    def leaf(s,x,y,l,ang,c='#4caf3a',w=None):
        w=w or l*.38
        i=gid(); s.defs.append(f'<linearGradient id="{i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{lt(c,.35)}"/><stop offset="1" stop-color="{dk(c,.25)}"/></linearGradient>')
        s.add(f'<path d="M0 0 C{l*.25:.1f} {-w:.1f} {l*.75:.1f} {-w:.1f} {l:.1f} 0 C{l*.75:.1f} {w:.1f} {l*.25:.1f} {w:.1f} 0 0Z" fill="url(#{i})" transform="translate({x} {y}) rotate({ang})"/>')
        s.add(f'<path d="M2 0 L{l*.9:.1f} 0" stroke="{dk(c,.3)}" stroke-width="1.2" opacity=".5" fill="none" transform="translate({x} {y}) rotate({ang})"/>')
    def line(s,x1,y1,x2,y2,c,w=3,op=1): s.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" opacity="{op}"/>')
    def curve(s,d,c,w=2.5,op=.55): s.add(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" opacity="{op}"/>')
    def dots(s,pts,r,c): [s.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>') for x,y in pts]
    def svg(s): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="256" height="256"><defs><filter id="blur"><feGaussianBlur stdDeviation="3"/></filter>{"".join(s.defs)}</defs>{"".join(s.body)}</svg>'

D={}
def item(f): D[f.__name__]=f; return f

def stem(s,x,y,c='#6b8e23',h=10,ang=0): s.add(f'<rect x="{x-2.5}" y="{y-h}" width="5" height="{h}" rx="2.5" fill="{c}" transform="rotate({ang} {x} {y})"/>')

@item
def pumpkin():
    s=S(); s.shadow()
    for dx,rx in ((-26,26),(26,26),(-13,26),(13,26)): s.ell(64+dx,72,rx,38,'#f08a1c',shine=False)
    s.ell(64,72,26,40,'#f69a2a',shine=False)
    s.shine(46,52,10,6); s.curve('M64 34 C54 55 54 90 64 110','#a24d00',2.5,.4); s.curve('M40 40 C30 60 34 88 46 104','#a24d00',2.5,.35); s.curve('M88 40 C98 60 94 88 82 104','#a24d00',2.5,.35)
    stem(s,64,36,'#5d8a2b',14); return s
@item
def beet():
    s=S(); s.shadow(); s.leaf(64,36,34,-120,'#3f9b36'); s.leaf(64,36,36,-60,'#3f9b36'); s.leaf(64,36,30,-90,'#4caf3a')
    s.add('<path d="M64 108 C62 116 58 120 54 124" stroke="#8e2f55" stroke-width="3" fill="none" stroke-linecap="round"/>')
    s.ell(64,72,34,36,'#a3214f'); s.curve('M42 62 C52 54 76 54 86 62','#e9a1bd',2,.5); s.curve('M38 76 C50 68 78 68 90 76','#e9a1bd',2,.4)
    s.line(64,38,52,24,'#d12d57',4); s.line(64,38,74,24,'#d12d57',4); return s
@item
def cassava():
    s=S(); s.shadow(64,118,40,5)
    s.path('M22 92 C30 76 62 52 98 34 C108 30 114 36 108 46 C94 70 62 96 38 108 C26 114 18 102 22 92Z','#a8794a')
    s.curve('M34 90 C52 76 74 62 96 44','#6d4726',2,.5); s.curve('M42 100 C62 88 84 72 102 52','#6d4726',2,.4)
    s.add('<ellipse cx="104" cy="40" rx="8" ry="12" transform="rotate(35 104 40)" fill="#f6ecd0"/><ellipse cx="104" cy="40" rx="4" ry="7" transform="rotate(35 104 40)" fill="#fff8e6"/>'); s.shine(48,84,16,4,-35); return s
@item
def cabbage():
    s=S(); s.shadow(); s.ell(64,68,42,40,'#8ccf5a',shine=False)
    for d in ('M64 30 C40 44 36 80 52 104','M64 30 C88 44 92 80 76 104','M26 66 C44 60 60 70 64 106','M102 66 C84 60 68 70 64 106'): s.curve(d,'#3f7d22',2.5,.6)
    s.path('M30 62 C46 44 82 44 98 62 C84 54 44 54 30 62Z','#b4e27f',rad=False); s.shine(48,48,12,6); return s
@item
def red_cabbage():
    s=S(); s.shadow(); s.ell(64,68,42,40,'#8e3b9a',shine=False)
    for d in ('M64 30 C40 44 36 80 52 104','M64 30 C88 44 92 80 76 104','M26 66 C44 60 60 70 64 106','M102 66 C84 60 68 70 64 106'): s.curve(d,'#e7b5ef',2.5,.6)
    s.shine(48,48,12,6); return s
@item
def zucchini():
    s=S(); s.shadow(64,118,42,5)
    s.path('M20 98 C18 86 30 76 52 60 C74 44 94 30 104 26 C112 24 118 32 112 42 C102 62 80 84 60 98 C44 108 24 108 20 98Z','#3f9a3a')
    s.curve('M30 94 C54 78 78 56 102 36','#c9f0a0',3,.55); s.curve('M40 102 C64 88 88 66 108 46','#1f6a22',2,.4)
    s.path('M100 28 L112 22 L120 34 L110 42Z','#6bb442',rad=False); s.shine(48,84,14,4,-38); return s
@item
def chayote():
    s=S(); s.shadow()
    s.path('M64 22 C86 22 104 44 104 74 C104 98 86 112 64 112 C42 112 24 98 24 74 C24 44 42 22 64 22Z','#9bd36a')
    s.curve('M64 28 C60 52 60 82 64 108','#4d8a2a',2.5,.6); s.curve('M44 44 C38 62 40 84 50 100','#4d8a2a',2,.4); s.curve('M84 44 C90 62 88 84 78 100','#4d8a2a',2,.4)
    s.shine(46,50,10,16,-20); return s
@item
def cauliflower():
    s=S(); s.shadow(); s.leaf(64,100,56,-150,'#5aa83a',26); s.leaf(64,100,56,-30,'#5aa83a',26)
    for (x,y,r) in ((40,62,18),(64,48,20),(88,62,18),(52,78,19),(78,78,19),(64,66,18)): s.ell(x,y,r,r,'#f6efd8')
    s.add('<path d="M44 90 C52 106 76 106 84 90 C74 98 54 98 44 90Z" fill="#efe3bf"/>'); return s
@item
def okra():
    s=S(); s.shadow(64,118,40,5)
    for (x,y,ang,c) in ((50,70,-18,'#5fae3a'),(76,72,16,'#4f9c33')):
        s.add(f'<g transform="rotate({ang} {x} {y})">')
        s.path(f'M{x-12} {y-34} C{x-16} {y-6} {x-12} {y+22} {x} {y+44} C{x+12} {y+22} {x+16} {y-6} {x+12} {y-34}Z',c)
        s.curve(f'M{x-4} {y-30} C{x-6} {y} {x-3} {y+26} {x} {y+38}','#2f6d22',2,.5)
        s.add(f'<ellipse cx="{x}" cy="{y-34}" rx="13" ry="6" fill="#7fb85a"/><rect x="{x-2.5}" y="{y-46}" width="5" height="12" rx="2" fill="#4a7a2a"/></g>')
    return s
@item
def jilo():
    s=S(); s.shadow()
    for (x,y,r,c) in ((44,76,22,'#f08a3c'),(82,70,24,'#e4742a')):
        s.ell(x,y,r*.92,r,c); s.curve(f'M{x} {y-r} C{x-5} {y-8} {x-5} {y+8} {x} {y+r}','#a84e12',2,.45)
        s.add(f'<ellipse cx="{x}" cy="{y-r+2}" rx="{r*.5}" ry="5" fill="#6aa83a"/>'); stem(s,x,y-r,'#5d8a2b',8)
    return s
@item
def radish():
    s=S(); s.shadow(); s.leaf(64,40,34,-125,'#3f9b36'); s.leaf(64,40,34,-55,'#3f9b36'); s.leaf(64,40,30,-90,'#4caf3a')
    s.add('<path d="M58 96 C58 110 62 118 64 124 C66 118 70 110 70 96Z" fill="#f6efe6"/>'); s.ell(64,72,32,33,'#d9223f'); s.curve('M46 56 C56 50 70 50 82 56','#ff9aa9',2.5,.6); return s
@item
def turnip():
    s=S(); s.shadow(); s.leaf(64,36,34,-120,'#3f9b36'); s.leaf(64,36,34,-60,'#3f9b36'); s.leaf(64,36,30,-90,'#4caf3a')
    s.add('<path d="M60 100 C60 112 63 118 64 124 C65 118 68 112 68 100Z" fill="#eadfd0"/>'); s.ell(64,72,36,34,'#f8f1ea')
    s.path('M30 66 C34 46 50 38 64 38 C78 38 94 46 98 66 C84 56 44 56 30 66Z','#a24ec0',rad=False); s.shine(46,64,10,6); return s
@item
def mandioquinha():
    s=S(); s.shadow(64,118,40,5)
    for (x,y,ang,c) in ((46,70,-12,'#f1d468'),(80,74,14,'#e8c456')):
        s.add(f'<g transform="rotate({ang} {x} {y})">')
        s.path(f'M{x-16} {y-30} C{x-24} {y} {x-12} {y+30} {x} {y+42} C{x+12} {y+30} {x+24} {y} {x+16} {y-30}Z',c)
        for k in (-14,-2,10): s.curve(f'M{x-14} {y+k} C{x-6} {y+k+4} {x+6} {y+k+4} {x+14} {y+k}','#a98a1a',2,.5)
        s.add(f'<ellipse cx="{x}" cy="{y-30}" rx="16" ry="6" fill="#fff4c9"/></g>')
    return s
@item
def leek():
    s=S(); s.shadow(64,118,36,5)
    s.leaf(64,64,56,-125,'#3f9b36',14); s.leaf(64,64,56,-55,'#3f9b36',14); s.leaf(64,64,58,-90,'#58b043',14)
    s.add(f'<path d="M52 62 L76 62 L72 112 C70 118 58 118 56 112Z" fill="{s.lin("#ffffff","#d9e8c4",0,0,1,0)}"/>')
    s.curve('M64 66 L64 112','#9ec97a',2,.6); s.path('M52 62 L76 62 L74 78 L54 78Z','#9fd27a',rad=False); return s
@item
def celery():
    s=S(); s.shadow(64,118,34,5)
    for (x,ang,c) in ((40,-10,'#9ed36a'),(64,0,'#8cc757'),(88,10,'#9ed36a')):
        s.add(f'<g transform="rotate({ang} {x} 110)"><path d="M{x-8} 110 L{x-6} 44 L{x+6} 44 L{x+8} 110Z" fill="{s.lin(lt(c,.2),dk(c,.15),0,0,1,0)}"/><path d="M{x} 108 L{x} 48" stroke="{dk(c,.2)}" stroke-width="1.6" opacity=".5"/></g>')
    s.leaf(40,44,24,-120,'#4caf3a'); s.leaf(64,40,26,-90,'#4caf3a'); s.leaf(88,44,24,-60,'#4caf3a'); return s
@item
def asparagus():
    s=S(); s.shadow(64,118,34,5)
    for (x,ang) in ((42,-8),(64,0),(86,8)):
        s.add(f'<g transform="rotate({ang} {x} 112)"><path d="M{x-6} 112 L{x-5} 34 L{x+5} 34 L{x+6} 112Z" fill="{s.lin("#9ed36a","#5aa83a",0,0,1,0)}"/><path d="M{x-5} 38 C{x-8} 20 {x} 12 {x+8} 20 C{x+10} 28 {x+6} 36 {x+5} 38Z" fill="#4a8f2e"/><path d="M{x-4} 30 L{x+4} 28 M{x-3} 38 L{x+5} 36" stroke="#2f6d22" stroke-width="1.5" opacity=".5"/></g>')
    return s
@item
def heart_of_palm():
    s=S(); s.shadow(64,118,38,5)
    for (x,y,ang) in ((46,74,-12),(80,70,10)):
        s.add(f'<g transform="rotate({ang} {x} {y})"><path d="M{x-14} {y-30} L{x-13} {y+34} C{x-13} {y+42} {x+13} {y+42} {x+13} {y+34} L{x+14} {y-30}Z" fill="{s.lin("#fff6dc","#e9d6a0",0,0,1,0)}"/><ellipse cx="{x}" cy="{y-30}" rx="14" ry="6" fill="#fffaf0"/><ellipse cx="{x}" cy="{y-30}" rx="8" ry="3.4" fill="#f4e6bd"/></g>')
    return s
@item
def papaya():
    s=S(); s.shadow(64,118,40,5)
    s.path('M64 14 C90 22 104 54 100 82 C98 104 82 116 64 116 C46 116 30 104 28 82 C24 54 38 22 64 14Z','#f6a028')
    s.path('M64 30 C80 36 90 58 88 80 C86 98 76 106 64 106 C52 106 42 98 40 80 C38 58 48 36 64 30Z','#ff7a45',rad=False)
    s.dots([(56,70),(64,60),(72,70),(60,82),(68,82),(64,72),(58,92),(70,92)],4,'#2b1a12'); s.shine(40,48,6,14,10); return s
@item
def passionfruit():
    s=S(); s.shadow(); s.ell(46,74,34,34,'#7a3f98')
    s.add('<circle cx="86" cy="62" r="28" fill="#5d2e78"/><circle cx="86" cy="62" r="23" fill="#f3d54a"/><circle cx="86" cy="62" r="17" fill="#e8b422"/>')
    s.dots([(80,56),(90,54),(86,64),(78,68),(94,66),(86,74),(80,62)],3.2,'#3a2a14'); s.shine(34,56,9,5); return s
@item
def guava():
    s=S(); s.shadow(); s.ell(64,72,38,38,'#c9dc5a')
    s.curve('M40 80 C50 94 78 94 88 80','#8aa12a',2,.4); s.add('<path d="M58 36 L64 28 L70 36 L76 30 L74 40 L54 40 L52 30Z" fill="#6b8e23"/>')
    s.dots([(52,62),(78,58),(60,86),(82,78)],2,'#8aa12a'); return s
@item
def cashew():
    s=S(); s.shadow()
    s.path('M64 36 C88 36 100 58 98 80 C96 102 82 114 64 114 C46 114 32 102 30 80 C28 58 40 36 64 36Z','#f08a2a')
    s.path('M64 36 C76 36 86 44 92 56 C80 52 48 52 36 58 C42 44 52 36 64 36Z','#e63a2a',rad=False); s.shine(46,64,9,16,15)
    s.add(f'<path d="M62 38 C58 22 74 12 90 20 C98 24 94 32 88 28 C78 24 70 28 70 38Z" fill="{s.lin("#8d8d8d","#4e4e4e")}"/>'); return s
@item
def plum():
    s=S(); s.shadow(); s.ell(64,72,38,38,'#6a2a86'); s.curve('M64 36 C54 56 54 88 64 110','#2f0f45',2.5,.5)
    s.path('M52 44 C58 34 70 34 76 44 C70 40 58 40 52 44Z','#c9b0e0',rad=False); stem(s,64,36,'#5d4a2a',10); s.leaf(70,30,22,-30,'#4caf3a'); return s
@item
def persimmon():
    s=S(); s.shadow(); s.ell(64,76,40,34,'#f2791e')
    s.add('<path d="M64 44 L52 36 L58 44 L44 46 L56 50 L50 58 L62 54 L64 62 L66 54 L78 58 L72 50 L84 46 L70 44 L76 36Z" fill="#5d8a2b"/>'); return s
@item
def fig():
    s=S(); s.shadow(); 
    s.path('M64 28 C86 28 100 58 96 84 C94 104 80 114 64 114 C48 114 34 104 32 84 C28 58 42 28 64 28Z','#6a3a78')
    s.shine(46,66,8,18,12); s.curve('M64 34 C56 60 56 90 64 110','#3a1a48',2,.35); stem(s,64,30,'#6b8e23',12); return s
@item
def starfruit():
    s=S(); s.shadow()
    pts=[]
    for k in range(10):
        a=-math.pi/2+k*math.pi/5; r=46 if k%2==0 else 26; pts.append((64+r*math.cos(a),68+r*math.sin(a)))
    d='M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z'
    s.add(f'<path d="{d}" fill="{s.rad("#f4d03a")}" stroke="#f4d03a" stroke-width="8" stroke-linejoin="round"/>')
    s.add(f'<path d="{d}" fill="none" stroke="#f9e57a" stroke-width="2" opacity=".8" transform="translate(64 68) scale(.62) translate(-64 -68)" stroke-linejoin="round"/>')
    s.dots([(64,60),(76,70),(70,82),(58,82),(52,70)],2.2,'#a07d10'); return s
@item
def pitaya():
    s=S(); s.shadow(); s.ell(46,76,34,36,'#e0267a')
    for (x,y,a) in ((38,48,-60),(46,42,-90),(54,48,-120),(24,70,-170),(28,86,150),(66,70,-10)): s.leaf(x if a!=-10 else 76,y if a!=-10 else 70,16,a,'#7acb3a',5)
    s.add('<circle cx="88" cy="76" r="28" fill="#c01c66"/><circle cx="88" cy="76" r="24" fill="#fff5fa"/>'); s.dots([(80,70),(90,66),(96,76),(84,82),(92,86),(78,80),(88,76)],1.6,'#222'); s.shine(36,62,8,5); return s
@item
def soursop():
    s=S(); s.shadow(); s.path('M64 18 C92 20 108 48 104 78 C100 104 82 116 62 112 C42 108 26 90 28 62 C30 38 44 20 64 18Z','#6aa83a')
    for (x,y) in ((50,40),(70,36),(88,54),(40,60),(60,56),(80,72),(50,82),(70,96),(92,88),(38,84)): s.add(f'<path d="M{x-4} {y+3} Q{x} {y-8} {x+4} {y+3}Z" fill="#2f6d22" opacity=".65"/>')
    s.shine(46,40,10,6); stem(s,66,20,'#5d4a2a',8); return s
@item
def sugar_apple():
    s=S(); s.shadow(); s.ell(64,74,38,38,'#8cc457',shine=False)
    for r,y0 in ((0,52),(1,66),(2,80),(3,94)):
        for k in range(5 if r%2==0 else 4):
            x=(40 if r%2==0 else 50)+k*(12 if r%2==0 else 13); s.add(f'<ellipse cx="{x}" cy="{y0}" rx="7" ry="6" fill="#b7e07f" stroke="#4f8a2a" stroke-width="1.6"/>')
    s.shine(46,50,9,5); stem(s,64,38,'#5d4a2a',10); return s
@item
def jabuticaba():
    s=S(); s.shadow(); s.line(64,24,64,60,'#5d4a2a',4)
    for (x,y,r) in ((46,64,18),(82,64,18),(64,52,18),(52,90,18),(78,90,18),(64,74,18)): s.ell(x,y,r,r,'#3b1a4d')
    s.leaf(66,26,28,-30,'#4caf3a'); return s
@item
def acai():
    s=S(); s.shadow(); s.line(64,22,64,48,'#5d4a2a',4); s.line(64,40,40,56,'#5d4a2a',3); s.line(64,40,88,56,'#5d4a2a',3)
    for (x,y) in ((36,66),(54,70),(74,70),(92,66),(46,90),(64,94),(82,90),(64,76),(28,86),(100,86)): s.ell(x,y,11,11,'#3a1f5a')
    s.leaf(68,24,24,-35,'#4caf3a'); return s
@item
def acerola():
    s=S(); s.shadow()
    for (x,y,r) in ((44,78,24),(84,72,24),(62,92,20)):
        s.ell(x,y,r,r*.95,'#e8242c'); s.curve(f'M{x} {y-r+4} C{x-6} {y-6} {x-6} {y+8} {x} {y+r-4}','#9c0f18',1.8,.4); stem(s,x,y-r+3,'#5d8a2b',9)
    s.leaf(66,36,22,-40,'#4caf3a'); return s
@item
def blackberry():
    s=S(); s.shadow(); s.leaf(78,34,30,-20,'#4caf3a'); s.leaf(50,34,26,-160,'#3f9b36')
    base=[(44,52),(64,50),(84,52),(36,70),(54,70),(74,70),(92,70),(46,88),(64,88),(82,88),(56,104),(74,104)]
    for (x,y) in base: s.ell(x,y,10,10,'#2d1a44')
    return s
@item
def raspberry():
    s=S(); s.shadow(); s.leaf(76,34,28,-25,'#4caf3a'); s.leaf(52,34,24,-155,'#3f9b36')
    base=[(46,56),(64,54),(82,56),(38,72),(54,72),(74,72),(90,72),(48,90),(64,88),(80,90),(58,106),(72,106)]
    for (x,y) in base: s.ell(x,y,10,10,'#d6194a')
    return s
@item
def pomegranate():
    s=S(); s.shadow(); s.ell(48,74,36,36,'#cf2a2a')
    s.add('<path d="M36 40 L42 30 L48 38 L54 28 L58 40Z" fill="#a31e1e"/>'); s.shine(34,60,9,5)
    s.add('<circle cx="88" cy="74" r="28" fill="#f4d9c8"/><circle cx="88" cy="74" r="24" fill="#fdf1e8"/>')
    s.dots([(80,66),(90,62),(98,70),(84,76),(94,80),(80,86),(90,90),(100,86),(76,76)],5,'#d41d3a'); return s
@item
def apricot():
    s=S(); s.shadow(); s.ell(64,74,38,37,'#f7b23a'); s.add('<ellipse cx="80" cy="82" rx="22" ry="24" fill="#f0643a" opacity=".45"/>')
    s.curve('M64 38 C56 58 56 90 64 110','#a85a10',2.2,.45); stem(s,64,38,'#5d4a2a',8); s.leaf(72,36,22,-30,'#4caf3a'); s.shine(46,56,9,12,15); return s
@item
def lychee():
    s=S(); s.shadow(); s.ell(46,76,32,32,'#d9323f',shine=False)
    for (x,y) in ((34,62),(46,56),(58,66),(34,82),(48,90),(58,80),(44,72)): s.add(f'<circle cx="{x}" cy="{y}" r="2.4" fill="#f58a8f"/>')
    s.shine(34,60,8,5); stem(s,46,46,'#5d4a2a',9)
    s.add('<circle cx="88" cy="78" r="26" fill="#d9323f"/><circle cx="88" cy="78" r="21" fill="#fff7f0"/><ellipse cx="88" cy="80" rx="9" ry="12" fill="#5a2a1a"/>'); s.shine(84,70,3,5); return s
@item
def jackfruit():
    s=S(); s.shadow(64,118,40,5)
    s.path('M22 74 C22 44 52 24 82 30 C106 36 112 66 100 88 C88 108 56 116 38 104 C28 98 22 88 22 74Z','#9bb23a')
    for (x,y) in ((40,56),(56,44),(74,40),(92,54),(34,76),(52,66),(70,60),(88,72),(48,88),(66,82),(84,94),(100,76),(60,102)): s.add(f'<path d="M{x-6} {y+4} L{x} {y-8} L{x+6} {y+4}Z" fill="#6b8226" opacity=".85"/>')
    s.add('<ellipse cx="92" cy="92" rx="14" ry="10" fill="#f5c93a" transform="rotate(-30 92 92)"/>'); s.shine(44,48,10,5); return s
@item
def tamarind():
    s=S(); s.shadow(64,118,40,5)
    s.path('M18 90 C28 56 60 44 88 50 C108 54 116 70 106 76 C92 70 64 68 44 92 C36 102 18 104 18 90Z','#a56a3a')
    s.add('<path d="M30 92 C40 72 64 62 84 62 C70 70 52 80 42 96 C38 100 28 100 30 92Z" fill="#7a3f1e" opacity=".7"/>')
    s.add('<ellipse cx="104" cy="64" rx="9" ry="12" transform="rotate(40 104 64)" fill="#6b3a1e"/><ellipse cx="104" cy="64" rx="5" ry="8" transform="rotate(40 104 64)" fill="#8a5028"/>'); s.shine(58,58,14,3.6,-18); return s
@item
def cupuacu():
    s=S(); s.shadow(); s.ell(46,74,34,40,'#a6764a',rot=-10)
    s.add('<ellipse cx="88" cy="72" rx="26" ry="32" fill="#8a5a32"/><ellipse cx="88" cy="72" rx="21" ry="27" fill="#fbf2e2"/><ellipse cx="88" cy="74" rx="10" ry="14" fill="#e7d2b0"/>'); return s
@item
def cocoa():
    s=S(); s.shadow(64,118,40,5)
    s.path('M64 12 C90 24 100 60 92 88 C88 104 76 116 64 116 C52 116 40 104 36 88 C28 60 38 24 64 12Z','#f2b92e')
    for dx in (-18,-6,6,18): s.curve(f'M64 16 C{64+dx*1.6} 44 {64+dx*1.9} 84 64 112','#b5700f',2.4,.55)
    s.path('M64 12 C80 16 90 32 94 50 C82 44 46 44 34 50 C38 32 48 16 64 12Z','#e08a1e',rad=False,extra='opacity=".7"'); s.shine(44,48,7,16,8); return s
@item
def umbu():
    s=S(); s.shadow()
    for (x,y,r,c) in ((42,78,22,'#d9d04a'),(82,74,24,'#cdc83e'),(62,96,20,'#e1d95a')):
        s.ell(x,y,r,r,c); s.curve(f'M{x-r+6} {y} C{x-8} {y-6} {x+8} {y-6} {x+r-6} {y}','#8f8a1a',1.6,.4)
    s.line(62,40,44,60,'#5d4a2a',3); s.line(62,40,82,56,'#5d4a2a',3); s.leaf(66,38,24,-45,'#4caf3a'); return s
@item
def raisin():
    s=S(); s.shadow(64,116,36,5)
    for (x,y,rot) in ((42,70,-20),(72,60,15),(86,88,-10),(54,94,25),(66,78,0)):
        s.add(f'<ellipse cx="{x}" cy="{y}" rx="17" ry="11" fill="{s.rad("#6a2f3a")}" transform="rotate({rot} {x} {y})"/>')
        s.add(f'<path d="M{x-10} {y-2} Q{x} {y-6} {x+10} {y-2} M{x-9} {y+4} Q{x} {y+1} {x+9} {y+4}" stroke="#2f0f18" stroke-width="1.6" fill="none" opacity=".5" transform="rotate({rot} {x} {y})"/>')
    return s
@item
def fruit_mix():
    s=S(); s.shadow(64,118,42,5)
    s.ell(40,56,18,18,'#e8242c'); s.ell(66,46,18,18,'#f6a028'); s.ell(90,58,17,17,'#7acb3a'); s.ell(54,64,16,16,'#f4d03a'); s.ell(78,66,15,15,'#a23ac0')
    s.add(f'<path d="M14 66 L114 66 C112 96 94 112 64 112 C34 112 16 96 14 66Z" fill="{s.lin("#f3d9a8","#c9a26a")}"/><ellipse cx="64" cy="66" rx="50" ry="6" fill="#e7c68a"/>'); s.shine(36,86,10,4,-20); return s
@item
def pao_queijo():
    s=S(); s.shadow(64,118,42,5)
    for (x,y,r) in ((44,76,28),(84,68,26)):
        s.ell(x,y,r,r*.92,'#e8a840'); s.add(f'<path d="M{x-12} {y-8} Q{x} {y-18} {x+12} {y-8}" stroke="#a86a1a" stroke-width="2" fill="none" opacity=".5"/>')
        s.dots([(x-10,y+6),(x+8,y+10),(x+12,y-2)],3,'#fff0b0')
    return s
@item
def coxinha():
    s=S(); s.shadow(64,118,36,5)
    s.path('M64 14 C84 22 100 52 100 80 C100 100 84 114 64 114 C44 114 28 100 28 80 C28 52 44 22 64 14Z','#e0952c')
    s.path('M64 14 C70 16 76 20 80 26 C72 22 56 22 48 26 C52 20 58 16 64 14Z','#f2b85a',rad=False)
    s.dots([(52,60),(70,52),(64,72),(46,84),(80,80),(60,96),(76,98),(58,40)],2.4,'#b96a14'); s.shine(46,54,8,18,12); return s
@item
def empada():
    s=S(); s.shadow(64,118,42,5)
    s.add(f'<path d="M18 62 L110 62 L98 106 C96 112 32 112 30 106Z" fill="{s.lin("#f0b95a","#c78a30",0,0,0,1)}"/>')
    for k in range(9): s.line(26+k*9.5,66,32+k*8.5,104,'#a8681a',1.8,.35)
    s.ell(64,60,48,18,'#f2c26a',shine=False); s.ell(64,58,38,12,'#f7d58a',shine=False); s.curve('M40 58 L88 58 M64 50 L64 66','#b57a22',2,.45); s.shine(44,54,8,3); return s
@item
def hairnet():
    s=S(); s.shadow(64,112,40,5)
    s.path('M16 84 C14 46 38 22 64 22 C90 22 114 46 112 84 C100 76 28 76 16 84Z','#a5d8f5')
    for x in (34,46,58,70,82,94): s.curve(f'M{x} 28 C{x-4} 46 {x-4} 64 {x-2} 80','#5aa3d0',2,.5)
    s.add(f'<ellipse cx="64" cy="84" rx="50" ry="10" fill="{s.lin("#6fb8e6","#3f8fc0",0,0,0,1)}"/>'); s.shine(44,42,12,6); return s
@item
def apron():
    s=S(); s.shadow(64,118,34,5)
    s.add(f'<path d="M46 16 C46 30 82 30 82 16" stroke="#2f6fa8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M46 36 L24 30 M82 36 L104 30" stroke="#2f6fa8" stroke-width="5" stroke-linecap="round"/>')
    s.add(f'<path d="M42 34 C50 44 78 44 86 34 L96 112 C96 118 32 118 32 112Z" fill="{s.lin("#5ba8e6","#2f6fa8",0,0,1,1)}"/>')
    s.add('<rect x="46" y="72" width="36" height="24" rx="4" fill="#4a93d0"/><path d="M46 80 L82 80" stroke="#2f6fa8" stroke-width="2" opacity=".6"/>'); s.shine(48,56,6,12,10); return s

if __name__=='__main__':
    os.makedirs('/tmp/claude-0/fluent/draw/svg',exist_ok=True)
    for k,f in D.items(): open(f'/tmp/claude-0/fluent/draw/svg/{k}.svg','w').write(f().svg())
    print(len(D),'desenhos', sorted(D))
