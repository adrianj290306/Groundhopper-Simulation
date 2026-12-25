from PIL import Image,ImageDraw
def icon(n,pad,f):                       # Ortsnadel mit Ball auf Petrol
    k=4;N=n*k;i=Image.new('RGB',(N,N),'#0b3f48');d=ImageDraw.Draw(i);u=lambda v:v*N*(1-2*pad)+pad*N
    d.ellipse([u(.02),u(.72),u(.98),u(1.0)],fill='#1e717c')
    R=.32;cx,cy=.5,.38;d.polygon([(u(cx-R*.86),u(cy+R*.5)),(u(cx+R*.86),u(cy+R*.5)),(u(.5),u(.92))],fill='#ff6f59');d.ellipse([u(cx-R),u(cy-R),u(cx+R),u(cy+R)],fill='#ff6f59')
    import math
    r=.2;d.ellipse([u(cx-r),u(cy-r),u(cx+r),u(cy+r)],fill='#fff')
    P=lambda q,a:(u(cx+q*math.sin(a)),u(cy-q*math.cos(a)));A=[2*math.pi*j/5 for j in range(5)]
    d.polygon([P(.08,a) for a in A],fill='#0b3f48')
    for a in A:
        d.line([P(.08,a),P(.15,a)],fill='#0b3f48',width=max(1,int(N*.012)));d.polygon([P(.145,a-.16),P(.145,a+.16),P(.2,a+.3),P(.203,a),P(.2,a-.3)],fill='#0b3f48')
    i.resize((n,n),Image.LANCZOS).save(f)
import sys;o=sys.argv[1]
icon(192,.08,o+'/icon-192.png');icon(512,.08,o+'/icon-512.png');icon(512,.2,o+'/icon-mask.png');icon(180,.1,o+'/icon-180.png')
