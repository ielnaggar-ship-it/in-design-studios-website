import re,json
from PIL import Image
S='build/'
o=open('archive/site-scroll-version/index.html').read()
def cut(a,b): i=o.index(a); return o[i:o.index(b,i)+len(b)]
DOOR='M46 784V281A114 114 0 0 1 274 281V784Z'
EMB='M0 0H830V830H0Z'+DOOR+'M358 46H784V724ZM320 106V784H746Z'
import sys;sys.path.insert(0,S)
from wm import mark
L,base=mark('Outfit',.286);VB=f'viewBox="0 0 4840 {base+10:.0f}"'
WM=f'<svg class="wordmark" {VB} aria-hidden="true"><g class="letters">'+''.join(f'<path id="l{i}" style="--i:{i}" d="{d}"/>' for i,d in enumerate(L))+'</g></svg>'
WM2=f'<svg class="wordmark" {VB} aria-hidden="true"><g class="letters">'+''.join(f'<use href="#l{i}" style="--i:{i}"/>' for i in range(len(L)))+'</g></svg>'
LOGO='<svg class="logo" viewBox="0 0 830 830" aria-hidden="true"><use href="#emblem"/></svg>'
icons=re.findall(r'<li style="--i:\d"><svg viewBox="0 0 900 900"><path d="([^"]*)"',o); assert len(icons)==9
form=cut('  <form novalidate>','</form>'); hot=cut('<script type="module">','</body>')[:-7]
exec(re.search(r'^G=.*$',open(S+'imgs3.py').read(),re.M)[0])
def size(p): return Image.open(f'site/img/{p}.webp').size
def img(p,alt,x=''):
    w,h=size(p); return f'<img src="img/{p}.webp" width="{w}" height="{h}" alt="{alt}"{x}>'
