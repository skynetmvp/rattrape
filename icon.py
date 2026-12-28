"""Dessine l'icône : deux coureurs sur une piste. Sans dépendance."""
import math,struct,zlib
BG,BED,ORANGE,BLUE,WHITE=(25,30,38),(44,53,66),(255,138,76),(76,157,245),(255,255,255)
def lane(x,y,m):  # distance à la piste, et part du tour depuis le bas
    r=150-m;h=70;cx=max(-h,min(h,x));d=abs(math.hypot(x-cx,y)-r);p=4*h+2*math.pi*r
    if abs(x)<=h: s=x if y>0 else h+math.pi*r+h-x
    elif x>h: s=h+r*(math.pi/2-math.atan2(y,x-h))
    else: s=3*h+math.pi*r+r*(math.atan2(y,-x-h)+math.pi/2)
    return d,(s%p)/p
def point(m,f):
    r=150-m;h=70;s=f*(4*h+2*math.pi*r)
    if s<h: return s,r
    s-=h
    if s<math.pi*r: a=math.pi/2-s/r;return h+r*math.cos(a),r*math.sin(a)
    s-=math.pi*r
    if s<2*h: return h-s,-r
    s-=2*h
    if s<math.pi*r: a=s/r-math.pi/2;return -h-r*math.cos(a),r*math.sin(a)
    return s-math.pi*r-h,r
def mix(a,b,k): k=max(0,min(1,k));return tuple(p+(q-p)*k for p,q in zip(a,b))
for n in(180,512):
    s,raw=580/n,bytearray()
    for j in range(n):
        raw.append(0)
        for i in range(n):
            x,y,c=(i+.5)*s-290,(j+.5)*s-290,BG
            for m,f,col in((0,.86,ORANGE),(62,.6,BLUE)):
                d,p=lane(x,y,m);k=(23-d)/s+.5;px,py=point(m,f);e=math.hypot(x-px,y-py)
                c=mix(c,BED,k);c=mix(c,col,k if p<=f else 0);c=mix(c,col,(23-math.hypot(x,y-150+m))/s+.5);c=mix(c,col,(34-e)/s+.5);c=mix(c,WHITE,(18-e)/s+.5)
            raw+=bytes(round(v) for v in c)
    def part(t,b): return struct.pack(">I",len(b))+t+b+struct.pack(">I",zlib.crc32(t+b))
    open(f"icon-{n}.png","wb").write(b"\x89PNG\r\n\x1a\n"+part(b"IHDR",struct.pack(">IIBBBBB",n,n,8,2,0,0,0))+part(b"IDAT",zlib.compress(bytes(raw),9))+part(b"IEND",b""))
