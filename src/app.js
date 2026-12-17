const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
let mdPane=-1,panes=[{tabs:[{t:'gallery',a:{}}],cur:0}],act=0,q='',drag=null,tt,ctx=null,dlgR=null,picked=new Set(),closed=new Set(JSON.parse(localStorage.closed||'[]'));
const toast=(m,ms=1400)=>{$('#toast').textContent=m;$('#toast').classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>$('#toast').classList.remove('on'),ms)};
/* 되돌리기/다시 실행 + 뒤로/앞으로 */
const HIST={};let histSkip=false;
const hOf=f=>HIST[f]??={s:[],i:-1};
function histPush(f,text,sel,co,old){const h=hOf(f);if(!h.s.length&&old!=null&&old!==text){h.s.push({v:old,s:0,e:0,t:0,c:false});h.i=0}
  const cur=h.s[h.i];if(cur&&cur.v===text){if(sel){cur.s=sel[0];cur.e=sel[1]}return}
  const now=Date.now(),st={v:text,s:sel?sel[0]:text.length,e:sel?sel[1]:text.length,t:now,c:!!co};h.s.length=h.i+1;
  if(co&&cur&&cur.c&&now-cur.t<700)h.s[h.i]=st;else{h.s.push(st);h.i=h.s.length-1}
  if(h.s.length>300){h.s.shift();h.i--}}
window.onDocSave=(f,t,old)=>{if(!histSkip)histPush(f,t,null,false,old);plugEvD('docSave',{file:f,text:t})};
function histMove(dir){const t=curTab();if(t?.t!='doc')return false;const f=t.a.file;flushAll();const h=hOf(f),ni=h.i+dir;
  if(ni<0||ni>=h.s.length){toast(dir<0?'더 이상 되돌릴 수 없어요':'더 이상 다시 실행할 수 없어요');return true}
  h.i=ni;const st=h.s[ni];histSkip=true;saveDoc(f,st.v);histSkip=false;
  panes.forEach((p,i)=>{const b=p.tabs[p.cur];if(b?.t!='doc'||b.a.file!=f)return;const ta=$(`.pane[data-pi="${i}"] .md-edit[data-edit]`);
    if(b.a.edit&&ta){ta.value=st.v;ta.setSelectionRange(Math.min(st.s,st.v.length),Math.min(st.e,st.v.length));ta._fit?.()}else renderPane(i)});
  toast(dir<0?'되돌리기':'다시 실행');return true}
const navPush=(pi,t,a)=>{const p=panes[pi];if(!p)return;p.nav??={s:[],i:-1};const k=t+(a.file||a.tag||a.folder||''),cur=p.nav.s[p.nav.i];if(cur&&cur.k==k)return;
  p.nav.s.length=p.nav.i+1;p.nav.s.push({k,t,a:{file:a.file,tag:a.tag,folder:a.folder}});p.nav.i=p.nav.s.length-1;if(p.nav.s.length>100){p.nav.s.shift();p.nav.i--}};
function navGo(dir){const n=panes[act]?.nav;if(!n||n.i+dir<0||n.i+dir>=n.s.length)return toast(dir<0?'이전 화면이 없어요':'다음 화면이 없어요');n.i+=dir;const e=n.s[n.i];openTab(e.t,{...e.a},act,true)}
document.addEventListener('mouseup',e=>{if(e.button==3){e.preventDefault();navGo(-1)}else if(e.button==4){e.preventDefault();navGo(1)}});
const pend={},pt={};
function queueSave(f,text){pend[f]=text;clearTimeout(pt[f]);pt[f]=setTimeout(()=>flushOne(f),500)}
function flushOne(f){if(!(f in pend))return Promise.resolve();const t=pend[f];delete pend[f];clearTimeout(pt[f]);return saveDoc(f,t).then(()=>side())}
function flushAll(){Object.keys(pend).forEach(flushOne)}
window.addEventListener('beforeunload',flushAll);
window.addEventListener('error',e=>{ERRLOG.push(e.message);toast('오류: '+e.message)});window.addEventListener('unhandledrejection',e=>{const m=e.reason?.message||String(e.reason);ERRLOG.push(m);toast('오류: '+m)});
const GCY={};
const lazy=(src,g)=>window[g]?Promise.resolve():new Promise(r=>{const s=document.createElement('script');s.src=src;s.onload=r;document.head.append(s)});
const TT={doc:b=>[ico(byFile(b.a.file)?.type),byFile(b.a.file)?.name||'?'],image:b=>['<i data-lucide="image"></i>',fileBase(b.a.file)],gallery:b=>['<i data-lucide="users"></i>',b.a.tag?'#'+b.a.tag:b.a.folder?b.a.folder.split('/').pop():'캐릭터'],graph:()=>['<i data-lucide="share-2"></i>','관계도'],prompts:()=>['<i data-lucide="image"></i>','이미지 프롬프트'],tpls:()=>['<i data-lucide="layout-template"></i>','템플릿'],tags:()=>['<i data-lucide="hash"></i>','태그'],settings:()=>['<i data-lucide="settings"></i>','설정'],plugins:()=>['<i data-lucide="puzzle"></i>','플러그인'],pview:b=>plugTT(b)};
const curTab=(i=act)=>panes[i]?.tabs[panes[i].cur];
function openTab(t,a={},pi=act,nav){pi=Math.min(pi,panes.length-1);const p=panes[pi],k=t+(a.file||a.tag||a.folder||'');let i=p.tabs.findIndex(x=>x.t+(x.a.file||x.a.tag||x.a.folder||'')==k);if(i<0){p.tabs.push({t,a});i=p.tabs.length-1}p.cur=i;act=pi;if(!nav)navPush(pi,t,a);renderPane(pi,false)}
function openSplit(file){if(panes.length<4){panes.push({tabs:[],cur:0});openTab(tabFor(file),{file},panes.length-1)}else openTab(tabFor(file),{file})}
function closeTab(i,j){const p=panes[i];p.tabs.splice(j,1);p.cur=Math.max(0,Math.min(p.cur,p.tabs.length-1));if(!p.tabs.length&&panes.length>1){panes.splice(i,1);act=Math.min(act,panes.length-1);return render()}act=i;renderPane(i,false)}
function side(){const pins=S.set.pins||[],ds=S.docs.filter(c=>!q||(c.name+c.text).toLowerCase().includes(q)),fl=assets().filter(x=>!q||fileBase(x.file).toLowerCase().includes(q)),root={c:{},docs:[],files:[]},on=curTab()?.a.file;
  const node=p=>p.split('/').filter(Boolean).reduce((n,s,i,a)=>n.c[s]??={c:{},docs:[],files:[],path:a.slice(0,i+1).join('/')},root);
  if(!q)folderList().forEach(node);ds.forEach(d=>node(d.folder).docs.push(d));fl.forEach(x=>node(fileDir(x.file)).files.push(x));
  const cnt=n=>n.docs.length+n.files.length+Object.values(n.c).reduce((s,x)=>s+cnt(x),0);
  const items=(n,d)=>n.docs.sort((a,b)=>a.name.localeCompare(b.name)).map(c=>`<div class="ci${c.file==on?' on':''}${picked.has(c.file)?' sel':''}" draggable="true" data-file="${esc(c.file)}" style="--d:${d}">${ico(c.type)}<span>${esc(c.name)}</span></div>`).join('')+n.files.sort(byBase).map(x=>`<div class="ci${x.file==on?' on':''}" draggable="true" data-asset="${esc(x.file)}" title="${esc(fileBase(x.file))}" style="--d:${d}"><i data-lucide="image"></i><span>${esc(fileBase(x.file))}</span></div>`).join('');
  const draw=(n,d)=>Object.keys(n.c).sort((a,b)=>(pins.includes(n.c[b].path)-pins.includes(n.c[a].path))||wsort(a,b)).map(k=>{const f=n.c[k];if(q&&!cnt(f))return'';return`<details ${closed.has(f.path)&&!q?'':'open'} data-w="${esc(f.path)}"><summary data-fp="${esc(f.path)}" draggable="true" style="--d:${d}"><i data-lucide="${pins.includes(f.path)?'pin':'folder'}"></i><span>${esc(k)}</span><small>${cnt(f)}</small><button class="ff" data-folder="${esc(f.path)}" title="이 폴더만 모아보기"><i data-lucide="filter"></i></button></summary>${draw(f,d+1)}${items(f,d+1)}</details>`}).join('');
  $('#tree').innerHTML=draw(root,0)+items(root,0)+'<div class="tfill" data-fp=""></div>';lucide.createIcons()}
