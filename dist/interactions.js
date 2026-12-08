/* Decorative progressive enhancement: destinations, labels and native link behavior remain. */
(() => {
  const paths = {
    youtube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 6 3-6 3Z"/>',
    linkedin:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 10v7m0-10v.1M11 17v-7m0 3a3 3 0 0 1 6 0v4"/>',
    github:'<path d="M9 19c-4 1-4-2-6-2m12 5v-4a3.5 3.5 0 0 0-1-2.7c3.3-.4 6.7-1.6 6.7-7A5.4 5.4 0 0 0 19.2 4a5 5 0 0 0-.1-3s-1.2-.4-4.1 1.5a14 14 0 0 0-7 0C5.1.6 3.9 1 3.9 1A5 5 0 0 0 3.8 4a5.4 5.4 0 0 0-1.5 3.8c0 5.4 3.4 6.6 6.7 7A3.5 3.5 0 0 0 8 18v4"/>',
    academic:'<path d="m2 8 10-5 10 5-10 5Z M6 10v7c4 3 8 3 12 0v-7M22 8v7"/>',
    report:'<path d="M14 3H5v18h14V8Zm0 0v5h5M8 12h8M8 16h6"/>',
    download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',
    platform:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8m-4-4v4M3 8h18"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>'
  };
  const icon = kind => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    for(const [key,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'ui-icon ui-icon--'+kind})) svg.setAttribute(key,value);
    svg.innerHTML=paths[kind];return svg;
  };
  for(const a of document.querySelectorAll('a[href]')) {
    if(a.matches('.skip,.brand,[aria-hidden=true]') || a.querySelector('img')) continue;
    const url=new URL(a.href,location.href);
    const external=/^https?:$/.test(url.protocol)&&url.origin!==location.origin;
    const action=a.matches('.button,.text-link,.actions>a,.project-links>a,.card-foot>a');
    if(action)a.classList.add('ui-action');
    if(action&&(url.hostname==='pycode-platform.vercel.app'||url.hostname==='luislevelupelo.vercel.app'))a.classList.add('ui-primary');
    let kind=a.hasAttribute('download')?'download':url.hostname==='github.com'?'github':/^(www\.)?(youtube\.com|youtu\.be)$/.test(url.hostname)?'youtube':/(^|\.)linkedin\.com$/.test(url.hostname)?'linkedin':/(arxiv\.org|uwaterloo\.ca|doi\.org)$/.test(url.hostname)?'academic':/\.pdf$/.test(url.pathname)||url.hostname==='rpubs.com'?'report':url.protocol==='mailto:'?'mail':a.classList.contains('ui-primary')?'platform':null;
    if(kind) {const target=a.matches('.notebook')?a.querySelector('h3'):a;target?.prepend(icon(kind));}
    // Wrap existing trailing arrows rather than duplicating them or changing link names.
    const last=a.lastChild;
    const text=last?.textContent||'';
    const match=text.match(/([↗→↓])\s*$/);
    let arrow;
    if(match && (last.nodeType===Node.TEXT_NODE || last.nodeType===Node.ELEMENT_NODE&&last.childNodes.length===1&&text.trim()===match[1])) {
      arrow=document.createElement('span');arrow.textContent=match[1];
      if(last.nodeType===Node.TEXT_NODE){last.textContent=text.slice(0,match.index).trimEnd();a.append(' ',arrow);}else last.replaceWith(arrow);
    } else if(external) {arrow=document.createElement('span');arrow.textContent='↗';a.append(' ',arrow);}
    if(arrow){arrow.className='ui-direction ui-direction--'+(external?'external':match?.[1]==='↓'?'download':'forward');arrow.setAttribute('aria-hidden','true');}
    if(a.closest('.header nav')&&url.pathname===location.pathname&&!url.hash)a.setAttribute('aria-current','page');
  }
})();
