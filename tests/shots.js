// node tests/shots.js <outdir>: scrolls the page and takes a picture at each stop
const {chromium}=require('playwright'),path=require('path');const out=process.argv[2];const {serve}=require('./serve');
(async()=>{const s=await serve(path.join(__dirname,'../site')),b=await chromium.launch();
const run=async(n,w,h,from,to,N)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log(n,'ERR',e.message));await p.goto(s.url);
if(!from){await p.waitForTimeout(350);await p.screenshot({path:`${out}/${n}-00a.png`});}
await p.waitForTimeout(3500);const H=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
for(let i=from;i<to;i++){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),H*i/(N-1));await p.waitForTimeout(1300);await p.screenshot({path:`${out}/${n}-${String(i).padStart(2,'0')}.png`})}await p.close()};
await Promise.all([run('d',1440,900,0,18,35),run('d',1440,900,18,35,35),run('m',390,844,0,14,27),run('m',390,844,14,27,27)]);await b.close();s.close()})()
