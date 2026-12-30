from esb import *
import math
def H(cx=50,cy=50,w=92,h=84,dip=.24,tx=0):
    # coração de contorno contínuo; tx desloca a ponta
    x=lambda u:cx+u*w/2; y=lambda v:cy-h/2+v*h
    return (f'M{cx:.2f} {y(dip):.2f}C{x(-.14):.2f} {y(.085):.2f} {x(-.33):.2f} {y(0):.2f} {x(-.53):.2f} {y(0):.2f}C{x(-.81):.2f} {y(0):.2f} {x(-1):.2f} {y(.155):.2f} {x(-1):.2f} {y(.355):.2f}C{x(-1):.2f} {y(.6):.2f} {x(-.5):.2f} {y(.76):.2f} {cx+tx:.2f} {y(1):.2f}'
      f'C{x(.5):.2f} {y(.76):.2f} {x(1):.2f} {y(.6):.2f} {x(1):.2f} {y(.355):.2f}C{x(1):.2f} {y(.155):.2f} {x(.81):.2f} {y(0):.2f} {x(.53):.2f} {y(0):.2f}C{x(.33):.2f} {y(0):.2f} {x(.14):.2f} {y(.085):.2f} {cx:.2f} {y(dip):.2f}Z')
def did(c,dx=5,dy=-1.5,w=70,h=71,rot=0,dip=.24): return f'<path fill-rule="evenodd" d="{H()}{H(50+dx,50+dy,w,h,dip)}" fill="{c}"/>'
