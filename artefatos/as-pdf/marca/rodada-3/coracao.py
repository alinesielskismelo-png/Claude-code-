from esb import *
from esb2 import H
def G(L,R,T,B,xc,yc,xt,la=.47,ra=.47):
    """coração por limites: esquerda, direita, topo, ponta; xc,yc vinco; xt ponta; la, ra onde fica o alto de cada lobo"""
    wl=xc-L;wr=R-xc;h=B-T;s=T+h*.355; tl=xc-wl*(1-la);tr=xc+wr*(1-ra); f=lambda *p:' '.join(f'{v:.2f}' for v in p)
    return ('M'+f(xc,yc)+'C'+f(xc-wl*.13,yc-(yc-T)*.62,tl+(xc-tl)*.42,T,tl,T)+'C'+f(L+(tl-L)*.42,T,L,T+h*.155,L,s)+'C'+f(L,T+h*.6,xt-(xt-L)*.47,T+h*.77,xt,B)
     +'C'+f(xt+(R-xt)*.47,T+h*.77,R,T+h*.6,R,s)+'C'+f(R,T+h*.155,R-(R-tr)*.42,T,tr,T)+'C'+f(tr-(tr-xc)*.42,T,xc+wr*.13,yc-(yc-T)*.62,xc,yc)+'Z')
def letra(c,m=0):
    # m=0 fino (grande), m=1 reforçado (pequeno)
    F=G(3,97,8,95,50,26,50)
    I=G(21,93.2,13.5,87,51.5,39,53.5,.46,.47) if not m else G(24,89,18,82.5,52,44,54)
    return f'<path fill-rule="evenodd" d="{F}{I}" fill="{c}"/>'
def mono(f,w,A,B,fundo,sep=9,cut=(66,95),cor=(76,-118,16,.3),dx=.55):
    a,la=txt(fo(f,w),'A',A,150);s,ls=txt(fo(f,w),'S',A,150); i=f'c{f[:3]}{w}{A[1:]}'; x,y=cut; u,v,r,k=cor
    return f'<clipPath id="{i}"><path d="M-20 -200H{x}V-{y}H200V40H-20Z"/></clipPath>{a}<g transform="translate({la*dx:.1f} 34)"><g clip-path="url(#{i})"><g stroke="{fundo}" stroke-width="{sep}" stroke-linejoin="round">{s}</g>{s}</g><path transform="translate({u} {v}) rotate({r}) scale({k}) translate(-50 -50)" d="{G(3,97,8,95,50,27,50)}" fill="{B}"/></g>',la*dx+ls
