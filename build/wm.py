import re,sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
def mark(font,track):  # cap height 280, letters on a floor line, drawn into a 4840 wide box
    f=TTFont(f'build/{font}.ttf');gs=f.getGlyphSet();cm=f.getBestCmap();hm=f['hmtx']
    b=BoundsPen(gs);gs[cm[ord('I')]].draw(b);cap=b.bounds[3];x=0;L=[]
    for c in 'INSPIRED NARRATIVES':
        g=cm[ord(c)]
        if c!=' ':L.append((g,x))
        x+=hm[g][0]+track*cap
    lo=BoundsPen(gs);gs[L[0][0]].draw(lo);hi=BoundsPen(gs);gs[L[-1][0]].draw(hi);x0=L[0][1]+lo.bounds[0];x1=L[-1][1]+hi.bounds[2]
    s=4700/(x1-x0);out=[]
    H=cap*s
    for i,(g,gx) in enumerate(L):
        p=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.'));gs[g].draw(TransformPen(p,(s,0,0,-s,70+(gx-x0)*s,H+10)));out.append(p.getCommands())
    return out,H+10
