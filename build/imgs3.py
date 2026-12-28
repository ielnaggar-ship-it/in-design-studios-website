from PIL import Image;import sys,os
from concurrent.futures import ThreadPoolExecutor
D,O='source-photos','site/img'
G={'groppi':[1,5,2,3,9,10],'la-vista-city':[1,5,8,11,13,20],'auc':[5,4,1,2],'saudi-villa':[1,2,4,5,6],'la-vista-6':[3,1,2,4,5],'madinaty':[4,8,3,7,5,14],'el-patio-prime':[2,3,6,9,8,21],'fifth-settlement-house':[7,1,3,6,17,15],'sodic-east':[2,3,1,5,9,20],'mivida':[1,2,3],'swan-lake':[3,4,1,2],'la-vista-bay':[1,2,3,4]}
os.makedirs(O+'/g',exist_ok=True)
def one(a):
    n,k=a;im=Image.open(f'{D}/{n}-{k:02d}.webp').convert('RGB');im.thumbnail((1500,1200),Image.LANCZOS);im.save(f'{O}/g/{n}-{k:02d}.webp',quality=78,method=5)
def ring(a):
    i,n=a;im=Image.open(f'{D}/{n}.webp').convert('RGB');w,h=im.size;s=min(w,h*.8);l,t=(w-s)/2,(h-s/.8)/2
    im.crop((int(l),int(t),int(l+s),int(t+s/.8))).resize((440,550),Image.LANCZOS).save(f'{O}/ring/{i}.webp',quality=78,method=5)
import glob
for f in glob.glob(O+'/ring/*.webp'): os.remove(f)
with ThreadPoolExecutor(4) as e:
    list(e.map(one,[(n,k) for n,v in G.items() for k in v]))
    list(e.map(ring,enumerate(['madinaty-08','el-patio-prime-09','auc-05','swan-lake-04','la-vista-city-11','la-vista-bay-04','groppi-06','saudi-villa-06','fifth-settlement-house-17'])))