N={'groppi':('Groppi',''),'la-vista-city':('La Vista City','New Capital'),'auc':('AUC','New Cairo'),'saudi-villa':('Private Villa','Saudi Arabia'),'la-vista-6':('La Vista 6','Ain Sokhna'),'madinaty':('Madinaty','East Cairo'),'el-patio-prime':('El Patio Prime','El Shorouk City'),'fifth-settlement-house':('Fifth Settlement House','New Cairo'),'sodic-east':('SODIC East','New Heliopolis'),'mivida':('Mivida','New Cairo'),'swan-lake':('Swan Lake',''),'la-vista-bay':('La Vista Bay','North Coast')}
data={k:{'name':N[k][0],'place':N[k][1],'images':[[f'img/g/{k}-{i:02d}.webp',*size(f'g/{k}-{i:02d}')] for i in G[k]]} for k in G}
P=[('groppi','groppi-01','A bright cafe with a curved marble counter, tall arched windows and blue chairs.','1/8',0,'8/5',.05),
('la-vista-city','la-vista-city-01','A white living room opening onto a long dining table, under a branching light of glass tubes.','9/13',10,'4/5',-.06),
('auc','auc-05','A bathroom with terracotta herringbone tile, a pink glass basin and white brick tile below.','2/6',3,'4/5',-.05),
('saudi-villa','saudi-villa-01','A white villa with carved timber screens beside a long pool.','7/13',12,'8/5',.05),
('la-vista-6','la-vista-6-03','A pale living room with timber beams and leaf shaped ceiling fans.','1/7',2,'8/5',.04),
('madinaty','madinaty-08','A dining table for eight seen from above, with grey tub chairs.','8/12',8,'4/5',-.07),
('el-patio-prime','el-patio-prime-03','A round dining table beside an arched doorway and an arched mirror.','2/6',0,'4/5',-.04),
('fifth-settlement-house','fifth-settlement-house-07','A roof terrace with a timber canopy, planting and stepping stones.','7/13',9,'8/5',.05),
('sodic-east','sodic-east-02','A living room in greys with dark green cushions and a large abstract painting.','1/7',3,'8/5',.04),
('mivida','mivida-01','A curved sofa in front of a grey dining area and dark kitchen.','8/13',10,'5/4',-.05),
('swan-lake','swan-lake-03','A garden room at dusk with sofas facing a fireplace under a timber canopy.','3/11',3,'16/9',.03)]
works='\n'.join(f'    <figure id="{k}" data-set="{k}" data-lag="{lag}" style="--c:{c};--t:{t}vw;--r:{r}"><a href="img/g/{f}.webp" aria-label="{N[k][0]}, open {len(G[k])} images"><span class="frame">{img("g/"+f,a," loading=lazy")}</span></a><figcaption><b>{N[k][0]}</b><span>{N[k][1]}</span></figcaption></figure>' for k,f,a,c,t,r,lag in P)
for k,f,*_ in P: assert f in [f'{k}-{i:02d}' for i in G[k]] or f'{k}'=='groppi' or k=='el-patio-prime',f
R=[('La Vista City','New Capital','la-vista-city'),('La Vista Bay','North Coast','la-vista-bay'),('La Vista Bay East','North Coast',''),('La Vista 6','Ain Sokhna','la-vista-6'),('El Patio Prime','El Shorouk City','el-patio-prime'),('Madinaty','East Cairo','madinaty'),('Mostakbal City','East Cairo',''),('Mivida','New Cairo','mivida'),('SODIC East','New Heliopolis','sodic-east'),('Villette','New Cairo',''),('Eastown','New Cairo',''),('Dyar','New Cairo','')]
rows='\n'.join('      <li>'+(f'<a href="img/g/{i}-{G[i][0]:02d}.webp" data-set="{i}">' if i else '<div>')+f'<span>{n}</span> <span>{p}</span>'+(f' <span class="go">{len(G[i])} images</span></a>' if i else '</div>')+'</li>' for n,p,i in R)
tiles=''.join(f'<li><svg viewBox="0 0 900 900"><path d="{d}"/></svg><img src="img/ring/{i}.webp" width="440" height="550" alt="" loading="lazy" draggable="false"></li>' for i,d in enumerate(icons))
h=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>IN Design Studios</title>
<meta name="claude:search" content="Website for Inspired Narratives, also IN Design Studios or INdesigns, a turnkey design and build studio in Fifth Settlement, New Cairo. Visitors enter through the doorway in the logo. Sand, stone, olive and dark brown flow into each other; a La Vista Bay drawing becomes the finished room; projects open into full screen galleries; a ring of furniture icons becomes rooms; enquiries go to WhatsApp. Also: interior design, contracting, Egypt, Groppi, AUC, Mivida, SODIC.">
<meta name="description" content="Inspired Narratives designs and builds turnkey interiors and houses from Fifth Settlement, New Cairo.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#231711">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Outfit&family=Montserrat:wght@400;500&display=swap">
<link rel="stylesheet" href="style.css">
<script>
// Motion is switched on here so nothing flashes, and off again if the main script never arrives.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {{
  document.documentElement.classList.add('live');
  setTimeout(() => window.ready || document.documentElement.classList.remove('live'), 5000);
}}
</script>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="emblem" viewBox="0 0 830 830"><path d="{EMB}"/></symbol></svg>
<a class="skip" href="#studio">Skip to the studio</a>
<header>
  <a class="mark" href="#top" aria-label="Inspired Narratives, back to top">{LOGO}<span>Inspired<br>Narratives</span></a>
  <nav aria-label="Main"><a href="#studio">Studio</a> <a href="#projects">Projects</a> <a href="#enquire">Enquire</a></nav>
</header>

<main id="top">
<section class="door" data-tone="ink">
  <div class="stage">
    <div class="view">{img('swan-lake-01','A stone villa with tall windows beside a pool at dusk.',' fetchpriority=high')}</div>
    <h1><span class="sr">Inspired Narratives</span>{WM}</h1>
    <svg class="sheet" aria-hidden="true"><g><path class="wall" d="M-90000 -90000H90000V90000H-90000Z{DOOR}"/><path class="leaf" d="{DOOR}"/><path class="emb" d="{EMB}"/></g></svg>
    <p class="step">Step into your story</p>
    <div class="intro">
      <h2 class="huge">Inspired by people, told through space</h2>
      <p>We design and build homes and interiors, from the first sketch to the keys.</p>
    </div>
  </div>
</section>

<section class="facts" id="studio" data-tone="sand">
  <p class="read lines">It began with two letters: IN. We designed spaces, but people never talked to us about walls. They told us about the table where everyone ended up, and the door they wanted to be happy to open. So we began to listen first and draw second.</p>
  <dl>
    <div><dt>Founder</dt><dd>Ibrahim El-Naggar</dd></div>
    <div><dt>Since</dt><dd>2021</dd></div>
    <div><dt>Studio</dt><dd>Fifth Settlement, New Cairo</dd></div>
    <div><dt>Services</dt><dd>Interiors, architecture, contracting, bespoke joinery</dd></div>
  </dl>
