const http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp'};
exports.serve=root=>new Promise(r=>{const s=http.createServer((q,a)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(root,path.normalize(u));
fs.readFile(f,(e,d)=>{if(e){a.writeHead(404);return a.end()}a.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});a.end(d)})}).listen(0,'127.0.0.1',()=>r({url:`http://127.0.0.1:${s.address().port}/`,close:()=>s.close()}))});
