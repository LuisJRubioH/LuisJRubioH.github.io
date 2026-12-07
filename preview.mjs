import http from 'node:http';
import {readFile} from 'node:fs/promises';
const files={'/':'dist/index.html','/index.html':'dist/index.html','/styles.css':'dist/styles.css','/research.css':'dist/research.css','/investigacion.html':'dist/investigacion.html','/counting-integers.bib':'dist/counting-integers.bib'};
http.createServer(async(req,res)=>{const pathname=new URL(req.url,'http://localhost').pathname;const file=files[pathname];if(!file){res.writeHead(404);res.end('Not found');return;}try{const body=await readFile(file);res.writeHead(200,{'Content-Type':file.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8'});res.end(body);}catch{res.writeHead(500);res.end('Unable to load page');}}).listen(4173,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4173'));
