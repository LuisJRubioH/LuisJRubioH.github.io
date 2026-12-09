"""Dependency-free checks for the generated public site."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import re,json,hashlib
root=Path(__file__).resolve().parents[1];dist=root/'dist'
restricted=set(json.loads((root/'content/restricted-hashes.json').read_text()))
for asset in dist.rglob('*'):
 if asset.is_file():assert hashlib.sha256(asset.read_bytes()).hexdigest() not in restricted,'Restricted original document found in deployment'
class Document(HTMLParser):
 def __init__(self):super().__init__();self.ids=[];self.links=[];self.images=[];self.h1=0;self.canonical=False;self.description=False
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  if tag=='h1':self.h1+=1
  if tag=='a' and 'href' in a:self.links.append(a['href'])
  if tag in ('script','img') and 'src' in a:self.links.append(a['src'])
  if tag=='link' and a.get('rel')=='stylesheet':self.links.append(a['href'])
  if tag=='link' and a.get('rel')=='canonical':self.canonical=True
  if tag=='meta' and a.get('name')=='description':self.description=True
  if tag=='img':self.images.append(a)
docs={};failures=[]
for p in dist.glob('*.html'):
 d=Document();d.feed(p.read_text(encoding='utf-8'));docs[p.name]=d
 if d.h1!=1:failures.append(f'{p.name}: expected one h1, found {d.h1}')
 if len(d.ids)!=len(set(d.ids)):failures.append(f'{p.name}: duplicate IDs')
 if not d.canonical or not d.description:failures.append(f'{p.name}: missing SEO metadata')
 for im in d.images:
  if 'alt' not in im:failures.append(f'{p.name}: image missing alt')
for name,d in docs.items():
 for link in d.links:
  u=urlsplit(link)
  if u.scheme or u.netloc:continue
  target=unquote(u.path) or name
  if not (dist/target).is_file():failures.append(f'{name}: missing {target}')
  if u.fragment and target in docs and unquote(u.fragment) not in docs[target].ids:failures.append(f'{name}: missing anchor {link}')
projects=json.loads((root/'content/projects.json').read_text(encoding='utf-8'))
assert len(projects)==8
assert hashlib.sha256((root/'content/cv.html').read_text(encoding='utf-8').encode('utf-8')).hexdigest()==(root/'content/cv-pdf.sha256').read_text().strip(),'Regenerate CV PDF after updating its source'
for p in projects:
 for key in ['context','problem','objective','source','dimensions','methods','findings','limits','skills','caption']:
  assert p[key],(p['id'],key)
main=lambda text:re.search(r'<main[^>]*>.*?</main>',text,re.S).group(0)
assert main((dist/'investigacion.html').read_text(encoding='utf-8'))==main((root/'content/research.html').read_text(encoding='utf-8')),'Mathematical research main changed'
for p in dist.glob('*.html'):
 s=p.read_text(encoding='utf-8')
 for forbidden in ['Segundo semestre de tres','SEMESTRE 2 DE 3','3\\,200 ajustes','0,233','Crack The Code','320 740 6855']:
  if forbidden in s:failures.append(f'{p.name}: forbidden/stale content {forbidden}')
if failures:raise SystemExit('\n'.join(failures))
print(f'PASS: {len(docs)} HTML pages, local files and anchors, 8 complete case records, metadata, images and preserved mathematics.')

for filename,digest in json.loads((root/"content/document-integrity.json").read_text()).items():
 assert hashlib.sha256((dist/"docs"/filename).read_bytes()).hexdigest()==digest,"Academic document altered"
registry=json.loads((dist/"documents.json").read_text(encoding="utf-8"))
assert set(registry)=={"pregrado","maestria","lms-parcial"}
assert [p["activity"] for p in projects if p.get("activity")]==[1,2,3]
assert len({p["id"] for p in projects})==8
print("PASS: authorized academic PDF integrity, reader whitelist, ordered RPubs activities and unique cases.")
