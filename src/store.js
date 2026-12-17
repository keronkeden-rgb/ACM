const S={plugins:[],info:{},docs:[],files:[],folders:[],guides:{},tpls:[],vault:'',set:{}};
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TYPES={캐릭터:'user-round',세계관:'globe',체크리스트:'list-checks',칸반:'square-kanban',문서:'file-text',로어북:'book-open',컴포넌트:'component',HTML:'code-xml'};
const ico=t=>`<i data-lucide="${TYPES[t]||'file-text'}"></i>`;
const wsort=(a,b)=>(a=='미분류')-(b=='미분류')||a.localeCompare(b);
const MDIMG=/!\[[^\]]*\]\(((?:[^()\n]|\([^()\n]*\))+)\)/;
const encSeg=s=>encodeURIComponent(s).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
const img=p=>{p=(p||'').trim().replace(/^["']|["']$/g,'');if(!p)return'';if(/^data:/.test(p))return p;if(/^(https?|file):/.test(p))return p.replace(/ /g,'%20').replace(/\(/g,'%28').replace(/\)/g,'%29');p=p.replace(/\\/g,'/');if(!/^([A-Za-z]:|\/)/.test(p))p=S.vault.replace(/\\/g,'/')+'/'+p;return'file:///'+p.replace(/^\/+/,'').split('/').map((s,i)=>i==0&&/^[A-Za-z]:$/.test(s)?s:encSeg(s)).join('/')};
function parse(f){const text=f.text.replace(/\r\n/g,'\n'),m=text.match(/^---\n([\s\S]*?)\n---\n?/),meta={};
  if(m)m[1].split('\n').forEach(l=>{const i=l.indexOf(':');if(i>0)meta[l.slice(0,i).trim()]=l.slice(i+1).trim()});
  const body=m?text.slice(m[0].length):text,fl=f.name.split('/'),base=fl.pop();let im=meta['이미지 경로']||meta['이미지']||'';const mm=im.match(/^!\[[^\]]*\]\((.*)\)\s*$/);if(mm)im=mm[1];if(im=='이미지경로입력')im='';
  const plain=body.replace(/```[\s\S]*?```/g,'');
  return{file:f.name,mtime:f.m||Date.now(),ctime:f.c||f.m||Date.now(),folder:fl.join('/'),text,fm:m?m[0]:'',meta,body,type:meta['종류']||'캐릭터',name:meta['이름']||base.replace(/\.md$/,''),gender:meta['성별']||'',zone:meta['구역']||'',img:im,
    tags:[...new Set([...(meta['태그']||'').split(/[,\s]+/).map(t=>t.replace(/^#/,'')),...[...plain.matchAll(/(?:^|\s)#([^\s#]+)/gm)].map(x=>x[1])].filter(Boolean))],
    prompts:[...body.matchAll(/```(?:image|prompt)[ \t]*([^\n]*)\n([\s\S]*?)```/g)].map(x=>({label:x[1].trim()||'기본',text:x[2].trim()})).filter(p=>p.text),
    rels:[...plain.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]\s*[:：]\s*(.+)/g)].map(x=>({to:x[1].trim(),label:x[2].trim()}))}}
async function load(){const d=await api.load();S.vault=d.vault;S.tpls=d.tpls.sort((a,b)=>a.name.localeCompare(b.name));S.docs=d.docs.map(parse);S.folders=d.folders;S.files=d.files||[];S.guides=d.guides||{};S.set=d.set||{};S.plugins=d.plugins||[]}
async function saveDoc(file,text){const c=parse({name:file,text}),i=S.docs.findIndex(x=>x.file==file),old=i>=0?S.docs[i].text:null;if(i>=0)c.ctime=S.docs[i].ctime;i<0?S.docs.push(c):S.docs[i]=c;if(typeof onDocSave=='function')onDocSave(file,text,old);await api.write('n',file,text);return c}
const folderList=()=>{const s=new Set(S.folders);S.docs.forEach(d=>{const p=d.folder.split('/').filter(Boolean);p.forEach((_,i)=>s.add(p.slice(0,i+1).join('/')))});return[...s].sort()};
const fileFor=(folder,base)=>{base=base.replace(/[\\/:*?"<>|]/g,'_').replace(/\.md$/,'').trim()||'이름 없음';let n=1,f;do{f=(folder?folder+'/':'')+base+(n>1?` (${n})`:'')+'.md';n++}while(S.docs.some(d=>d.file==f)||/(^|\/)claude\.md$/i.test(f));return f};
const loreParse=b=>b.split(/^##[ \t]*/m).slice(1).map(ch=>{const i=ch.indexOf('\n'),t=(i<0?ch:ch.slice(0,i)).trim(),rest=i<0?'':ch.slice(i+1),km=rest.match(/^키워드:[ \t]*(.*)$/m);return{title:t=='(제목 없음)'?'':t,keys:km?km[1].split(/[,，]/).map(s=>s.trim()).filter(Boolean):[],content:rest.replace(/^키워드:.*\n?/m,'').trim()}});
const loreBuild=es=>es.map(e=>`## ${e.title||'(제목 없음)'}\n키워드: ${e.keys.join(', ')}\n\n${e.content.trim()}\n`).join('\n');
const loreKeys=(e,t)=>t?e.keys.filter(k=>{const m=k.match(/^\/(.+)\/([a-z]*)$/);try{return m?new RegExp(m[1],m[2]||'i').test(t):t.toLowerCase().includes(k.toLowerCase())}catch{return false}}):[];
const loreHit=(e,t)=>loreKeys(e,t).length>0;
const chars=()=>S.docs.filter(d=>d.type=='캐릭터');
const byName=n=>S.docs.find(c=>c.name==n),byFile=f=>S.docs.find(c=>c.file==f);
const allTags=()=>[...new Set(S.docs.flatMap(c=>c.tags))].sort();