const paneInner=(p,i)=>{const b=p.tabs[p.cur];return`<div class="tabs">${p.tabs.map((x,j)=>{const[ic,n]=TT[x.t](x);return`<div class="tab${j==p.cur?' on':''}" draggable="true" data-tab="${i}:${j}">${ic}<span>${esc(n)}</span><button class="x" data-close="${i}:${j}">&times;</button></div>`}).join('')}</div><div class="pb">${b?V[b.t](b.a):'<div class="empty">왼쪽 항목이나 탭을 여기로 끌어오세요</div>'}</div><div class="drop"></div>`};
const split=JSON.parse(localStorage.split||'{"cw":50,"rh":50}');
let sst;function saveSession(){if(S.set.restoreTabs===false||!S.docs)return;clearTimeout(sst);sst=setTimeout(()=>{const cl=a=>{const o={...a};['edit','form','base','gt','zoom'].forEach(k=>delete o[k]);return o};const session={panes:panes.map(p=>({tabs:p.tabs.map(t=>({t:t.t,a:cl(t.a)})),cur:p.cur})),act};S.set.session=session;api.setSettings({session})},500)}
function restoreSession(){const ss=S.set.session;if(S.set.restoreTabs===false||!ss?.panes?.length)return;const ps=ss.panes.slice(0,4).map(p=>({tabs:p.tabs.filter(t=>TT[t.t]&&(t.t!='doc'||byFile(t.a.file))&&(t.t!='image'||assetBy(t.a.file))).map(t=>({t:t.t,a:{...t.a}})),cur:p.cur||0})).filter(p=>p.tabs.length);if(!ps.length)return;ps.forEach(p=>p.cur=Math.min(p.cur,p.tabs.length-1));panes=ps;act=Math.min(ss.act||0,panes.length-1)}
function applySplit(){const ws=$('#ws'),n=panes.length,c=split.cw,r=split.rh;ws.style.gridTemplateColumns=n>1?`${c}fr ${100-c}fr`:'';ws.style.gridTemplateRows=n>2?`${r}fr ${100-r}fr`:'';const v=ws.querySelector('.gut.v'),h=ws.querySelector('.gut.h');if(v)v.style.left=`calc(8px + (100% - 24px) * ${c/100} + 4px)`;if(h){h.style.top=`calc(8px + (100% - 24px) * ${r/100} + 4px)`;h.style.left=n==3?`calc(8px + (100% - 24px) * ${c/100} + 8px)`:'8px';h.style.right='8px'}}
function render(){flushAll();saveSession();side();const ws=$('#ws');ws.className='n'+panes.length;ws.innerHTML=panes.map((p,i)=>`<section class="pane${i==act?' act':''}" data-pi="${i}">${paneInner(p,i)}</section>`).join('')+(panes.length>1?'<div class="gut v" data-gut="v"></div>'+(panes.length>2?'<div class="gut h" data-gut="h"></div>':''):'');applySplit();decorate()}
function renderPane(i,keep=true){flushAll();saveSession();const pe=$(`.pane[data-pi="${i}"]`);if(!pe||!panes[i])return render();const sc=keep?pe.querySelector('.pb')?.scrollTop:0;pe.innerHTML=paneInner(panes[i],i);$$('.pane').forEach((x,j)=>x.classList.toggle('act',j==act));decorate(i);if(sc)pe.querySelector('.pb').scrollTop=sc;side()}
function refreshOthers(file,skip){panes.forEach((p,i)=>{const b=p.tabs[p.cur];if(i!=skip&&b?.t=='doc'&&b.a.file==file&&!b.a.edit)renderPane(i)})}
async function decorate(only){lucide.createIcons();
  for(const[i,p]of panes.entries()){if(only!=null&&i!=only)continue;const b=p.tabs[p.cur],pe=$(`.pane[data-pi="${i}"]`);if(!b||!pe)continue;
    const toc=pe.querySelector('.toc');if(toc){const hs=[...pe.querySelectorAll('.md h2,.md h3')];toc.innerHTML=hs.length>1?'<div class="en">Index</div>'+hs.map((h,k)=>{h.id='h'+i+'_'+k;return`<a class="${h.tagName.toLowerCase()}" data-jump="${h.id}">${esc(h.textContent)}</a>`}).join(''):''}
    bindEditor(i);if(b.t=='image')bindImage(i);pe.querySelectorAll('.htmlp').forEach(hPreview);plugDecorate(pe);
    if(b.t=='graph'){const tok=b.gt=(b.gt||0)+1;await lazy('node_modules/cytoscape/dist/cytoscape.min.js','cytoscape');await new Promise(r=>requestAnimationFrame(r));const el=$(`.pane[data-pi="${i}"] .cy`);if(b.gt!==tok||curTab(i)!==b||!el)continue;try{GCY[i]?.destroy()}catch{}try{GCY[i]=drawGraph(i,b.a)}catch(e){el.innerHTML='<div class="empty">관계도를 그리지 못했어요: '+esc(e.message)+'</div>'}}
    if(pe.querySelector('.klist')){await lazy('node_modules/sortablejs/Sortable.min.js','Sortable');$(`.pane[data-pi="${i}"]`)?.querySelectorAll('.klist').forEach(l=>Sortable.create(l,{filter:'button,[contenteditable=true]',preventOnFilter:false,group:'k'+i,animation:150,ghostClass:'kghost',onEnd:()=>ksave(l.closest('.kb'))}))}}}
function startEdit(pi=act){const b=curTab(pi);if(b?.t!='doc')return;b.a.edit=1;act=pi;renderPane(pi)}
const PAIRS={'(':')','[':']','{':'}','`':'`'};
function autoPair(e,ta){if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,s=ta.selectionStart,en=ta.selectionEnd,v=ta.value,fire=()=>ta.dispatchEvent(new Event('input'));
  if(k=='Backspace'&&s==en&&PAIRS[v[s-1]]&&PAIRS[v[s-1]]==v[s]){e.preventDefault();ta.setRangeText('',s-1,s+1,'end');return fire()}
  if(k=='`'&&s==en&&v.slice(s-2,s)=='``'&&(s==2||v[s-3]=='\n')){e.preventDefault();ta.setRangeText('`\n\n```',s,en,'end');ta.selectionStart=ta.selectionEnd=s+1;return fire()}
  if(s==en&&v[s]==k&&Object.values(PAIRS).includes(k)){e.preventDefault();ta.selectionStart=ta.selectionEnd=s+1;return}
  if(PAIRS[k]){e.preventDefault();const t=v.slice(s,en);ta.setRangeText(k+t+PAIRS[k],s,en,'end');ta.selectionStart=s+1;ta.selectionEnd=s+1+t.length;fire()}}
function bindEditor(pi){const ta=document.querySelector(`.pane[data-pi="${pi}"] .md-edit[data-edit]`);if(!ta)return;const b=curTab(pi),pb=ta.closest('.pb');
  const fit=()=>{const st=pb.scrollTop;ta.style.height='auto';ta.style.height=ta.scrollHeight+'px';pb.scrollTop=st};fit();ta._fit=fit;histPush(b.a.file,ta.value,[ta.selectionStart,ta.selectionEnd],false);if(pi==act)setTimeout(()=>ta.focus({preventScroll:true}),0);
  ta.oninput=()=>{fit();histPush(b.a.file,ta.value,[ta.selectionStart,ta.selectionEnd],true);queueSave(b.a.file,ta.value)};
  ta.onblur=async()=>{queueSave(b.a.file,ta.value);await flushOne(b.a.file);if(mdPane>=0&&mdPane!=pi){refreshOthers(b.a.file,pi);return}b.a.edit=0;setTimeout(()=>{if(curTab(pi)===b)renderPane(pi);refreshOthers(b.a.file,pi)},250)};
  ta.onkeydown=e=>{if(e.key=='Escape'){mdPane=pi;ta.blur()}else autoPair(e,ta)}}
const closeModal=()=>{if(dlgR)return dlgDone(false);$('#modal').classList.remove('on')};
function ask(msg,ph,val,ok){return new Promise(r=>{dlgR=r;$('#modal').innerHTML=`<div class="dlg"><div class="shd"><b>${ph?'입력':'확인'}</b><span class="en">${ph?'Input':'Confirm'}</span></div><p style="white-space:pre-line">${esc(msg)}</p>${ph?`<input id="dlgi" placeholder="${esc(ph)}" value="${esc(val||'')}">`:''}<div class="row"><button data-dlg="0">취소</button><button class="pri${ph||ok?'':' danger'}" data-dlg="1">${ph?'확인':ok||'삭제'}</button></div></div>`;$('#modal').classList.add('on');setTimeout(()=>{const e=$('#dlgi')||$('[data-dlg="1"]');e.focus();e.select?.()},0)})}
function dlgDone(ok){const v=ok?($('#dlgi')?$('#dlgi').value.trim()||null:true):null,r=dlgR;dlgR=null;$('#modal').classList.remove('on');r&&r(v)}
/* 새 항목 */
function newDoc(name='',folder=''){const m=$('#modal');m.dataset.tpl=Math.max(0,S.tpls.findIndex(t=>t.name==S.set.defTpl));m.dataset.dirty='';m.dataset.nmode=localStorage.nmode||'form';
  m.innerHTML=`<div class="sheet"><div class="shd"><b>새 항목</b><span class="en">New Entry</span></div><div class="sbody"><div class="types">${S.tpls.map((t,i)=>`<button data-nt="${i}">${ico(parse(t).type)}${esc(t.name.replace('.md','').replace(/^\d+ /,''))}</button>`).join('')}</div>
  <div class="sform"><div class="nrow"><input id="nname" placeholder="이름 (비우면 자동 번호)" value="${esc(name)}"><select id="nfold">${['',...folderList()].map(f=>`<option value="${esc(f)}" ${f==folder?'selected':''}>${f?esc(f):'(최상위)'}</option>`).join('')}</select><button data-act="nfolder">＋ 폴더</button></div>
  <div class="mtab"><button data-nm="form">입력폼</button><button data-nm="md">마크다운</button></div><div class="fl en">Tags · 클릭해서 추가</div><div class="tagpick">${allTags().slice(0,50).map(t=>`<a class="tag" data-nttag="${esc(t)}">${esc(t)}</a>`).join('')}</div><div class="fl en">Body</div><div id="nform"></div><textarea id="sheet" spellcheck="false"></textarea></div></div>
  <div class="row"><button data-act="cancel">취소</button><button class="pri" data-act="create">만들기</button></div></div>`;
  m.classList.add('on');buildDoc();$('#nname').focus()}
function buildDoc(keep){const m=$('#modal'),t=S.tpls[+m.dataset.tpl];if(!t)return;const n=$('#nname').value.trim();let x=keep?$('#sheet').value:t.text.replace(/\r\n/g,'\n');x=x.replace(/^이름:.*$/m,'이름: '+n);
  if(!keep){const inc=n?[...new Set(S.docs.filter(d=>d.rels.some(r=>r.to==n)).map(d=>d.name))].map(x=>`- [[${x}]] : `):[];
    if(inc.length)x=/^- \[\[이름\]\] : 관계\s*$/m.test(x)?x.replace(/^- \[\[이름\]\] : 관계\s*$/m,inc.join('\n')):x.trimEnd()+'\n\n## 관계\n'+inc.join('\n')+'\n'}
  $('#sheet').value=x;$$('[data-nt]').forEach((b,j)=>b.classList.toggle('on',j==+m.dataset.tpl));refreshNform()}
