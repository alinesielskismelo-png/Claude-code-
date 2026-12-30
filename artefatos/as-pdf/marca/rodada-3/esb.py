import math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
CR,RO,MAR='#FBF6EE','#F2A9C0','#1E2B4D'
def bez(p,n=60):
    r=[]
    for i in range(n+1):
        t=i/n;u=1-t;r.append(tuple(u**3*p[0][k]+3*u*u*t*p[1][k]+3*u*t*t*p[2][k]+t**3*p[3][k] for k in(0,1)))
    return r
def pena(segs,fino,grosso,ang,e=1.5,ini=1,fim=1):
    """traço de pena: a espessura nasce da direção, como nas letras com serifa"""
    P=[];
    for s in segs: P+=bez(s)[(1 if P else 0):]
    L=[];R=[];n=len(P);nx,ny=math.cos(math.radians(ang)),-math.sin(math.radians(ang)); W=[]
    D=[]
    for i in range(n):
        a=P[max(0,i-1)];b=P[min(n-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];m=math.hypot(dx,dy) or 1;D.append((dx/m,dy/m));W.append(fino+(grosso-fino)*abs(dx/m*ny-dy/m*nx)**e)
    for _ in range(6): W=[(W[max(0,i-1)]+2*W[i]+W[min(n-1,i+1)])/4 for i in range(n)]
    for (x,y),(dx,dy),w in zip(P,D,W): L.append((x-dy*w/2,y+dx*w/2));R.append((x+dy*w/2,y-dx*w/2))
    return 'M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in L+R[::-1])+'Z'
def txt(f,t,c,h,esp=0,kern={}):
    F=TTFont(f);g=F.getGlyphSet();cm=F.getBestCmap();k=h/F['OS/2'].sCapHeight;x=0;d=''
    for i,ch in enumerate(t):
        n=cm[ord(ch)];p=SVGPathPen(g);g[n].draw(TransformPen(p,(k,0,0,-k,x,0)));d+=p.getCommands();x+=g[n].width*k+(esp+kern.get(t[i:i+2],0))*h/100
    return f'<path d="{d}" fill="{c}"/>',x-esp*h/100
fo=lambda n,w=400,s='normal':f'{n}/package/files/{n}-latin-{w}-{s}.woff2'