</section>
<div class="band" data-tone="sand"><div>{img('groppi-02','The Groppi bar, long and curved, with blue seats under a ribbed white canopy.',' loading=lazy')}</div></div>

<section class="turn" id="sketch" data-tone="sand">
  <h2 class="say lines">They came for a design. They gave us a story.</h2>
  <div class="track"><div class="stage">
    <div class="room">
      <canvas aria-hidden="true"></canvas>
      {img('la-vista-bay-01','A La Vista Bay living room with timber beams, woven pendant lights, a curved cream sofa and two timber armchairs.',' class=full')}
      <img class="model" src="img/la-vista-bay-01.webp" alt="">
      <img class="lens" src="img/la-vista-bay-01.webp" alt="">
    </div>
    <div class="bar"><p class="steps" aria-hidden="true"><span>Sketch</span><span>Build</span><span>Keys</span></p><p>La Vista Bay<i>, North Coast</i></p></div>
  </div></div>
  <dl class="stages" id="process">
    <div><dt>Mood boards</dt><dd>We agree how the place should feel before anything is drawn.</dd></div>
    <div><dt>Design</dt><dd>You get the full drawing set, inside and out.</dd></div>
    <div><dt>Construction</dt><dd>We build from our own drawings and run the site ourselves.</dd></div>
    <div><dt>Handover</dt><dd>You get a finished place, ready to use.</dd></div>
  </dl>
</section>

<section class="work" id="projects" data-tone="sand">
  <h2 class="huge lines">Selected projects</h2>
  <div class="grid">
{works}
  </div>
</section>

<section class="where" id="places" data-tone="stone">
  <h2 class="say lines">Where we have worked</h2>
  <div class="list">
    <ul>
{rows}
    </ul>
    <p class="note">All images are our own design visualisations. The developments themselves belong to their developers.</p>
  </div>
</section>

<section class="orbit" aria-label="Our story" data-tone="stone"><div class="stage">
  <ul class="ring" aria-hidden="true">{tiles}</ul>
  <h2 class="mid"><span>The letters stay</span> <span>The story opens</span> <span>Working since 2021</span></h2>
  <ul class="counts">
    <li><b>10 to 20</b><span>people on the team</span></li>
    <li><b>12</b><span>developments we have worked in</span></li>
    <li><b>One</b><span>studio, from sketch to keys</span></li>
  </ul>
</div></section>

<section class="enquire" id="enquire" data-tone="ink">
  <div>
    <h2 class="huge lines">Tell us your story</h2>
    <p class="quiet">Send us a few lines on WhatsApp, with your plans if you have them.</p>
  </div>
{form}
</section>

<footer data-tone="ink">
  <div class="cols">
    <a class="mark" href="#top" aria-label="Back to top">{LOGO}</a>
    <div><h3>Pages</h3><a href="#studio">Studio</a><a href="#projects">Projects</a><a href="#process">Process</a><a href="#enquire">Enquire</a></div>
    <div><h3>Contact</h3><a href="https://wa.me/201004965000" target="_blank" rel="noopener">+20 100 496 5000</a><a href="mailto:info@indesigns.co">info@indesigns.co</a><a href="https://www.instagram.com/indesigns.co/" target="_blank" rel="noopener">@indesigns.co</a></div>
    <div><h3>Address</h3><p>IN Design Studios<br>Fifth Settlement<br>New Cairo, Egypt</p></div>
  </div>
  <div class="giant">{WM2}</div>
</footer>
</main>

<dialog class="viewer" aria-label="Project images">
  <div class="strip" tabindex="0" aria-label="Images, scroll sideways"></div>
  <div class="tools"><p><b></b> <span></span></p><p class="count" aria-live="polite"></p>
    <button type="button" data-go="-1">Previous</button><button type="button" data-go="1">Next</button><button type="button" data-close>Close</button></div>
</dialog>
<div class="veil" aria-hidden="true">{LOGO}</div>
<div class="cur" aria-hidden="true"><i class="dot"></i><div class="halo"><div><span></span></div></div></div>
<div class="peek" aria-hidden="true"></div>
<script type="application/json" id="sets">{json.dumps(data,separators=(',',':'))}</script>
<script src="lenis.min.js"></script>
<script src="main.js"></script>
{hot}</body>
</html>
'''
open('site/index.html','w').write(h)
j=open('archive/site-scroll-version/main.js').read()
open('site/main.js','w').write(open(S+'motion3.js').read()+j[j.index('/* ---------- Enquiry'):])