function refreshNform(){const m=$('#modal');$$('[data-nm]').forEach(b=>b.classList.toggle('on',b.dataset.nm==m.dataset.nmode));$('#nform').innerHTML=m.dataset.nmode=='form'?formHtml($('#sheet').value,{noname:1,notags:1}):''}
function toggleTag(t){const ta=$('#sheet'),m=ta.value.match(/^태그:(.*)$/m);if(!m)return;let l=m[1].split(/[,\s]+/).map(x=>x.replace(/^#/,'')).filter(Boolean);l=l.includes(t)?l.filter(x=>x!=t):[...l,t];ta.value=ta.value.replace(/^태그:.*$/m,'태그: '+l.join(', '));$$('[data-nttag]').forEach(a=>a.classList.toggle('on',l.includes(a.dataset.nttag)))}
async function createDoc(){let text=$('#sheet').value,n=$('#nname').value.trim();const ty=parse({name:'',text}).type;if(!n)n=ty+(S.docs.filter(d=>d.type==ty).length+1);text=text.replace(/^이름:.*$/m,'이름: '+n);
  const c=await saveDoc(fileFor($('#nfold').value,n),text);closeModal();openTab('doc',{file:c.file});refreshGraphs()}
const refreshGraphs=()=>panes.forEach((p,i)=>{if(p.tabs[p.cur]?.t=='graph'&&i!=act)renderPane(i)});
async function mkFolder(parent,name){const p=(parent?parent+'/':'')+name.replace(/[\\/:*?"<>|]/g,'_').trim();await api.mkdir(p);if(!S.folders.includes(p))S.folders.push(p);return p}
function quick(){$('#modal').innerHTML=`<div class="qs"><input id="qsi" placeholder="문서 이름으로 이동… (↑↓ Enter)"><div id="qsl"></div></div>`;$('#modal').classList.add('on');const inp=$('#qsi');let k=0;
  const draw=()=>{const v=inp.value.toLowerCase(),l=S.docs.filter(d=>d.name.toLowerCase().includes(v)).slice(0,30);k=Math.min(k,Math.max(0,l.length-1));$('#qsl').innerHTML=l.map((d,j)=>`<a class="${j==k?'sel':''}" data-file="${esc(d.file)}">${ico(d.type)}${esc(d.name)}<small>${esc(d.folder)}</small></a>`).join('');lucide.createIcons();return l};
  inp.oninput=()=>{k=0;draw()};inp.onkeydown=e=>{const l=draw();if(e.key=='ArrowDown')k++;else if(e.key=='ArrowUp')k=Math.max(0,k-1);else if(e.key=='Enter'&&l[k]){closeModal();openTab('doc',{file:l[k].file});return}else return;e.preventDefault();draw()};draw();inp.focus()}
/* 메뉴 */
function showMenu(x,y,items,c){ctx=c;const m=$('#menu');m.innerHTML=items.map(a=>a?`<a data-cm="${a[0]}" class="${a[3]||''}"><i data-lucide="${a[1]}"></i>${a[2]}</a>`:'<hr>').join('');m.classList.add('on');m.style.left=Math.min(x,innerWidth-230)+'px';m.style.top=Math.min(y,innerHeight-items.length*34-24)+'px';lucide.createIcons()}
async function delFiles(fs){if(!await ask(fs.length>1?`선택한 ${fs.length}개 항목을 삭제할까요?`:`'${byFile(fs[0])?.name}'을(를) 삭제할까요?`))return;
  for(const f of fs)await api.remove(f);S.docs=S.docs.filter(d=>!fs.includes(d.file));picked.clear();panes.forEach(p=>{p.tabs=p.tabs.filter(x=>!fs.includes(x.a.file));p.cur=Math.max(0,Math.min(p.cur,p.tabs.length-1))});panes=panes.filter((p,i)=>p.tabs.length||panes.length==1);act=0;render()}
async function menuAct(k){const c=ctx||{};$('#menu').classList.remove('on');const f=c.file,d=byFile(f);
  if(k=='imglink'){await navigator.clipboard.writeText(`![](notes/${f})`);toast('문서용 링크를 복사했어요')}
  if(k=='open')openTab(tabFor(f),{file:f});if(k=='split')openSplit(f);if(k=='reveal')api.reveal(f);if(k=='revealf'&&c.folder)api.reveal(c.folder);if(k=='cimport')claudeImport(c.folder||'');if(k=='bundle'){const t=bundleText(c.folder||'');await navigator.clipboard.writeText(t);toast(`Claude용 묶음 ${t.length.toLocaleString()}자를 복사했어요`)}if(k=='pin'&&c.folder){const ps=S.set.pins||[];await setS({pins:ps.includes(c.folder)?ps.filter(x=>x!=c.folder):[...ps,c.folder]});side()}if(k=='rename')renameDoc(f);if(k=='renamef'&&c.folder)renameFolder(c.folder);
  if(k=='edit'){openTab('doc',{file:f});startEdit()}
  if(k=='dup'){const n=await saveDoc(fileFor(d.folder,d.name+' 복사본'),d.text.replace(/^이름:.*$/m,`이름: ${d.name} 복사본`));side();openTab('doc',{file:n.file})}
  if(k=='del')delFiles([f]);if(k=='delsel')delFiles([...picked]);
  if(k=='new')newDoc('',c.folder||'');
  if(k=='newfolder'){const n=await ask('새 폴더 이름'+(c.folder?` (${c.folder} 안에 만들어요)`:''),'예: 헌터물');if(n){await mkFolder(c.folder||'',n);side();lucide.createIcons()}}
  if(k=='rmf'&&c.folder){if(await ask(`'${c.folder}' 폴더를 삭제할까요? (비어있을 때만 삭제돼요)`)){if(await api.rmdir(c.folder)){S.folders=S.folders.filter(x=>x!=c.folder&&!x.startsWith(c.folder+'/'));side();lucide.createIcons()}else toast(S.files.some(x=>inF({folder:fileDir(x.file)},c.folder)&&!extOn(extKey(x.file)))?'폴더가 비어있지 않아요 (목록에서 숨긴 이미지가 있어요)':'폴더가 비어있지 않아요')}}}
async function renameDoc(f){const c=byFile(f),n=await ask('새 이름','이름',c.name);if(!n||n==c.name)return;const old=c.name,t=setFm(c.fm||'---\n---\n','이름',n)+c.body,nf=fileFor(c.folder,n);
  await saveDoc(f,t);if(nf!=f){await api.move(f,nf);panes.forEach(p=>p.tabs.forEach(x=>{if(x.a.file==f)x.a.file=nf}));const i=S.docs.findIndex(d=>d.file==f);S.docs[i]=parse({name:nf,text:t})}
  const re=new RegExp('\\[\\['+rx(old)+'(?=[\\]|])','g');for(const d of[...S.docs]){const nt=d.text.replace(re,'[['+n);if(nt!=d.text)await saveDoc(d.file,nt)}render();toast('이름을 변경했어요')}
/* 폴더가 바뀌면 안의 이미지 경로와 열린 이미지 탭도 따라가요 */
function remapFiles(ch){S.files.forEach(x=>{const d=fileDir(x.file),nd=ch(d);if(nd==d)return;const of=x.file;x.file=nd+'/'+fileBase(of);panes.forEach(pn=>pn.tabs.forEach(t=>{if(t.a.file==of)t.a.file=x.file}))})}
async function renameFolder(p){const old=p.split('/').pop(),n=await ask('새 폴더 이름','폴더 이름',old);if(!n||n==old)return;const base=p.includes('/')?p.slice(0,p.lastIndexOf('/')+1):'',np=base+n.replace(/[\\/:*?"<>|]/g,'_').trim(),ch=s=>s==p?np:s.startsWith(p+'/')?np+s.slice(p.length):s;
  try{await api.renameDir(p,np)}catch{return toast('이름을 바꿀 수 없어요 (같은 이름의 폴더가 있거나 사용 중이에요)')}
  S.docs.forEach(d=>{if(ch(d.folder)!=d.folder){const of=d.file;d.folder=ch(d.folder);d.file=d.folder+'/'+of.split('/').pop();panes.forEach(pn=>pn.tabs.forEach(t=>{if(t.a.file==of)t.a.file=d.file}))}});
  remapFiles(ch);S.folders=S.folders.map(ch);const g={};for(const k in S.guides)g[ch(k)]=S.guides[k];S.guides=g;closed=new Set([...closed].map(ch));localStorage.closed=JSON.stringify([...closed]);
  panes.forEach(pn=>pn.tabs.forEach(t=>{if(t.a.folder)t.a.folder=ch(t.a.folder)}));render();toast('폴더 이름을 변경했어요')}
const okFolderTarget=(src,dest)=>dest!==src&&!dest.startsWith(src+'/')&&dest!==(src.includes('/')?src.slice(0,src.lastIndexOf('/')):'');
function remapFolders(ch){remapFiles(ch);S.docs.forEach(d=>{if(ch(d.folder)!=d.folder){const of=d.file;d.folder=ch(d.folder);d.file=d.folder+'/'+of.split('/').pop();panes.forEach(pn=>pn.tabs.forEach(t=>{if(t.a.file==of)t.a.file=d.file}))}});S.folders=S.folders.map(ch);const g={};for(const k in S.guides)g[ch(k)]=S.guides[k];S.guides=g;closed=new Set([...closed].map(ch));localStorage.closed=JSON.stringify([...closed]);panes.forEach(pn=>pn.tabs.forEach(t=>{if(t.a.folder)t.a.folder=ch(t.a.folder)}));setS({pins:(S.set.pins||[]).map(ch)});render()}
async function moveFolder(src,dest){const base=src.split('/').pop(),np=dest?dest+'/'+base:base;if(np==src||!okFolderTarget(src,dest))return;if(folderList().includes(np))return toast('옮길 곳에 같은 이름의 폴더가 이미 있어요');flushAll();
  try{await api.renameDir(src,np)}catch{return toast('폴더를 옮길 수 없어요 (사용 중이거나 권한 문제일 수 있어요)')}
  remapFolders(s=>s==src?np:s.startsWith(src+'/')?np+s.slice(src.length):s);toast(`'${base}' 폴더를 ${dest||'최상위'}(으)로 옮겼어요`)}
async function moveDocs(fs,folder){let n=0;for(const f of fs){const c=byFile(f);if(!c||c.folder==folder)continue;const nf=fileFor(folder,f.split('/').pop());await api.move(f,nf);panes.forEach(p=>p.tabs.forEach(t=>{if(t.a.file==f)t.a.file=nf}));Object.assign(c,{file:nf,folder});n++}picked.clear();side();lucide.createIcons();if(n){toast(`${n}개 이동 → ${folder||'최상위'}`);refreshGraphs()}}
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
async function addRel(a,b,pi){const label=await ask(`${a} → ${b} 관계를 입력하세요`,'예: 소꿉친구');if(!label)return;const c=byName(a);let t=c.text.trimEnd();
  t=/^## 관계/m.test(t)?t.replace(/(^## 관계[^\n]*\n)/m,`$1- [[${b}]] : ${label}\n`):t+`\n\n## 관계\n- [[${b}]] : ${label}`;await saveDoc(c.file,t+'\n');renderPane(pi);refreshOthers(c.file,pi);toast('관계를 추가했어요')}
async function delRel(a,b,l,pi){const c=byName(a),re=new RegExp(`^[ \\t]*[-*][ \\t]*\\[\\[${rx(b)}(?:\\|[^\\]]*)?\\]\\][ \\t]*[:：][ \\t]*${rx(l)}[ \\t]*\\n?`,'m');if(!re.test(c.text))return toast('원문에서 해당 줄을 찾지 못했어요');await saveDoc(c.file,c.text.replace(re,''));renderPane(pi);refreshOthers(c.file,pi);toast('관계를 삭제했어요')}
let jsxLibCache;
function loreRead(r){return[...r.querySelectorAll('.lcard')].map(c=>({title:c.querySelector('[data-lf=title]').value.trim(),keys:c.querySelector('[data-lf=keys]').value.split(/[,，]/).map(s=>s.trim()).filter(Boolean),content:c.querySelector('[data-lf=content]').value}))}
function loreSave(r){const f=r.dataset.lore,c=byFile(f);queueSave(f,c.fm+loreBuild(loreRead(r)))}
function loreRun(r){const t=r.querySelector('[data-ltest]').value,es=loreRead(r),res=r.querySelector('.lres'),hs=es.map(e=>({e,k:loreKeys(e,t)})).filter(x=>x.k.length);r.querySelectorAll('.lcard').forEach((el,i)=>el.classList.toggle('hit',loreKeys(es[i],t).length>0));res.hidden=!t;
  res.innerHTML=t?(hs.length?`<div class="en">${hs.length}개 항목 작동</div>`+hs.map(x=>`<div class="lhit"><b>${esc(x.e.title||'(제목 없음)')}</b><span class="kws">${x.k.map(k=>`<span class="kw">${esc(k)}</span>`).join('')}</span></div>`).join(''):'<div class="mu">작동하는 항목이 없어요</div>'):''}
const csvDef={presets:{'기본':{cols:'제목=title\n키워드=keywords\n내용=content',delim:','}},last:'기본'};
function csvDialog(file){const cs=S.set.csv||csvDef,m=$('#modal');m.dataset.csv=file;
  m.innerHTML=`<div class="dlg wide"><div class="shd"><b>CSV 내보내기</b><span class="en">Export</span></div><div class="cbody"><label>프리셋 (사이트별 규격)</label><div class="nrow"><select id="cpre">${Object.keys(cs.presets).map(k=>`<option ${k==cs.last?'selected':''}>${esc(k)}</option>`).join('')}</select><input id="cname" placeholder="새 프리셋 이름"><button data-act="csave">저장</button><button data-act="cdel">삭제</button></div>
  <label>열 설정 — 한 줄에 하나, 헤더=필드 (필드: title, keywords, content, order, enabled)</label><textarea id="ccols" rows="6"></textarea><label>키워드 구분자</label><input id="cdelim"></div><div class="row"><button data-act="cancel">닫기</button><button class="pri" data-act="cexport">내보내기</button></div></div>`;m.classList.add('on');csvLoad()}
function csvLoad(){const cs=S.set.csv||csvDef,p=cs.presets[$('#cpre').value]||csvDef.presets['기본'];$('#ccols').value=p.cols;$('#cdelim').value=p.delim}
async function csvSave(){const cs=structuredClone(S.set.csv||csvDef),n=$('#cname').value.trim()||$('#cpre').value;cs.presets[n]={cols:$('#ccols').value,delim:$('#cdelim').value||','};cs.last=n;await setS({csv:cs});csvDialog($('#modal').dataset.csv);$('#cpre').value=n;csvLoad();toast('프리셋을 저장했어요')}
async function csvDel(){const cs=structuredClone(S.set.csv||csvDef),n=$('#cpre').value;if(Object.keys(cs.presets).length<2)return toast('프리셋이 하나는 있어야 해요');delete cs.presets[n];cs.last=Object.keys(cs.presets)[0];await setS({csv:cs});csvDialog($('#modal').dataset.csv)}
async function csvExport(){const c=byFile($('#modal').dataset.csv),dl=$('#cdelim').value||',',cell=v=>`"${String(v??'').replace(/"/g,'""')}"`,es=loreParse(c.body),cl=$('#ccols').value.split('\n').map(l=>l.split('=')).filter(x=>x[0]?.trim());
  const f=(e,i,k)=>k=='title'?e.title:k=='keywords'?e.keys.join(dl):k=='content'?e.content:k=='order'?i+1:k=='enabled'?'true':'';
  const text=[cl.map(x=>cell(x[0].trim())).join(','),...es.map((e,i)=>cl.map(x=>cell(f(e,i,(x[1]||'').trim()))).join(','))].join('\r\n');
  if(await api.saveCsv(c.name,text)){toast('CSV를 저장했어요');const cs=structuredClone(S.set.csv||csvDef);cs.last=$('#cpre').value;setS({csv:cs})}}
function ksave(kb){const c=byFile(kb.dataset.kb),cols=[...kb.querySelectorAll('.kcol')].filter(x=>x.querySelector('[data-kt]'));
  const body=cols.map(x=>`## ${x.querySelector('[data-kt]').textContent.trim()}\n`+[...x.querySelectorAll('.kcard span')].map(s=>`- ${s.textContent.trim()}`).filter(s=>s!='- ').join('\n')).join('\n\n')+'\n';
  cols.forEach(x=>x.querySelector('small').textContent=x.querySelectorAll('.kcard').length);return saveDoc(c.file,c.fm+body)}
function applySet(){const s=S.set,h=document.documentElement;h.dataset.theme=s.theme||'dark';if(s.sideW&&$('#side'))$('#side').style.width=s.sideW+'px';s.accent?h.style.setProperty('--ac',s.accent):h.style.removeProperty('--ac');document.body.style.fontSize=(s.font||14)+'px';const f=s.ffc||s.ff;f?h.style.setProperty('--bf',`"${f}","IBM Plex Sans KR","Malgun Gothic",sans-serif`):h.style.removeProperty('--bf')}
async function setS(o){Object.assign(S.set,o);applySet();await api.setSettings(o)}
/* 이벤트 */
document.addEventListener('toggle',e=>{const d=e.target;if(d.matches?.('#tree details')){d.open?closed.delete(d.dataset.w):closed.add(d.dataset.w);localStorage.closed=JSON.stringify([...closed])}},true);
let gutDrag=null;
document.addEventListener('mousemove',e=>{if(!gutDrag)return;const r=$('#ws').getBoundingClientRect();if(gutDrag=='v')split.cw=Math.min(85,Math.max(15,(e.clientX-r.left-8)/(r.width-24)*100));else split.rh=Math.min(85,Math.max(15,(e.clientY-r.top-8)/(r.height-24)*100));applySplit()});
document.addEventListener('mouseup',()=>{if(!gutDrag)return;gutDrag=null;document.body.classList.remove('resizing');$$('.gut.on').forEach(g=>g.classList.remove('on'));localStorage.split=JSON.stringify(split);Object.values(GCY).forEach(c=>{try{c.resize()}catch{}})});
document.addEventListener('mousedown',e=>{const g=e.target.closest?.('.gut');if(g){e.preventDefault();gutDrag=g.dataset.gut;document.body.classList.add('resizing');g.classList.add('on');return}mdPane=+(e.target.closest('.pane')?.dataset.pi??-1);if(e.button==1)e.preventDefault();if(!e.target.closest('#menu'))$('#menu').classList.remove('on')});
document.addEventListener('auxclick',e=>{if(e.button!=1)return;const t=e.target.closest('[data-tab]');if(t){const[i,j]=t.dataset.tab.split(':').map(Number);closeTab(i,j)}else{const f=e.target.closest('[data-file],[data-asset]');if(f)openSplit(f.dataset.file||f.dataset.asset)}});
document.addEventListener('contextmenu',e=>{const t=e.target,tab=t.closest('[data-tab]'),ci=t.closest('.ci,.card'),fs=t.closest('#tree summary'),tr=t.closest('#tree');if(!(tab||ci||fs||tr))return;e.preventDefault();
  const f=tab?(()=>{const[i,j]=tab.dataset.tab.split(':');return panes[i].tabs[j].a.file})():ci?.dataset.file;
  const af=ci?.dataset.asset||(f&&isAsset(f)?f:'');
  if(af)return showMenu(e.clientX,e.clientY,[['open','image','열기'],['split','columns-2','오른쪽 분할로 열기'],['imglink','link','문서용 링크 복사'],['reveal','folder-open','탐색기에서 보기']],{file:af});
  if(f){if(ci&&!picked.has(f)&&picked.size){picked.clear();side();lucide.createIcons()}const many=picked.size>1&&picked.has(f);
    showMenu(e.clientX,e.clientY,[['open','file','열기'],['split','columns-2','오른쪽 분할로 열기'],['edit','pencil','원문 편집'],['rename','pencil-line','이름 변경'],['dup','copy','복제'],['reveal','folder-open','탐색기에서 보기'],0,many?['delsel','trash-2',`선택한 ${picked.size}개 삭제`,'dg']:['del','trash-2','삭제','dg']],{file:f})}
  else{const fp=fs?fs.dataset.fp:'';showMenu(e.clientX,e.clientY,[['new','file-plus',fp?'이 폴더에 새 항목':'새 항목'],['newfolder','folder-plus',fp?'하위 폴더 만들기':'새 폴더'],['bundle','clipboard-copy','Claude용 묶음 복사'],['cimport','clipboard-paste','Claude 답변 가져오기'],...(fp?[0,['pin','pin',(S.set.pins||[]).includes(fp)?'폴더 고정 해제':'폴더 고정'],['renamef','pencil-line','폴더 이름 변경'],['revealf','folder-open','탐색기에서 열기'],['rmf','trash-2','폴더 삭제','dg']]:[])],{folder:fp})}});
document.addEventListener('click',async e=>{const t=e.target,pe=t.closest('.pane');
  if(pe&&+pe.dataset.pi!=act){act=+pe.dataset.pi;$$('.pane').forEach(p=>p.classList.toggle('act',p==pe))}
  if(t.matches('input[data-ck]')){t.closest('li')?.classList.toggle('done',t.checked);const c=byFile(t.closest('.md-view').dataset.doc);let n=-1;const k=+t.dataset.ck;await saveDoc(c.file,c.text.replace(/^(\s*[-*] )\[( |x)\]/gm,(m,a,b)=>++n==k?a+(b==' '?'[x]':'[ ]'):m));return}
  if(t.id=='modal'){if(t.querySelector('.sheet'))return;return closeModal()}
  const d=t.closest('[data-fjump],[data-fup],[data-fdn],[data-ins],[data-fsegdel],[data-tb],[data-tblink],[data-tcimg],[data-tcimgdel],[data-iloc],[data-fnref],[data-fnback],[data-cp1],[data-cfmt],[data-zc],[data-fb],[data-ltoggle],[data-fadd],[data-frowdel],[data-frdel],[data-fsecdel],[data-fsecadd],[data-pickimg],[data-ftag],[data-lcopy],[data-nm],[data-set],[data-win],[data-dlg],[data-close],[data-tab],[data-cm],[data-jump],[data-char],[data-file],[data-asset],[data-stab],[data-iva],[data-tag],[data-folder],[data-act],[data-nt],[data-nttag],[data-ti],[data-kdel],[data-kedit],[data-kcdel],[data-ldel],.cp,a[href]');
  if(!d){const art=t.closest('.md-view');if(art&&(t.closest('.md')||t.closest('.edt'))&&!['칸반','로어북'].includes(byFile(art.dataset.doc)?.type)&&!getSelection().toString())startEdit(+art.closest('.pane').dataset.pi);return}
  const s=d.dataset;
  if(s.set!=null){const[k,v]=s.set.split(/:(.*)/);await setS({[k]:v});return render()}
  if(s.win)return api.win(s.win);if(s.dlg!=null)return dlgDone(s.dlg=='1');
  if(d.matches('a[href]')){e.preventDefault();return api.open(d.href)}
  if(s.close){const[i,j]=s.close.split(':').map(Number);return closeTab(i,j)}
  if(s.cm)return menuAct(s.cm);
  if(s.jump)return document.getElementById(s.jump)?.scrollIntoView({behavior:'smooth'});
  if(s.tab){const[i,j]=s.tab.split(':').map(Number);panes[i].cur=j;act=i;const tb=panes[i].tabs[j];navPush(i,tb.t,tb.a);return renderPane(i,false)}
  if(s.kedit!=null){const sp=d.closest('.kcard').querySelector('span');sp.contentEditable=true;sp.focus();getSelection().selectAllChildren(sp);return}
  if(s.kdel!=null){const kb=d.closest('.kb');d.closest('.kcard').remove();return ksave(kb)}
  if(s.cp1!=null){const p=d.closest('.prompt');await navigator.clipboard.writeText(await codeFmt('minify',p.dataset.lang,p.dataset.p));return toast('한 줄로 만들어 복사했어요')}
  if(s.cfmt){const ta=d.closest('.fcode').querySelector('textarea'),root=d.closest('#nform,.formwrap'),out=await codeFmt(s.cfmt,ta.dataset.lang,ta.value);if(out!==ta.value){ta.value=out;root.dispatchEvent(new Event('input',{bubbles:true}))}return toast(s.cfmt=='minify'?'한 줄로 만들었어요':'정렬했어요')}
  if(s.zc!=null){const m=$('#modal'),id=m.dataset.zid,c=s.zc=='#custom'?$('#zcol').value:s.zc,o={...(S.set.zoneColors||{})};if(c)o[id]=c;else delete o[id];await setS({zoneColors:o});closeModal();return renderPane(+m.dataset.zpi)}
  if(s.fnref!=null||s.fnback!=null){const id=s.fnref??s.fnback;d.closest('.md')?.querySelector((s.fnref!=null?'#fn-':'#fnr-')+CSS.escape(id))?.scrollIntoView({block:'center',behavior:'smooth'});return}
  if(s.fb)return findAct(s.fb);
  if(s.ltoggle!=null)return d.closest('.lcard').classList.toggle('closed');
  if(s.fjump!=null){d.closest('.fform').querySelectorAll('.fsec[data-h]')[+s.fjump]?.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(s.tb||s.tblink!=null){const seg=d.closest('.fseg');if(s.tblink!=null){const pop=seg.querySelector('.flink'),ins=pop.querySelectorAll('input'),ta=seg.querySelector('textarea');if(!ins[1].value.trim())return toast('주소를 입력하세요');ta.setRangeText(`[${ins[0].value||ins[1].value}](${ins[1].value.trim()})`,+pop.dataset.s,+pop.dataset.e,'end');pop.hidden=true;ins.forEach(x=>x.value='');return ta.dispatchEvent(new Event('input',{bubbles:true}))}
    const ta=seg.querySelector('textarea');ta.focus();const st=ta.selectionStart,en=ta.selectionEnd,v=ta.value,sl=v.slice(st,en),k=s.tb;
    if(k=='link'){const pop=seg.querySelector('.flink');pop.hidden=false;pop.dataset.s=st;pop.dataset.e=en;pop.querySelector('input').value=sl;pop.querySelectorAll('input')[1].focus();return}
    if(k=='b')ta.setRangeText('**'+(sl||'글자')+'**',st,en,'select');else if(k=='i')ta.setRangeText('*'+(sl||'글자')+'*',st,en,'select');
    else if(k=='hr')ta.setRangeText('\n\n---\n\n',en,en,'end');else{const ls=v.lastIndexOf('\n',st-1)+1;ta.setRangeText({ul:'- ',ck:'- [ ] ',quote:'> '}[k],ls,ls,'end')}
    return ta.dispatchEvent(new Event('input',{bubbles:true}))}
  if(s.fup!=null||s.fdn!=null||s.ins||s.fsegdel!=null||s.tcimg!=null||s.tcimgdel!=null||s.iloc!=null){const root=d.closest('#nform,.formwrap'),fire=()=>{fNav(root);root.dispatchEvent(new Event('input',{bubbles:true}))};
    if(s.fup!=null||s.fdn!=null){const sec=d.closest('.fsec'),sib=s.fup!=null?sec.previousElementSibling:sec.nextElementSibling;if(sib?.matches('.fsec[data-h]')){s.fup!=null?sib.before(sec):sib.after(sec)}return fire()}
    if(s.ins){const h={table:segHtml({t:'table',v:[['항목','내용'],['','']]}),image:segHtml({t:'img',alt:'',src:''}),code:segHtml({t:'code',lang:'',label:'',v:''}),prompt:segHtml({t:'code',lang:'image',label:'기본',v:''})}[s.ins];d.closest('.fins').insertAdjacentHTML('beforebegin',h+segHtml({t:'text',v:''}));return fire()}
    if(s.fsegdel!=null){d.closest('.fseg').remove();return fire()}
    if(s.tcimgdel!=null){d.closest('.tcim').remove();return fire()}
    if(s.tcimg!=null){const p=await api.pickImage();if(p){d.closest('.tc').querySelector('.tci').insertAdjacentHTML('beforeend',thumb(`![](${p})`));fire()}return}
    if(s.iloc!=null){const p=await api.pickImage();if(p){const i=d.closest('.fimgseg').querySelector('[data-isrc]');i.value=p;i.dispatchEvent(new Event('input',{bubbles:true}))}return}}
  if(s.fadd||s.frowdel!=null||s.frdel!=null||s.fsecdel!=null||s.fsecadd!=null||s.pickimg!=null||s.ftag){const root=d.closest('#nform,.formwrap'),fire=()=>root.dispatchEvent(new Event('input',{bubbles:true}));
    if(s.fadd=='row'){const tb=d.closest('.fseg').querySelector('table'),n=tb.rows[0].cells.length-1;tb.insertAdjacentHTML('beforeend',`<tr>${Array(n).fill(cellHtml('','td')).join('')}<td class="fxc"><button data-frowdel title="행 삭제">&#10005;</button></td></tr>`);return fire()}
    if(s.fadd=='col'){d.closest('.fseg').querySelectorAll('tr').forEach((tr,i)=>tr.lastElementChild.insertAdjacentHTML('beforebegin',i?cellHtml('','td'):cellHtml('','th')));return fire()}
    if(s.fadd=='rel'){d.closest('.ftb').insertAdjacentHTML('beforebegin',FR());return fire()}
    if(s.frowdel!=null){d.closest('tr').remove();return fire()}if(s.frdel!=null){d.closest('.frr').remove();return fire()}
    if(s.fsecdel!=null){if(root.matches('.formwrap')&&!await ask('이 섹션을 삭제할까요? 내용도 함께 사라져요'))return;d.closest('.fsec').remove();return fire()}
    if(s.fsecadd!=null){const i=root.querySelector('[data-newsec]'),h=i.value.trim();if(!h)return toast('섹션 제목을 입력하세요');root.querySelector('.fadd').insertAdjacentHTML('beforebegin',secHtml(h,'',root.querySelectorAll('.fsec[data-h]').length));i.value='';return fire()}
    if(s.pickimg!=null){const p=await api.pickImage();if(p){const i=d.parentElement.querySelector('[data-ff]');i.value=p;i.dispatchEvent(new Event('input',{bubbles:true}))}return}
    if(s.ftag){const i=d.closest('label').querySelector('[data-ff=태그]');let l=i.value.split(/[,\s]+/).map(x=>x.replace(/^#/,'')).filter(Boolean);l=l.includes(s.ftag)?l.filter(x=>x!=s.ftag):[...l,s.ftag];i.value=l.join(', ');return fire()}}
  if(s.lcopy){const cd=d.closest('.lcard');await navigator.clipboard.writeText(cd.querySelector(s.lcopy=='keys'?'[data-lf=keys]':'[data-lf=content]').value);return toast(s.lcopy=='keys'?'키워드를 복사했어요':'본문을 복사했어요')}
  if(s.nm){$('#modal').dataset.nmode=localStorage.nmode=s.nm;return refreshNform()}
  if(s.ldel!=null){const r=d.closest('.lore');d.closest('.lcard').remove();r.querySelectorAll('.ln').forEach((n,i)=>n.textContent=String(i+1).padStart(2,'0'));loreSave(r);return loreRun(r)}
  if(s.kcdel!=null){const kb=d.closest('.kb');d.closest('.kcol').remove();await ksave(kb);return renderPane(+kb.closest('.pane').dataset.pi)}
  if(d.classList.contains('cp')){await navigator.clipboard.writeText(d.closest('.prompt').dataset.p);return toast('COPIED')}
  if(s.stab){curTab().a.sec=s.stab;return renderPane(act,false)}
  if(s.iva)return ivAct(s.iva,+d.closest('.pane').dataset.pi);
  if(s.asset){if(picked.size){picked.clear()}return openTab('image',{file:s.asset},e.shiftKey?undefined:act)}
  if(s.char){const c=byName(s.char);return c?openTab('doc',{file:c.file}):newDoc(s.char)}
  if(s.file){if(d.closest('#modal'))closeModal();
    if(d.classList.contains('ci')){if(e.ctrlKey||e.metaKey){picked.has(s.file)?picked.delete(s.file):picked.add(s.file);side();return lucide.createIcons()}if(picked.size){picked.clear()}}
    return openTab('doc',{file:s.file},e.shiftKey&&d.classList.contains('ci')?undefined:act)}
  if(s.tag)return openTab('gallery',{tag:s.tag});
  if(s.folder!=null)return openTab('gallery',{folder:s.folder});
  if(s.nt){$('#modal').dataset.tpl=s.nt;return buildDoc($('#modal').dataset.dirty=='1')}
  if(s.nttag)return toggleTag(s.nttag);
  if(s.ti){curTab().a.i=+s.ti;return renderPane(act,false)}
  const A={new:()=>newDoc('',curTab()?.a.folder||''),quick,gallery:()=>openTab('gallery'),graph:()=>openTab('graph'),prompts:()=>openTab('prompts'),tags:()=>openTab('tags'),tpls:()=>openTab('tpls'),settings:()=>openTab('settings'),
    theme:()=>setS({theme:S.set.theme=='light'?'dark':'light'}).then(render),folder:()=>api.open(S.vault),cancel:closeModal,create:createDoc,
    side:()=>{document.body.classList.toggle('noside');localStorage.noside=document.body.classList.contains('noside')?'1':''},
    formedit:()=>{const t=curTab();t.a.form=1;t.a.base=byFile(t.a.file).text;renderPane(act,false)},formcancel:async()=>{const t=curTab(),f=t.a.file;delete pend[f];clearTimeout(pt[f]);if(t.a.base!=null)await saveDoc(f,t.a.base);t.a.form=0;t.a.base=null;renderPane(act,false);toast('수정을 취소하고 원래대로 되돌렸어요')},formdone:()=>{curTab().a.form=0;renderPane(act,false)},
    tplrename:async()=>{const i=curTab().a.i||0,t=S.tpls[i],m=t.name.match(/^(\d+ )/),cur=t.name.replace(/\.md$/,'').replace(/^\d+ /,''),n=await ask('템플릿 새 이름','템플릿 이름',cur);if(!n||n==cur)return;const nn=(m?m[1]:'')+n.replace(/[\\/:*?"<>|]/g,'_').trim()+'.md';try{await api.renameTpl(t.name,nn)}catch{return toast('이름을 바꿀 수 없어요')}if(S.set.defTpl==t.name)await setS({defTpl:nn});t.name=nn;renderPane(act)},
    tpldel:async()=>{const i=curTab().a.i||0,t=S.tpls[i];if(!t||!await ask(`'${t.name.replace('.md','').replace(/^\d+ /,'')}' 템플릿을 삭제할까요?`))return;await api.removeTpl(t.name);if(S.set.defTpl==t.name)await setS({defTpl:''});S.tpls.splice(i,1);curTab().a.i=0;renderPane(act,false);toast('템플릿을 삭제했어요')},
    tpldef:async()=>{const t=S.tpls[curTab().a.i||0];await setS({defTpl:S.set.defTpl==t.name?'':t.name});renderPane(act)},
    hrun:()=>hPreview(d.closest('.htmlp')),hfmt:()=>hApply(d,'beautify'),hmin:()=>hApply(d,'minify'),
    hcopy:async()=>{await navigator.clipboard.writeText(d.closest('.htmlp').querySelector('[data-hcode]').value);toast('코드를 복사했어요')},
    hsave:async()=>{const r=d.closest('.htmlp'),c=byFile(r.dataset.html);if(await api.saveText(c.name,'html',r.querySelector('[data-hcode]').value))toast('HTML 파일로 저장했어요')},
    navback:()=>navGo(-1),navfwd:()=>navGo(1),
    gmcolor:()=>{gm=gm.m=='color'?{m:null}:{m:'color'};gmUI()},gmlink:()=>{gm=gm.m=='link'?{m:null}:{m:'link',from:null};gmUI()},gmdelzone:()=>{gm=gm.m=='delzone'?{m:null}:{m:'delzone'};gmUI()},glayout:async()=>{await setS({gpos:{},gposv:2});renderPane(act,false)},
    gmzone:async()=>{if(gm.m=='zone'){gm={m:null};return gmUI()}const n=await ask('구역 이름을 입력하세요 (같은 이름으로 캐릭터를 네모 구역에 묶어요)','예: 비밀결사');if(n){gm={m:'zone',zone:n};gmUI()}},
    jsxrun:async()=>{const p=d.closest('.jsxp'),j=jsxBlocks(byFile(p.dataset.jsx).body),call=p.querySelector('[data-jsxcall]').value.trim();if(!j.comp)return toast('```jsx 코드 블록이 없어요');if(!call)return toast('호출 예시를 입력하세요');const fr=p.querySelector('iframe');fr.hidden=false;fr.srcdoc=jsxDoc(j.comp,call,jsxLibCache??=await api.jsxLibs())},
    lfold:()=>d.closest('.lore').querySelectorAll('.lcard').forEach(c=>c.classList.add('closed')),lunfold:()=>d.closest('.lore').querySelectorAll('.lcard').forEach(c=>c.classList.remove('closed')),
    editdone:()=>{const ta=$(`.pane[data-pi="${act}"] .md-edit[data-edit]`);mdPane=act;ta?.blur()},
    lorenew:()=>{const r=d.closest('.lore'),h=r.querySelector('.lcards');h.querySelector('.empty')?.remove();h.insertAdjacentHTML('beforeend',loreCard({title:'',keys:[],content:''},h.children.length));loreSave(r);h.lastElementChild.querySelector('[data-lf=title]').focus()},
    lclear:()=>{const r=d.closest('.lore');r.querySelector('[data-ltest]').value='';loreRun(r)},
    csv:()=>csvDialog(d.closest('.lore').dataset.lore),
    csave:()=>csvSave(),cdel:()=>csvDel(),cexport:()=>csvExport(),
    nfolder:()=>{const b=d;b.outerHTML='<input id="nnf" placeholder="폴더 이름 (Enter)">';$('#nnf').focus()},
    pickvault:async()=>{if(await api.pickVault())location.reload()},
    claude:async()=>{const r=await api.claude();S.claudeMsg=r.ok?`✔ 설정을 넣었어요 (${r.n}곳). Claude 앱을 트레이까지 완전히 종료했다가 다시 켠 뒤 [연결 점검]을 눌러보세요`:'Claude 데스크탑 설정 폴더를 못 찾았어요. 앱을 설치하고 한 번 실행·로그인해주세요';renderPane(act)},
    newtpl:async()=>{const n=`6 새 템플릿 ${S.tpls.length+1}.md`,x='---\n종류: 문서\n이름: \n태그: \n---\n';S.tpls.push({name:n,text:x});await api.write('t',n,x);curTab().a.i=S.tpls.length-1;renderPane(act,false)}};
  if(PACT[s.act])return PACT[s.act](d);
  A[s.act]?.()});
function zoneColorDialog(id,pi){const cur=(S.set.zoneColors||{})[id]||'';$('#modal').innerHTML=`<div class="dlg"><div class="shd"><b>구역 색 지정</b><span class="en">${esc(id.replace(/^[FZ]:/,''))}</span></div><div class="zcs">${ZPAL.map(c=>`<button class="zc" data-zc="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div><div class="zcr"><label>직접 고르기 <input type="color" id="zcol" value="${cur.startsWith('#')?cur:'#ffc81e'}"></label></div><div class="row"><button data-zc="">자동 색으로</button><button class="pri" data-zc="#custom">고른 색 적용</button><button data-act="cancel">닫기</button></div></div>`;const m=$('#modal');m.dataset.zid=id;m.dataset.zpi=pi;m.classList.add('on')}
const gmUI=()=>{$$('[data-act=gmlink]').forEach(b=>b.classList.toggle('pri',gm.m=='link'));$$('[data-act=gmzone]').forEach(b=>b.classList.toggle('pri',gm.m=='zone'));$$('[data-act=gmdelzone]').forEach(b=>b.classList.toggle('pri',gm.m=='delzone'));$$('[data-act=gmcolor]').forEach(b=>b.classList.toggle('pri',gm.m=='color'));$$('.gh').forEach(e=>e.textContent=gmHint())};
document.addEventListener('change',e=>{const t=e.target;if(t.matches?.('.tc input')&&/^https?:\/\/\S+\.(png|jpe?g|gif|webp|bmp)(\?\S*)?$/i.test(t.value.trim())){t.closest('.tc').querySelector('.tci').insertAdjacentHTML('beforeend',thumb(`![](${t.value.trim()})`));t.value='';t.dispatchEvent(new Event('input',{bubbles:true}))}});
/* 찾기/바꾸기 */
const FB={open:false,i:0,pane:0};
function fCtx(){const t=curTab(FB.pane);if(t?.t!='doc')return null;const ta=$(`.pane[data-pi="${FB.pane}"] .md-edit[data-edit]`),c=byFile(t.a.file);return c?{pi:FB.pane,ta,c,text:ta?ta.value:c.text,root:$(`.pane[data-pi="${FB.pane}"] .pb`)}:null}
const fOcc=(t,q)=>{const o=[];if(!q)return o;const L=t.toLowerCase(),Q=q.toLowerCase();let i=0;while((i=L.indexOf(Q,i))>=0){o.push(i);i+=Q.length}return o};
function fMark(root,q){const re=new RegExp(rx(q),'gi'),w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('textarea,input,script,style,.cy,mark')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),ns=[];while(w.nextNode())ns.push(w.currentNode);
  for(const n of ns){const t=n.nodeValue;re.lastIndex=0;if(!re.test(t))continue;re.lastIndex=0;const f=document.createDocumentFragment();let last=0,m;while((m=re.exec(t))){f.append(t.slice(last,m.index));const k=document.createElement('mark');k.className='fm';k.textContent=m[0];f.append(k);last=m.index+m[0].length}f.append(t.slice(last));n.replaceWith(f)}}
function fRefresh(scroll=true){const cx=fCtx(),q=$('#fq')?.value||'',cnt=$('#fcnt');if(!cnt)return;const root=cx?.root||$(`.pane[data-pi="${FB.pane}"] .pb`);if(root){root.querySelectorAll('mark.fm').forEach(m=>m.replaceWith(m.textContent));root.normalize()}
  if(!cx){cnt.textContent='문서 아님';return}const occ=fOcc(cx.text,q);if(FB.i>=occ.length)FB.i=0;cnt.textContent=occ.length?`${FB.i+1} / ${occ.length}`:(q?'0 / 0':'');if(!occ.length)return;
  if(cx.ta){if(scroll){cx.ta.setSelectionRange(occ[FB.i],occ[FB.i]+q.length);const ln=cx.text.slice(0,occ[FB.i]).split('\n').length-1,lh=parseFloat(getComputedStyle(cx.ta).lineHeight)||26;cx.root.scrollTop=cx.ta.offsetTop+ln*lh-140}return}
  fMark(cx.root.querySelector('.md-view')||cx.root,q);const ms=[...cx.root.querySelectorAll('mark.fm')],cur=ms[Math.min(FB.i,ms.length-1)];if(cur){cur.classList.add('cur');if(scroll)cur.scrollIntoView({block:'center',behavior:'smooth'})}}
function findOpen(){const pe=$(`.pane[data-pi="${act}"]`);if(!pe)return;FB.pane=act;FB.open=true;FB.i=0;const b=$('#fbar'),sl=getSelection().toString().trim();b.hidden=false;
  b.innerHTML=`<input id="fq" placeholder="문서에서 찾기"><span id="fcnt"></span><button data-fb="prev" title="이전 (Shift+Enter)">&#8593;</button><button data-fb="next" title="다음 (Enter)">&#8595;</button><span class="fsep"></span><input id="fr" placeholder="바꿀 내용"><button data-fb="one">바꾸기</button><button data-fb="all">모두 바꾸기</button><button data-fb="close" title="닫기 (Esc)">&#10005;</button>`;
  const r=pe.getBoundingClientRect();b.style.top=(r.top+46)+'px';b.style.left=Math.max(r.left+8,r.right-700)+'px';if(sl&&sl.length<80&&!sl.includes('\n'))$('#fq').value=sl;$('#fq').focus();$('#fq').select();fRefresh()}
function findClose(){FB.open=false;$('#fbar').hidden=true;$$('mark.fm').forEach(m=>m.replaceWith(m.textContent))}
function fApply(text){const cx=fCtx();if(!cx)return;if(cx.ta){histPush(cx.c.file,text,null,false);cx.ta.value=text;cx.ta.dispatchEvent(new Event('input'))}else{queueSave(cx.c.file,text);flushOne(cx.c.file);renderPane(cx.pi)}setTimeout(()=>fRefresh(false),80)}
function findAct(k){if(k=='close')return findClose();const cx=fCtx(),q=$('#fq').value,r=$('#fr').value;if(!cx||!q)return;const occ=fOcc(cx.text,q);
  if(k=='next'||k=='prev'){if(!occ.length)return;FB.i=(FB.i+(k=='next'?1:occ.length-1))%occ.length;return fRefresh()}
  if(k=='one'){if(!occ.length)return;const i=occ[Math.min(FB.i,occ.length-1)];return fApply(cx.text.slice(0,i)+r+cx.text.slice(i+q.length))}
  if(k=='all'){if(!occ.length)return toast('찾은 항목이 없어요');fApply(cx.text.replace(new RegExp(rx(q),'gi'),()=>r));toast(`${occ.length}개를 바꿨어요`)}}
let sgDrag=false;
document.addEventListener('mousedown',e=>{if(e.target.id=='sgut'){e.preventDefault();sgDrag=true;document.body.classList.add('resizing')}},true);
document.addEventListener('mousemove',e=>{if(sgDrag)$('#side').style.width=Math.min(520,Math.max(180,e.clientX))+'px'});
document.addEventListener('mouseup',()=>{if(!sgDrag)return;sgDrag=false;document.body.classList.remove('resizing');setS({sideW:parseInt($('#side').style.width)||0});Object.values(GCY).forEach(c=>{try{c.resize()}catch{}})});
document.addEventListener('dblclick',e=>{if(e.target.id=='sgut'){$('#side').style.width='';setS({sideW:0})}});
document.addEventListener('dblclick',e=>{const s=e.target.closest('.kcard span');if(s){s.contentEditable=true;s.focus()}});
document.addEventListener('focusout',e=>{const t=e.target;if(t.matches?.('.kcard span,[data-kt]')){if(t.matches('.kcard span'))t.contentEditable=false;ksave(t.closest('.kb'))}});
async function hApply(btn,mode){const r=btn.closest('.htmlp'),ta=r.querySelector('[data-hcode]'),out=await codeFmt(mode,'html',ta.value);if(out===ta.value)return toast('바뀐 내용이 없어요');ta.focus();ta.select();let ok=false;try{ok=document.execCommand('insertText',false,out)}catch{}if(!ok){ta.value=out;ta.dispatchEvent(new Event('input',{bubbles:true}))}toast(mode=='minify'?'한 줄로 만들었어요':'정렬했어요')}
document.addEventListener('keydown',async e=>{const t=e.target;
  if(t.matches?.('textarea')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!t.matches('[data-ltest],[data-jsxcall],#itext')){
    if(e.key=='Tab'){e.preventDefault();return tabKey(t,e.shiftKey)}
    if(e.key=='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!=229){if(t.matches('.hcode')){e.preventDefault();return hcodeEnter(t)}if(t.matches('.md-edit,#sheet,.fta[data-seg=text],[data-lf=content],[data-pre]')&&listEnter(t)){e.preventDefault();return}}}
  if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key=='ArrowLeft'||e.key=='ArrowRight')&&curTab()?.t=='image'&&!$('#modal').classList.contains('on')&&!t.matches('input,textarea,select,[contenteditable=true]')){e.preventDefault();return ivStep(act,e.key=='ArrowLeft'?-1:1)}
  if(e.altKey&&(e.key=='ArrowLeft'||e.key=='ArrowRight')){e.preventDefault();return navGo(e.key=='ArrowLeft'?-1:1)}
  if(e.key=='Enter'&&t.matches('.kadd')&&t.value.trim()){const card=document.createElement('div');card.className='kcard';card.innerHTML=`<span>${esc(t.value.trim())}</span><button data-kedit title="수정"><i data-lucide="pencil"></i></button><button data-kdel title="삭제"><i data-lucide="x"></i></button>`;t.previousElementSibling.append(card);t.value='';lucide.createIcons();return ksave(t.closest('.kb'))}
  if(e.key=='Enter'&&t.matches('.kaddcol')&&t.value.trim()){const c=byFile(t.closest('.kb').dataset.kb);await saveDoc(c.file,c.text.trimEnd()+`\n\n## ${t.value.trim()}\n`);return renderPane(+t.closest('.pane').dataset.pi)}
  if(e.key=='Enter'&&t.matches('[data-kt]')){e.preventDefault();t.blur()}
  if(e.key=='Enter'&&t.matches('.kcard span')){e.preventDefault();t.blur()}
  if(e.key=='Enter'&&t.id=='dlgi')return dlgDone(true);
  if(e.key=='Enter'&&t.id=='nnf'&&t.value.trim()){const p=await mkFolder($('#nfold').value,t.value),o=document.createElement('option');o.value=p;o.textContent=p;$('#nfold').append(o);$('#nfold').value=p;t.outerHTML='<button data-act="nfolder">＋ 폴더</button>';return}
  if(e.key=='Enter'&&t.id=='fq'){e.preventDefault();return findAct(e.shiftKey?'prev':'next')}
  if(e.key=='Enter'&&t.id=='fr'){e.preventDefault();return findAct('one')}
  if(e.key=='Escape'){if(gm.m){gm={m:null};gmUI()}if(FB.open)findClose();closeModal();$('#menu').classList.remove('on')}
  if(e.key=='Delete'&&picked.size&&!t.matches('input,textarea,[contenteditable=true]'))return delFiles([...picked]);
  if(!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase();
  if((k=='z'||k=='y')&&!e.altKey){if(t.closest?.('#fbar,#modal,#q,.lsearch,[data-ltest],[data-jsxcall],.hcode,.kadd,.kaddcol,[data-newsec],.fadd'))return;if(histMove(k=='y'||e.shiftKey?1:-1)){e.preventDefault();return}}
  if(k=='b'){e.preventDefault();document.body.classList.toggle('noside');localStorage.noside=document.body.classList.contains('noside')?'1':''}if(k=='f'){e.preventDefault();const t2=curTab();if(t2?.t=='doc'&&byFile(t2.a.file)?.type=='로어북')return $(`.pane[data-pi="${act}"] [data-lsearch]`)?.focus();return findOpen()}if(k=='n'){e.preventDefault();newDoc()}if(k=='o'||k=='p'){e.preventDefault();quick()}
  if(k=='w'){e.preventDefault();if(curTab())closeTab(act,panes[act].cur)}
  if(k=='e'){e.preventDefault();startEdit()}
  if(k=='\\'){e.preventDefault();const f=curTab()?.a.file;if(f)openSplit(f)}});
document.addEventListener('input',e=>{const t=e.target,s=t.dataset;
  if(t.id=='q'){q=t.value.toLowerCase();side();return lucide.createIcons()}
  if(s.lf){const r=t.closest('.lore');loreSave(r);return loreRun(r)}if(s.ltest!=null)return loreRun(t.closest('.lore'));
  if(t.id=='cpre')return csvLoad();
  if(t.id=='fq'){FB.i=0;return fRefresh()}
  if(t.dataset?.isrc!=null){const v=t.value.trim();t.closest('.fimgseg').querySelector('.fiprev').innerHTML=v?`<img src="${esc(img(v))}">`:'이미지 없음'}
  if(s.hcode!=null){const r=t.closest('.htmlp'),f=r.dataset.html;queueSave(f,setHtmlCode(byFile(f).text,t.value));clearTimeout(r._pt);r._pt=setTimeout(()=>hPreview(r),350);return}
  if(s.hw!=null){t.closest('.htmlp').querySelector('.hfr').style.width=t.value?t.value+'px':'';return}
  if(s.lsearch!=null){const r=t.closest('.lore'),qq=t.value.toLowerCase();let n=0;r.querySelectorAll('.lcard').forEach(c=>{const hit=!qq||[...c.querySelectorAll('[data-lf]')].some(i=>i.value.toLowerCase().includes(qq));c.classList.toggle('hide',!hit);if(hit)n++});r.querySelector('.lscnt').textContent=qq?`${n}개 항목`:'';return}
  if(t.dataset?.ff=='이미지 경로'){const v=imgOf(t.value);t.closest('.fimg').querySelector('.fprev').innerHTML=v?`<img src="${esc(img(v))}">`:'이미지 없음'}
  if(t.closest('#nform')){$('#sheet').value=formRead($('#nform'),$('#sheet').value);$('#modal').dataset.dirty='1';return}
  if(t.closest('.formwrap')){const w=t.closest('.formwrap'),f=w.dataset.formdoc;queueSave(f,formRead(w,byFile(f).text));return}
  if(t.id=='sheet'){$('#modal').dataset.dirty='1';return}
  if(t.id=='nname'){return buildDoc($('#modal').dataset.dirty=='1')}
  if(s.setr){$('#fsv').textContent=t.value+'px';return setS({font:+t.value})}if(s.setc)return setS({accent:t.value});
  if(s.setf!=null)return setS({ff:t.value,ffc:''});if(s.setfc!=null)return setS({ffc:t.value.trim()});
  if(s.guide!=null){S.guides[s.guide]=t.value;clearTimeout(tt);tt=setTimeout(()=>api.write('n',s.guide+'/CLAUDE.md',t.value),500);return}
  if(s.tedit){S.tpls[s.tedit].text=t.value;clearTimeout(tt);tt=setTimeout(()=>api.write('t',S.tpls[s.tedit].name,t.value),500);return}
  if(s.f){const pe=t.closest('.pane'),b=curTab(+pe.dataset.pi);b.a[s.f]=t.type=='checkbox'?(t.checked?'':'0'):t.value;if(s.f=='q'){pe.querySelector('.list').innerHTML=V[b.t+'List'](b.a);return lucide.createIcons()}renderPane(+pe.dataset.pi)}});
document.addEventListener('dragstart',e=>{const sm=e.target.closest?.('#tree summary');if(sm&&!e.target.closest?.('.ci')){drag={folder:sm.dataset.fp};e.dataTransfer.effectAllowed='move';return}const t=e.target.closest?.('[data-tab],.ci');if(!t)return;drag=t.dataset.tab?{tab:t.dataset.tab.split(':').map(Number)}:t.dataset.asset?{asset:t.dataset.asset}:{files:picked.size>1&&picked.has(t.dataset.file)?[...picked]:[t.dataset.file]};e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragover',e=>{if(drag?.folder!=null){const tz=e.target.closest?.('#tree [data-fp]');$$('.dropin').forEach(x=>x!=tz&&x.classList.remove('dropin'));const tr=$('#tree').getBoundingClientRect();if(e.clientX>=tr.left&&e.clientX<=tr.right){if(e.clientY<tr.top+60)$('#tree').scrollTop-=18;else if(e.clientY>tr.bottom-60)$('#tree').scrollTop+=18}if(tz&&okFolderTarget(drag.folder,tz.dataset.fp)){e.preventDefault();tz.classList.add('dropin')}return}if(drag?.tab){$$('.tab.dl,.tab.dr').forEach(x=>x.classList.remove('dl','dr'));const te=e.target.closest?.('[data-tab]');if(te){e.preventDefault();const r=te.getBoundingClientRect();te.classList.add(e.clientX<r.left+r.width/2?'dl':'dr');return}}if(drag?.files){const tr=$('#tree').getBoundingClientRect();if(e.clientX>=tr.left&&e.clientX<=tr.right){if(e.clientY<tr.top+60)$('#tree').scrollTop-=18;else if(e.clientY>tr.bottom-60)$('#tree').scrollTop+=18}}
  const tz=e.target.closest?.('#tree [data-fp]');$$('.dropin').forEach(x=>x!=tz&&x.classList.remove('dropin'));if(tz&&drag?.files){e.preventDefault();tz.classList.add('dropin');return}
  const pe=e.target.closest?.('.pane');if(!pe||!drag)return;e.preventDefault();const r=pe.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  const z=panes.length<4?(x>.75?'r':x<.25?'l':y>.75?'b':'c'):'c';$$('.pane').forEach(p=>p==pe?p.dataset.z=z:delete p.dataset.z)});
document.addEventListener('drop',e=>{if(drag?.folder!=null){const tz=e.target.closest?.('#tree [data-fp]'),f=drag.folder;drag=null;if(tz&&okFolderTarget(f,tz.dataset.fp)){e.preventDefault();moveFolder(f,tz.dataset.fp)}return}if(drag?.tab){const te=e.target.closest?.('[data-tab]');if(te){e.preventDefault();const[i,j]=drag.tab,[i2,j2]=te.dataset.tab.split(':').map(Number),r=te.getBoundingClientRect(),after=e.clientX>=r.left+r.width/2,tp=panes[i2],tb=panes[i].tabs[j];drag=null;if(tb===tp.tabs[j2])return renderPane(i,false);panes[i].tabs.splice(j,1);let k=j2+(after?1:0);if(i==i2&&j<j2)k--;tp.tabs.splice(k,0,tb);tp.cur=k;if(i!=i2)panes[i].cur=Math.max(0,Math.min(panes[i].cur,panes[i].tabs.length-1));panes=panes.filter(p=>p.tabs.length);act=panes.indexOf(tp);return render()}}const tz=e.target.closest?.('#tree [data-fp]');if(tz&&drag?.files){e.preventDefault();const f=drag.files;drag=null;return moveDocs(f,tz.dataset.fp)}
  const pe=e.target.closest?.('.pane');if(!pe||!drag)return;e.preventDefault();const pi=+pe.dataset.pi,z=pe.dataset.z;let tb;
  if(drag.tab){const[i,j]=drag.tab;tb=panes[i].tabs.splice(j,1)[0];panes[i].cur=Math.max(0,Math.min(panes[i].cur,panes[i].tabs.length-1))}else{const f=drag.asset||drag.files[0];tb={t:tabFor(f),a:{file:f}}}
  let tg=panes[pi];if(z&&z!='c'){tg={tabs:[],cur:0};panes.splice(z=='l'?pi:pi+1,0,tg)}
  tg.tabs.push(tb);tg.cur=tg.tabs.length-1;panes=panes.filter(p=>p.tabs.length);act=panes.indexOf(tg);drag=null;render()});
document.addEventListener('dragend',()=>{drag=null;$$('.tab.dl,.tab.dr').forEach(x=>x.classList.remove('dl','dr'));$$('.dropin').forEach(x=>x.classList.remove('dropin'));$$('.pane').forEach(p=>delete p.dataset.z)});
/* 윈도우 탐색기에서 폴더/문서를 왼쪽 메뉴로 끌어다 놓기 -> 최상위에 추가 */
const hasFiles=e=>[...(e.dataTransfer?.types||[])].includes('Files');
document.addEventListener('dragover',e=>{if(!hasFiles(e))return;e.preventDefault();const on=!!e.target.closest?.('#side');e.dataTransfer.dropEffect=on?'copy':'none';$('#side').classList.toggle('fdrop',on)});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#side').classList.remove('fdrop')});
document.addEventListener('drop',async e=>{if(!hasFiles(e))return;e.preventDefault();$('#side').classList.remove('fdrop');if(!e.target.closest?.('#side'))return toast('폴더는 왼쪽 메뉴 위에 놓아주세요',2200);
  const ps=[...e.dataTransfer.files].map(f=>api.pathOf(f)).filter(Boolean);if(!ps.length)return toast('폴더 경로를 읽지 못했어요',2200);
  flushAll();const r=await api.importPaths(ps);if(!r?.ok)return toast(r?.error||'추가하지 못했어요',2600);await load();plugTpls();render();
  toast('최상위에 추가했어요: '+[r.dirs?`폴더 ${r.dirs}개`:'',`문서 ${r.files}개`,r.images?`이미지 ${r.images}개`:''].filter(Boolean).join(' · ')+(r.skipped?` (지원하지 않는 파일 ${r.skipped}개는 제외)`:'')+(r.limited?' · 너무 많아 일부만 추가했어요':''),3600)});
(async()=>{
  $('#side').innerHTML=`<div class="brand"><b>ACM</b><button class="pri" data-act="new">새 항목</button></div>
  <label class="srch"><i data-lucide="search"></i><input id="q" placeholder="검색  (Ctrl+O 빠른 이동)"></label>
  <div class="menu"><a data-act="gallery" title="캐릭터"><i data-lucide="users"></i></a><a data-act="graph" title="관계도"><i data-lucide="share-2"></i></a><a data-act="prompts" title="이미지 프롬프트"><i data-lucide="image"></i></a><a data-act="tags" title="태그"><i data-lucide="hash"></i></a><a data-act="tpls" title="템플릿"><i data-lucide="layout-template"></i></a><a data-act="theme" title="다크/라이트"><i data-lucide="sun-moon"></i></a><a data-act="plugins" title="플러그인"><i data-lucide="puzzle"></i></a><a data-act="settings" title="설정"><i data-lucide="settings"></i></a><span id="pmenu" style="display:contents"></span></div>
  <div id="tree"></div>`;
  await load();S.info=await api.appInfo();$('#tbver').textContent='v'+S.info.version;applySet();if(localStorage.noside)document.body.classList.add('noside');
  for(const c of[...S.docs]){const b=c.file.split('/').pop();if(/^[a-z0-9]{6,10}\.md$/.test(b)&&c.meta['이름']&&c.meta['이름']!=b.replace(/\.md$/,'')){const nf=fileFor(c.folder,c.meta['이름']);if(nf!=c.file){await api.move(c.file,nf);Object.assign(c,{file:nf})}}}
  restoreSession();render();plugInit();if(S.set.autoUpdate!==false)setTimeout(()=>checkUpdate(false),2500);
  const sig=()=>S.files.map(x=>x.file+x.m).join('|')+':'+S.docs.length+':'+S.folders.length+':'+S.docs.reduce((h,d)=>(h*31+d.text.length*7+d.file.length)|0,0);
  api.onFs?.(async()=>{if($('textarea.md-edit[data-edit]'))return;const before=sig();await load();plugTpls();if(sig()===before)return;side();panes.forEach((p,i)=>{if(!p.tabs[p.cur]?.a.edit)renderPane(i)})})})();
