/* ===== 플러그인 / 제보 / Claude 점검 ===== */
const PACT={},PL={frames:{},cmds:{},styles:{},btns:{},blocks:{},views:{},inst:new Map()},ERRLOG=[];
const PERMS={read:'문서 읽기',write:'문서 쓰기·수정',clipboard:'클립보드 복사',theme:'화면 스타일(CSS) 변경'};
const PLUGIN_GUIDE=`## 플러그인 만들기
플러그인은 **\`.acmplugin\` 파일 하나**(JSON)예요. 다른 사람에게 파일을 전달하면 가져오기로 설치할 수 있어요.
\`\`\`json 플러그인 파일 예시
{
  "id": "my-plugin",
  "name": "내 플러그인",
  "version": "1.0.0",
  "author": "만든 사람",
  "description": "무엇을 하는 플러그인인지",
  "permissions": ["read"],
  "templates": { "내 템플릿": "---\\n종류: 문서\\n이름: \\n태그: \\n---\\n## 제목\\n" },
  "css": ".md h2{letter-spacing:.05em}",
  "code": "acm.registerCommand('hello','인사하기',async()=>{const d=await acm.getCurrentDoc();acm.toast(d?d.name+' 문서예요':'열린 문서가 없어요')})"
}
\`\`\`
## 사용할 수 있는 기능 (acm)
- \`acm.registerCommand(id, 이름, 함수)\` — 플러그인 화면에 실행 버튼이 생겨요
- \`acm.getCurrentDoc()\` · \`acm.listDocs()\` · \`acm.readDoc(파일)\` — **read** 권한
- \`acm.writeDoc(파일.md, 내용)\` — **write** 권한 (새 문서도 만들 수 있어요)
- \`acm.copy(글자)\` — **clipboard** 권한
- \`acm.toast(메시지)\` · \`acm.prompt(질문, 예시)\` — 권한 필요 없음 (플러그인 이름이 함께 표시돼요)
- \`acm.addButton({where, id, title, icon, docTypes, run})\` — 버튼 추가. \`where\`는 \`sidebar\`(왼쪽 메뉴), \`titlebar\`(맨 위), \`doc\`(문서 위쪽) 중 하나예요. \`icon\`은 lucide 아이콘 이름(예: \`sparkles\`)이나 글자 1~2자이고, \`docTypes\`(예: ["캐릭터"])는 선택이에요. 버튼은 플러그인당 12개까지예요
- \`templates\` 는 새 항목 템플릿으로, \`css\` 는 **theme** 권한이 있으면 화면 스타일로 적용돼요
## 플러그인 창
- \`await acm.showPanel()\` 을 부르면 플러그인 창이 열려요. 코드에서 \`document.body\` 에 화면을 그리면 돼요. \`acm.closePanel()\` 로 닫아요
## 문서 안에 그리기 · 문서처럼 열기
- \`acm.registerBlock('calendar', async ctx => {...})\` — 문서에서 코드블록 언어를 calendar 로 쓰면 그 자리에 플러그인 화면이 들어가요. \`ctx.text\` 는 블록 안의 글, \`ctx.file\` 은 문서 파일이에요. 높이는 내용에 맞춰 자동으로 늘고, 문서당 20개까지 보여요
- \`acm.registerView({id, title, icon, docTypes:['캘린더'], render: async ctx => {...}})\` — \`종류: 캘린더\` 문서를 마크다운 대신 플러그인 화면으로 열어요. \`ctx.file\`, \`ctx.name\`, \`ctx.text\` 를 받아요. 캐릭터·문서 같은 기본 종류는 바꿀 수 없어요
- \`acm.openView(id, file)\` — 등록한 화면을 새 탭으로 열어요
- \`acm.on('docSave', data => ...)\` — 문서가 저장되면 알려줘요 (읽기 권한 필요). \`data.file\`, \`data.text\`
- 이 화면들도 모두 격리 상자에서 돌아가요. 쓸 수 있는 기능은 toast, copy, listDocs, readDoc, getCurrentDoc, writeDoc, prompt 예요
## 외부 라이브러리
- \`"libs": ["https://cdn.jsdelivr.net/npm/dayjs@1.11.13/dayjs.min.js"]\` 처럼 적으면 코드보다 먼저 불러와요 (최대 5개)
- **버전이 고정된** jsDelivr(npm)·cdnjs의 .js 주소만 돼요. 전역 변수를 만드는(UMD) 파일을 쓰세요. 인터넷이 필요해요
## 플러그인이 절대 할 수 없는 것
- 직접 인터넷 접속(fetch 등), 링크 열기 (외부 라이브러리는 libs로만)
- CSS에서 외부 주소 불러오기 (그림·글꼴은 data:로 파일 안에 넣어주세요. CSS에 역슬래시는 쓸 수 없어요)
- 내 컴퓨터의 다른 파일·폴더 접근 (문서 폴더 밖, 설정, 경로 정보)
- 다른 플러그인이나 프로그램 코드 건드리기, 클립보드 읽기
- 권한 없이 문서 읽기·쓰기
## 안전
플러그인 코드는 프로그램과 분리된 상자에서 실행돼요. 허용한 권한 밖의 일(문서 읽기·쓰기, 복사)은 할 수 없어요. 그래도 **출처를 아는 플러그인만** 설치하세요.`;
const plugCat=p=>(S.set.pcat||{})[p.id]||p.category||'기타';
const plugCard=p=>{const off=(S.set.pdis||[]).includes(p.id),cats=plugCat(p),hay=(p.name+' '+(p.description||'')+' '+(p.author||'')+' '+cats+' '+(PL.cmds[p.id]||[]).map(c=>c.title).join(' ')).toLowerCase();return`<div class="pcard${off?' off':''}" draggable="true" data-pcid="${esc(p.id)}" data-hay="${esc(hay)}"><div class="ph3"><b>${esc(p.name)}</b><span class="en">v${esc(p.version||'0')}${p.author?' · '+esc(p.author):''}</span><span class="bsep"></span><button data-act="pcat" data-pid="${esc(p.id)}" title="다른 폴더로 옮기기 (카드를 폴더로 끌어다 놓아도 돼요)">폴더 이동</button><button data-act="ptog" data-pid="${esc(p.id)}">${off?'켜기':'끄기'}</button><button class="dgb" data-act="prm" data-pid="${esc(p.id)}">삭제</button></div>
  <p class="mu">${esc(p.description||'')}</p><div>${(p.permissions||[]).map(k=>`<span class="kw perm">${esc(PERMS[k]||k)}</span>`).join('')||'<span class="mu">권한 없음</span>'}${p.css?`<span class="kw perm">스타일</span>`:''}${p.libs?.length?`<span class="kw perm">외부 라이브러리 ${p.libs.length}개</span>`:''}${p.templates&&Object.keys(p.templates).length?`<span class="kw perm">템플릿 ${Object.keys(p.templates).length}개</span>`:''}${(PL.btns[p.id]||[]).length?`<span class="kw perm">버튼 ${PL.btns[p.id].length}개</span>`:''}</div>
  ${(PL.cmds[p.id]||[]).map(c=>`<button class="pri pcmd" data-act="pcmd" data-pid="${esc(p.id)}" data-cmd="${esc(c.id)}">▶ ${esc(c.title)}</button>`).join('')}</div>`};
V.plugins=()=>{const g={};(S.set.pfolders||[]).forEach(k=>g[k]??=[]);S.plugins.forEach(p=>(g[plugCat(p)]??=[]).push(p));const gs=Object.keys(g).sort((a,b)=>(a=='기타')-(b=='기타')||a.localeCompare(b));
  return vh('플러그인','Plugins')+`<div class="bar"><button class="pri" data-act="plugimport">＋ 플러그인 가져오기</button><button data-act="plugsample">샘플 플러그인 저장</button><button data-act="pfnew">＋ 폴더 만들기</button><button data-act="plugfolder" title="내 컴퓨터의 플러그인 파일이 저장된 위치를 열어요">플러그인 파일 위치 열기</button><span class="bsep"></span><input class="lsearch" data-psearch placeholder="설치한 플러그인 검색 (이름, 설명, 제작자, 분류)"></div>
  ${gs.map(k=>`<details class="pgrp" open data-pf="${esc(k)}"><summary class="pgs"><i data-lucide="folder"></i>${esc(k)}<small>${g[k].length}</small>${k=='기타'?'':`<button data-act="pfren" data-pf="${esc(k)}" title="폴더 이름 변경"><i data-lucide="pencil"></i></button><button class="dgx" data-act="pfdel" data-pf="${esc(k)}" title="폴더 삭제 (안의 플러그인은 기타로 이동)"><i data-lucide="trash-2"></i></button>`}</summary>${g[k].length?'':'<div class="pgempty">비어 있어요. 플러그인 카드를 여기로 끌어다 놓으세요</div>'}<div class="pgrid">${g[k].sort((a,b)=>a.name.localeCompare(b.name)).map(plugCard).join('')}</div></details>`).join('')||'<div class="empty">설치된 플러그인이 없어요. .acmplugin 파일을 가져와보세요.</div>'}<div class="md pguide">${mdHtml(PLUGIN_GUIDE)}</div>`};
const BOOT=function(){const pend={},cmds={},blocks={},views={},evs={};let n=0,MODE='bg';const call=(m,...a)=>new Promise((res,rej)=>{const id=++n;pend[id]={res,rej};parent.postMessage({acm:1,id,m,a},'*')});
  const bgOnly=(m,...a)=>MODE=='bg'?call(m,...a):Promise.resolve();
  const acm={addButton:o=>{cmds[o.id]=o.run;const{run,...r}=o;return bgOnly('addButton',r)},registerCommand:(id,title,fn)=>{cmds[id]=fn;bgOnly('registerCommand',id,title)},registerBlock:(lang,fn)=>{blocks[lang]=fn;return bgOnly('registerBlock',lang)},registerView:o=>{views[o.id]=o.render;const{render,...r}=o;return bgOnly('registerView',r)},openView:(id,file)=>call('openView',id,file),on:(ev,fn)=>{(evs[ev]??=[]).push(fn)},getCurrentDoc:()=>call('getCurrentDoc'),listDocs:()=>call('listDocs'),readDoc:f=>call('readDoc',f),writeDoc:(f,t)=>call('writeDoc',f,t),toast:m=>call('toast',m),copy:t=>call('copy',t),showPanel:()=>call('showPanel'),closePanel:()=>call('closePanel'),prompt:(m,ph)=>call('prompt',m,ph)};
  addEventListener('message',async e=>{const d=e.data||{};if(d.acm==='res'){const p=pend[d.id];delete pend[d.id];if(p)d.err?p.rej(new Error(d.err)):p.res(d.v)}
    else if(d.acm==='run'){try{await cmds[d.cmd]?.()}catch(x){call('toast','플러그인 오류: '+x.message)}}
    else if(d.acm==='ev'){for(const f of evs[d.ev]||[])try{await f(d.data)}catch(x){}}
    else if(d.acm==='boot'){MODE=d.mode||'bg';if(window.libFail&&MODE=='bg')call('toast','라이브러리를 불러오지 못했어요. 인터넷 연결을 확인해주세요');
      try{new Function('acm','acw',d.code)(acm,acm);const c=d.ctx||{};if(MODE=='block')await blocks[c.lang]?.(c);else if(MODE=='view')await views[c.view]?.(c)}catch(x){call('toast','플러그인 로드 오류: '+x.message)}
      if(MODE=='block'){const rs=()=>call('resize',Math.ceil(document.body.getBoundingClientRect().height));new ResizeObserver(rs).observe(document.body);rs()}}})};
/* 플러그인 CSS는 파일 안의 data: 자원만 허용 (외부 요청 차단). \ 는 url 을 숨겨 쓸 수 있어서 금지 */
const cssSafe=css=>{const t=String(css);if(t.includes('\\'))return false;
  const rest=t.replace(/url\(\s*(?:"data:[^"'()]*"|'data:[^"'()]*'|data:[^"'()\s]*)\s*\)/gi,' ');
  return !/url\s*\(|src\s*\(|image\s*\(|image-set|@import/i.test(rest)};
/* 외부 라이브러리: 버전이 고정된 jsDelivr(npm)·cdnjs 주소만, 최대 5개 */
const LIBRE=/^https:\/\/(cdn\.jsdelivr\.net\/npm\/(@[\w.-]+\/)?[\w.-]+@\d+\.\d+\.\d+[\w.+-]*|cdnjs\.cloudflare\.com\/ajax\/libs\/[\w.-]+\/\d+(\.\d+)+[\w.-]*)\/[\w.\/-]+\.js$/;
const libsOk=l=>l===undefined||(Array.isArray(l)&&l.length<=5&&l.every(u=>typeof u=='string'&&LIBRE.test(u)&&!u.includes('..')));
/* 플러그인 창: 숨겨둔 격리 상자를 화면에 띄워요. 제목줄(플러그인 이름, 닫기)은 프로그램이 그려요 */
function panelClose(id){const o=PL.panel;if(!o||(id&&o.id!==id))return;o.bg.remove();o.fr.style.cssText='display:none';PL.panel=null}
function panelOpen(id,name){panelClose();const fr=PL.frames[id],bg=document.createElement('div');bg.style.cssText='position:fixed;inset:0;z-index:14;background:rgba(0,0,0,.6);-webkit-app-region:no-drag';
  bg.innerHTML=`<div style="position:fixed;left:5vw;top:6vh;width:90vw;height:40px;display:flex;align-items:center;justify-content:space-between;padding:0 8px 0 16px;background:var(--panel);color:var(--tx);border-bottom:2px solid var(--ac)"><b>${esc(name)} <span class="en">플러그인</span></b><button>닫기 ✕</button></div>`;
  bg.querySelector('button').onclick=()=>panelClose();bg.onclick=e=>{if(e.target===bg)panelClose()};document.body.append(bg);
  fr.style.cssText='display:block;position:fixed;left:5vw;top:calc(6vh + 40px);width:90vw;height:calc(88vh - 40px);border:0;background:#fff;z-index:15';PL.panel={id,bg,fr}}
function plugBoot(p){if(!libsOk(p.libs))return toast(`[${p.name}] 허용되지 않는 라이브러리 주소가 있어서 실행하지 않았어요`);const libs=p.libs||[];const fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-scripts');fr.style.display='none';fr.srcdoc=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; script-src 'unsafe-inline' 'unsafe-eval' ${libs.join(' ')}; form-action 'none'">${libs.map(u=>`<script src="${u}" onerror="window.libFail=1"><\/script>`).join('')}<script>(${BOOT.toString()})()<\/script>`;fr.dataset.pid=p.id;fr.onload=()=>fr.contentWindow.postMessage({acm:'boot',code:p.code},'*');document.body.append(fr);PL.frames[p.id]=fr;
  if(p.css&&(p.permissions||[]).includes('theme')){if(!cssSafe(p.css))return toast(`[${p.name}] 외부 주소나 \\ 가 들어 있는 스타일이라 적용하지 않았어요`);const st=document.createElement('style');st.dataset.plugin=p.id;st.textContent=p.css;document.head.append(st);PL.styles[p.id]=st}}
function plugTpls(){S.tpls=S.tpls.filter(t=>!t.plugin);S.plugins.filter(p=>!(S.set.pdis||[]).includes(p.id)).forEach(p=>Object.entries(p.templates||{}).forEach(([n,tx])=>S.tpls.push({name:`🔌 ${n}.md`,text:String(tx),plugin:p.id,ro:true})))}
function plugInit(){panelClose();Object.values(PL.frames).forEach(f=>f.remove());Object.values(PL.styles).forEach(s=>s.remove());PL.frames={};PL.styles={};PL.cmds={};PL.btns={};PL.blocks={};PL.views={};PL.inst.clear();plugTpls();S.plugins.filter(p=>!(S.set.pdis||[]).includes(p.id)).forEach(plugBoot);plugBtnsRender();plugRerender()}
const plugUI=()=>{const t=curTab();if(t?.t=='plugins')renderPane(act)};
const plugRun=(id,cmd)=>PL.frames[id]?.contentWindow.postMessage({acm:'run',cmd},'*');
window.addEventListener('message',async e=>{const d=e.data;if(!d||d.acm!==1)return;const ins=[...PL.inst.keys()].find(f=>f.contentWindow===e.source),id=ins?PL.inst.get(ins).pid:Object.keys(PL.frames).find(k=>PL.frames[k].contentWindow===e.source);if(!id)return;const p=S.plugins.find(x=>x.id==id);
  const reply=(v,err)=>e.source.postMessage({acm:'res',id:d.id,v,err},'*'),has=k=>(p.permissions||[]).includes(k),need=k=>{if(!has(k))throw new Error('권한이 없어요: '+k)};
  try{let v=null;const a=d.a||[];
    if(ins&&!INST_OK.has(d.m))throw new Error('여기서는 쓸 수 없는 기능이에요');
    switch(d.m){
      case 'registerBlock':{const l=String(a[0]||'');if(!/^[a-z][\w-]{1,30}$/i.test(l)||RESERVED_LANG.has(l.toLowerCase()))throw new Error('블록 이름이 올바르지 않거나 이미 쓰는 이름이에요');if(PL.blocks[l]&&PL.blocks[l]!==id)throw new Error('다른 플러그인이 쓰는 블록 이름이에요');PL.blocks[l]=id;plugRerender();break}
      case 'registerView':{const o=a[0]||{},vid=String(o.id||'');if(!/^[\w-]{1,40}$/.test(vid))throw new Error('화면 id가 올바르지 않아요');const ic=String(o.icon||''),types=Array.isArray(o.docTypes)?o.docTypes.map(s=>String(s).trim()).filter(Boolean).slice(0,8):[];
        for(const t of types){if(CORE_TYPES.includes(t)||/[\n:]/.test(t)||t.length>20)throw new Error(`'${t}'는 문서 종류로 쓸 수 없어요`);const cur=plugViewOf(t);if(cur&&cur.pid!==id)throw new Error(`'${t}' 종류는 다른 플러그인이 쓰고 있어요`)}
        (PL.views[id]??={})[vid]={title:String(o.title||vid).slice(0,40),icon:/^[a-z0-9-]{2,30}$/.test(ic)?ic:'puzzle',types};for(const t of types)TYPES[t]??=PL.views[id][vid].icon;plugRerender();break}
      case 'openView':{const vid=String(a[0]||''),f=a[1]==null?'':String(a[1]);if(!PL.views[id]?.[vid])throw new Error('등록되지 않은 화면이에요');openTab('pview',{tag:id+':'+vid,pid:id,vid,file:f});break}
      case 'resize':{if(ins?.dataset.auto)ins.style.height=Math.max(40,Math.min(1600,Math.ceil(+a[0]||0)))+'px';break}
      case 'registerCommand':(PL.cmds[id]??=[]).push({id:String(a[0]),title:String(a[1]||a[0])});plugUI();break;
      case 'toast':toast(`[${p.name}] `+String(a[0]).slice(0,200));break;
      case 'showPanel':panelOpen(id,p.name);break;
      case 'closePanel':panelClose(id);break;
      case 'copy':need('clipboard');await navigator.clipboard.writeText(String(a[0]));break;
      case 'prompt':v=await ask(`[${p.name}] ${String(a[0]).slice(0,300)}\n(비밀번호 같은 민감한 정보는 입력하지 마세요)`,String(a[1]||'입력'));break;
      case 'addButton':{const o=a[0]||{},ic=String(o.icon||'');if(!['sidebar','titlebar','doc'].includes(o.where))throw new Error('where는 sidebar, titlebar, doc 중 하나예요');const bs=PL.btns[id]??=[];if(bs.length>=12)throw new Error('버튼은 12개까지 만들 수 있어요');if(!String(o.id||'').trim())throw new Error('버튼 id가 필요해요');
        const b={id:String(o.id).slice(0,40),where:o.where,title:String(o.title||o.id).slice(0,40),icon:/^[a-z0-9-]{2,30}$/.test(ic)?ic:'',text:/^[a-z0-9-]{2,30}$/.test(ic)?'':(ic.slice(0,2)||String(o.title||'?').slice(0,1)),types:Array.isArray(o.docTypes)?o.docTypes.map(String).slice(0,8):null};if(!bs.some(x=>x.id==b.id))bs.push(b);plugBtnsRender();break}
      case 'getCurrentDoc':{need('read');const t=curTab(),c=t?.t=='doc'?byFile(t.a.file):null;v=c?{file:c.file,name:c.name,type:c.type,folder:c.folder,tags:c.tags,text:c.text}:null;break}
      case 'listDocs':need('read');v=S.docs.map(c=>({file:c.file,name:c.name,type:c.type,folder:c.folder,tags:c.tags}));break;
      case 'readDoc':need('read');v=byFile(String(a[0]))?.text??null;break;
      case 'writeDoc':{need('write');const f=String(a[0]);if(!/^[^\\:*?"<>|]+\.md$/.test(f)||f.includes('..')||f.startsWith('/'))throw new Error('올바르지 않은 파일 이름');if(/(^|\/)claude\.md$/i.test(f))throw new Error('CLAUDE.md는 Claude 지침 파일이라 플러그인이 쓸 수 없어요');await saveDoc(f,String(a[1]));side();refreshOthers(f,ins?paneOfFrame(ins):-1);v=true;break}
      default:throw new Error('알 수 없는 기능: '+d.m)}
    reply(v)}catch(x){reply(null,x.message)}});
async function plugReload(){S.plugins=await api.pluginList();plugInit();if(curTab()?.t=='plugins')renderPane(act)}
PACT.plugins=()=>openTab('plugins');
/* ===== 확장: 문서 안 블록 / 문서 종류별 플러그인 화면 / 탭 화면 ===== */
const CORE_TYPES=['캐릭터','문서','세계관','체크리스트','칸반','로어북','컴포넌트','HTML'],RESERVED_LANG=new Set(['image','prompt','html','htm','svg','jsx','js','javascript','css','json','md','text','txt']),INST_OK=new Set(['toast','copy','listDocs','readDoc','getCurrentDoc','writeDoc','prompt','resize','openView']),PVARS=['--bg','--panel','--tx','--mu','--ac','--bd','--line'];
const paneOfFrame=fr=>{const n=fr.closest('.pane')?.dataset.pi;return n==null?-1:+n};
const plugViewOf=t=>{if(!t)return null;for(const[pid,vs]of Object.entries(PL.views))for(const[vid,v]of Object.entries(vs))if(v.types.includes(t))return{pid,vid};return null};
const pvHost=c=>{const v=plugViewOf(c.type);return`<div class="pvhost" data-pid="${esc(v.pid)}" data-vid="${esc(v.vid)}" data-file="${esc(c.file)}" style="height:calc(100vh - 260px);min-height:420px;margin:12px 0"></div>`};
const pvTab=a=>PL.views[a.pid]?.[a.vid]?`<div class="pvhost" data-pid="${esc(a.pid)}" data-vid="${esc(a.vid)}" data-file="${esc(a.file||'')}" style="height:calc(100vh - 150px);min-height:420px"></div>`:'<div class="empty">이 화면을 만든 플러그인이 아직 불러와지지 않았거나 꺼져 있어요</div>';
const plugTT=b=>{const v=PL.views[b.a.pid]?.[b.a.vid];return[`<i data-lucide="${v?.icon||'puzzle'}"></i>`,v?.title||'플러그인']};
const plugRerender=()=>{clearTimeout(PL.rt);PL.rt=setTimeout(()=>{if(typeof panes=='undefined')return;panes.forEach((p,i)=>{const b=p.tabs[p.cur];if(b&&!b.a.edit&&!b.a.form&&(b.t=='pview'||(b.t=='doc'&&byFile(b.a.file))))renderPane(i)})},80)};
function plugFrame(p,mode,ctx,box,auto){const libs=p.libs||[];if(!libsOk(libs)){box.textContent='허용되지 않는 라이브러리 주소가 있어요';return}
  const cs=getComputedStyle(document.documentElement),vars=PVARS.map(k=>[k,cs.getPropertyValue(k).trim()]).filter(([k,v])=>v&&!/[;{}<>\\]/.test(v)).map(([k,v])=>k+':'+v).join(';');
  const fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-scripts');fr.dataset.pid=p.id;if(auto)fr.dataset.auto='1';
  fr.style.cssText='border:0;width:100%;display:block;background:transparent;'+(auto?'height:80px':'height:100%');
  fr.srcdoc=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; script-src 'unsafe-inline' 'unsafe-eval' ${libs.join(' ')}; form-action 'none'">${libs.map(u=>`<script src="${u}" onerror="window.libFail=1"><\/script>`).join('')}<style>:root{${vars}}html,body{margin:0}body{color:var(--tx,#222);font:14px sans-serif}</style><script>(${BOOT.toString()})()<\/script>`;
  fr.onload=()=>fr.contentWindow.postMessage({acm:'boot',code:p.code,mode,ctx},'*');
  for(const[f]of PL.inst)if(!f.isConnected)PL.inst.delete(f);
  PL.inst.set(fr,{pid:p.id});box.replaceChildren(fr)}
function plugMount(el){const pe=el.closest('.pane'),pi=pe?+pe.dataset.pi:-1,tab=panes[pi]?.tabs[panes[pi].cur];
  if(el.classList.contains('pblk')){const lang=el.dataset.lang,p=S.plugins.find(x=>x.id==PL.blocks[lang]);if(!p)return;plugFrame(p,'block',{lang,text:el.dataset.code||'',file:tab?.a?.file||null},el,true)}
  else{const p=S.plugins.find(x=>x.id==el.dataset.pid),vid=el.dataset.vid,file=el.dataset.file||null,c=file?byFile(file):null;if(!p){el.textContent='이 화면을 그리는 플러그인이 꺼져 있거나 설치되어 있지 않아요';return}
    plugFrame(p,'view',{view:vid,file,name:c?.name||null,text:c?.text??null},el,false)}}
function plugDecorate(pe){pe.querySelectorAll('.pvhost').forEach(plugMount);const bl=[...pe.querySelectorAll('.pblk')];if(!bl.length)return;
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){io.unobserve(en.target);plugMount(en.target)}}),{rootMargin:'200px'});
  bl.slice(0,20).forEach(b=>io.observe(b));bl.slice(20).forEach(b=>{b.textContent='플러그인 블록은 문서당 20개까지 보여줘요'})}
function plugEv(ev,data){const send=(w,pid)=>{const p=S.plugins.find(x=>x.id==pid);if(p&&(p.permissions||[]).includes('read'))try{w.postMessage({acm:'ev',ev,data},'*')}catch{}};
  Object.entries(PL.frames).forEach(([pid,f])=>f.contentWindow&&send(f.contentWindow,pid));PL.inst.forEach((m,f)=>f.isConnected&&f.contentWindow&&send(f.contentWindow,m.pid))}
const plugEvD=(ev,data)=>{const k=ev+data.file;PL.et??={};clearTimeout(PL.et[k]);PL.et[k]=setTimeout(()=>plugEv(ev,data),300)};

PACT.pcmd=d=>plugRun(d.dataset.pid,d.dataset.cmd);
PACT.ptog=async d=>{const id=d.dataset.pid,l=S.set.pdis||[];await setS({pdis:l.includes(id)?l.filter(x=>x!=id):[...l,id]});await plugReload()};
PACT.prm=async d=>{const p=S.plugins.find(x=>x.id==d.dataset.pid);if(!p||!await ask(`'${p.name}' 플러그인을 삭제할까요?`))return;await api.pluginRemove(p.id);await plugReload();toast('플러그인을 삭제했어요')};
PACT.plugfolder=()=>api.open(S.vault+'/plugins');
PACT.plugimport=async()=>{const r=await api.pluginPick();if(!r)return;if(r.error)return toast(r.error);const p=r.plugin,perms=(p.permissions||[]).map(k=>PERMS[k]||k),dup=S.plugins.some(x=>x.id==p.id);
  if(!await ask(`'${p.name}' v${p.version||'?'} ${p.author?'('+p.author+') ':''}을(를) ${dup?'덮어써서 ':''}설치할까요?\n요청 권한: ${perms.join(', ')||'없음'}${p.css?' / 스타일 변경':''}${p.libs?.length?'\n인터넷에서 불러오는 코드:\n'+[].concat(p.libs).join('\n'):''}\n출처를 아는 플러그인만 설치하세요.`,undefined,undefined,'설치'))return;
  if(!await api.pluginSave(p))return toast('설치하지 못했어요');await plugReload();toast('플러그인을 설치했어요')};
PACT.plugsample=async()=>{const s={id:'sample-wordcount',name:'글자 수 세기 (샘플)',version:'1.0.0',author:'ACM',description:'현재 열린 문서의 글자 수와 단어 수를 알려줘요. 새 항목 템플릿도 하나 추가해요.',permissions:['read'],templates:{'샘플 메모':'---\n종류: 문서\n이름: \n태그: \n---\n## 메모\n\n'},code:"acm.registerCommand('count','현재 문서 글자 수',async()=>{const d=await acm.getCurrentDoc();if(!d)return acm.toast('열린 문서가 없어요');const t=d.text;acm.toast(d.name+': '+t.length+'자, '+(t.trim().split(/\\s+/).length)+'단어')})"};
  if(await api.saveText('sample-wordcount','acmplugin',JSON.stringify(s,null,2)))toast('샘플 플러그인을 저장했어요. 가져오기로 설치해보세요')};
/* 제보 */
const diagText=()=>{const i=S.info||{};return`ACM ${i.version||'?'} / Electron ${i.electron||'?'} / ${i.os||'?'}\n문서 ${S.docs.length}개, 플러그인 ${S.plugins.length}개\n최근 오류: ${ERRLOG.slice(-5).join(' | ')||'없음'}`};
const feedbackSection=()=>{const c=(S.info||{}).cfg||{},ok=!!(c.feedbackUrl||c.chatUrl||c.email);
  return`<section><h3>건의 · 버그 제보</h3><div class="sr col"><span>문제가 생기거나 바라는 기능이 있으면 알려주세요. 아래 진단 정보가 함께 전달되면 원인을 찾기 쉬워요. (내 문서 내용이나 이름·이메일은 포함되지 않아요)</span><pre class="diag">${esc(diagText())}</pre><div class="wrapbtn"><button class="pri" data-act="fb" ${ok?'':'disabled title="배포자가 연결하지 않았어요"'}>건의 · 버그 제보하기</button></div></div>
  ${ok?'':'<p class="mu">제보 창구가 아직 연결되지 않았어요. (만드는 분: 프로그램 폴더의 app.config.json에 주소를 적으면 버튼이 켜져요)</p>'}</section>`};
PACT.fb=async()=>{const c=S.info.cfg,u=(c.feedbackUrl||c.chatUrl||'').replace(/\/$/,'');
  if(u){if(/github\.com\/[^/]+\/[^/]+\/issues/.test(u))return api.open(`${u}/new?body=${encodeURIComponent('\n\n---\n'+diagText())}`);await navigator.clipboard.writeText(diagText());toast('진단 정보를 복사했어요. 필요하면 제보 글에 붙여넣어주세요 (자동으로 전송되지 않아요)');return api.open(u)}
  api.open(`mailto:${c.email}?subject=${encodeURIComponent('ACM 건의/버그 제보')}&body=${encodeURIComponent('\n\n---\n'+diagText())}`)};
/* Claude 점검 + 앱 없이 쓰기 */
const claudeSection=()=>`<section><h3>Claude와 함께 쓰기 (모든 요금제)</h3><div class="sr col"><span>폴더의 문서를 하나로 묶어서 claude.ai 채팅창에 붙여넣거나 첨부하고, Claude의 답변을 다시 가져와요.</span><div class="wrapbtn"><select id="bfold">${['',...folderList()].map(f=>`<option value="${esc(f)}">${f?esc(f):'(전체)'}</option>`).join('')}</select><button data-act="bundlecopy">묶음 복사</button><button data-act="bundlesave">파일로 저장</button><button class="pri" data-act="claudeimport">Claude 답변 가져오기</button></div></div>
  <ol class="mu"><li>폴더를 고르고 <b>묶음 복사</b> (폴더 우클릭 메뉴에서도 돼요)</li><li>claude.ai 채팅창에 붙여넣고 요청해요. 예: “아린 시트의 성격 부분을 더 채워줘”. 길면 <b>파일로 저장</b>해서 첨부하세요</li><li>Claude의 답변을 복사해서 <b>Claude 답변 가져오기</b>에 붙여넣으면, 수정된 문서와 새 문서를 골라서 한 번에 적용해요 (Ctrl+Z로 되돌릴 수 있어요)</li></ol></section>
  <section><h3>Claude 앱 연동 (폴더에 직접 접근)</h3><div class="sr col"><span>${esc(S.claudeMsg||'Claude 앱이 내 폴더를 직접 읽고 쓰게 해요. Claude 앱에서 유료 요금제 전용으로 안내되는 기능이에요.')}</span><div class="wrapbtn"><button data-act="claudecheck">연결 점검</button><button class="pri" data-act="claude">자동 연동 설정</button></div></div>
  ${S.claudeDiag?`<pre class="diag">${esc(S.claudeDiag)}</pre>`:''}<p class="mu">무료 계정은 이 방법을 쓸 수 없어서 위의 “모든 요금제” 방법을 쓰세요. 유료 요금제라면 [자동 연동 설정] 후 [연결 점검]으로 상태를 확인할 수 있어요.</p></section>`;
const bundleText=folder=>{const ds=S.docs.filter(d=>inF(d,folder)),g=S.guides[folder]||'';return`# ACM 작업 폴더: ${folder||'(전체)'}\n\n아래는 AI 채팅 캐릭터 설정 문서 모음이에요. 문서는 '=== 문서: 이름 (파일경로) ===' 줄로 구분돼요.\n[답변 규칙] 문서를 수정하거나 새로 만들 때는, 문서마다 위와 똑같은 '=== 문서: 이름 (파일경로) ===' 줄로 시작하고 그 아래에 문서 전체 내용(맨 위 --- 정보 블록 + 마크다운)을 빠짐없이 써주세요. 새 문서는 파일경로를 비워도 돼요. 설명이나 인사말은 문서 줄 밖(맨 앞)에만 써주세요.\n`+(g?`\n## 폴더 지침\n${g}\n`:'')+ds.map(d=>`\n=== 문서: ${d.name} (${d.file}) ===\n${d.text}`).join('\n')};
PACT.bundlecopy=async()=>{const t=bundleText($('#bfold').value);await navigator.clipboard.writeText(t);toast(`${t.length.toLocaleString()}자를 복사했어요${t.length>60000?' (길어서 파일로 첨부하는 게 나을 수 있어요)':''}`)};
PACT.bundlesave=async()=>{const f=$('#bfold').value;if(await api.saveText('ACM_'+(f||'전체').replace(/[\\/]/g,'_'),'md',bundleText(f)))toast('파일로 저장했어요. Claude 채팅에 첨부하세요')};
PACT.claudecheck=async()=>{const r=await api.claudeCheck(),L=['설정 파일 위치:',...r.files.map(f=>` ${f.exists?(f.bad?'⚠ 형식 오류':f.has?'✔ ACM 연결됨':'• 있음 (ACM 연결 없음)'):f.dir?'• 폴더만 있음':'✘ 없음'}  ${f.path}`),`npx(Node.js): ${r.npx.ok?'✔ '+r.npx.v:'✘ 찾을 수 없어요 — Node.js가 설치/등록돼 있어야 해요'}`,`Claude 로그 폴더: ${r.logsExist?'있음':'없음'}`,''];
  const any=r.files.some(f=>f.exists||f.dir),has=r.files.some(f=>f.has);
  L.push(!any?'→ Claude 데스크탑 설정 폴더를 찾지 못했어요. 앱을 설치하고 한 번 실행·로그인한 뒤 다시 점검하세요.':!r.npx.ok?'→ npx를 못 찾아서 Claude가 폴더 서버를 켤 수 없어요. Node.js를 설치하고 PC를 재시작해보세요.':!has?'→ [자동 연동 설정]을 먼저 눌러주세요.':'→ 설정은 정상이에요. Claude 앱을 트레이까지 완전히 종료한 뒤 다시 켜고, 채팅창 아래 도구(커넥터) 목록에 acm가 보이는지 확인하세요. 보이지 않으면 요금제 제한일 수 있으니 아래 "앱 없이 쓰기"를 쓰세요.');
  S.claudeDiag=L.join('\n');renderPane(act)};
PACT.claudelogs=()=>api.open(S.vault.replace(/[\\/][^\\/]*$/,'')+'');

/* Claude 답변 가져오기 */
function parseBundle(t){const ms=[...t.matchAll(/^[ \t]*={3,}[ \t]*문서:[ \t]*(.+?)(?:[ \t]*\(([^)\n]*)\))?[ \t]*={3,}[ \t]*$/gm)];
  return ms.map((m,i)=>{let body=t.slice(m.index+m[0].length,i+1<ms.length?ms[i+1].index:t.length).replace(/^\r?\n/,'');const f=body.trim().match(/^```[\w-]*\n([\s\S]*?)\n```\s*$/);if(f)body=f[1];return{name:m[1].trim(),file:(m[2]||'').trim(),text:body.replace(/\s+$/,'')+'\n'}})}
function impPlan(){const fold=$('#ifold')?.value||'';return parseBundle($('#itext')?.value||'').map(e=>{const ex=(e.file&&byFile(e.file))||S.docs.find(d=>d.name==e.name);let text=e.text;
  if(!/^---\n/.test(text))text=ex?(ex.fm||'')+text:`---\n종류: 문서\n이름: ${e.name}\n태그: \n---\n`+text;
  return{e,ex,text,file:ex?ex.file:fileFor(fold,e.name)}})}
function impPreview(){const pl=impPlan(),box=$('#iprev');if(!box)return;box.innerHTML=pl.length?pl.map((p,i)=>`<label class="ipr"><input type="checkbox" data-ii="${i}" checked><b>${esc(p.e.name)}</b><span class="kw">${p.ex?'수정':'새 문서'}</span><span class="mu">${p.ex?`${p.ex.text.length}자 → ${p.text.length}자`:`${p.text.length}자`} · ${esc(p.file)}</span></label>`).join(''):'<div class="mu">아직 인식된 문서가 없어요. 답변에 “=== 문서: 이름 (파일경로) ===” 줄이 있어야 해요.</div>'}
function claudeImport(folder=''){$('#modal').innerHTML=`<div class="sheet imp"><div class="shd"><b>Claude 답변 가져오기</b><span class="en">Import</span></div><div class="impb"><p class="mu">Claude의 답변을 통째로 붙여넣으세요. 문서별로 나눠서 어떤 문서가 바뀌는지 보여준 뒤, 고른 것만 적용해요.</p><div class="nrow"><label class="mu">새 문서를 만들 폴더</label><select id="ifold">${['',...folderList()].map(f=>`<option value="${esc(f)}" ${f==folder?'selected':''}>${f?esc(f):'(최상위)'}</option>`).join('')}</select></div><textarea id="itext" placeholder="여기에 Claude 답변을 붙여넣기 (Ctrl+V)"></textarea><div id="iprev"></div></div><div class="row"><button data-act="cancel">닫기</button><button class="pri" data-act="iapply">선택한 문서 적용</button></div></div>`;$('#modal').classList.add('on');impPreview();$('#itext').focus()}
document.addEventListener('input',e=>{if(e.target.id=='itext'||e.target.id=='ifold')impPreview()});
PACT.claudeimport=()=>claudeImport($('#bfold')?.value||'');
PACT.iapply=async()=>{const pl=impPlan(),ok=[...document.querySelectorAll('[data-ii]:checked')].map(x=>pl[+x.dataset.ii]).filter(Boolean);if(!ok.length)return toast('적용할 문서를 선택하세요');
  for(const p of ok)await saveDoc(p.file,p.text);closeModal();render();toast(`${ok.length}개 문서를 적용했어요`)};

/* 업데이트 확인 */
const verNum=v=>String(v).replace(/^v/i,'').split(/[.-]/).map(x=>parseInt(x)||0);
const isNewer=(a,b)=>{const x=verNum(a),y=verNum(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0}return false};
async function checkUpdate(manual){const r=await api.checkUpdate();
  if(!r.ok){if(manual)toast(r.error=='norepo'?'업데이트 주소가 아직 연결되지 않았어요':'업데이트를 확인하지 못했어요 (인터넷 연결을 확인하세요)');return}
  if(!isNewer(r.latest,r.current)){if(manual)toast(`이미 최신 버전이에요 (v${r.current})`);return}
  if(!manual&&S.set.skipVer===r.latest)return;updateDialog(r)}
function updateDialog(r){$('#modal').innerHTML=`<div class="dlg upd"><div class="shd"><b>업데이트 안내</b><span class="en">Update</span></div><p>새로운 업데이트 버전이 출시되었습니다.<br>업데이트 할까요?</p><div class="uver"><span class="mu">현재 v${esc(r.current)}</span> &rarr; <b>v${esc(r.latest)}</b></div>${r.notes?`<pre class="unotes">${esc(r.notes)}</pre>`:''}<div class="row upr"><button data-act="updskip" data-ver="${esc(r.latest)}">이번 버전 건너뛰기</button><span class="bsep"></span><button data-act="updno">아니요</button><button class="pri" data-act="updyes" data-url="${esc(r.url)}">예</button></div></div>`;$('#modal').classList.add('on')}
PACT.updyes=d=>{api.open(d.dataset.url);closeModal()};
PACT.updno=()=>closeModal();
PACT.updskip=async d=>{await setS({skipVer:d.dataset.ver});closeModal();toast(`v${d.dataset.ver}은(는) 건너뛸게요. 다음 버전부터 다시 알려드려요`)};
PACT.updcheck=()=>checkUpdate(true);
PACT.updunskip=async()=>{await setS({skipVer:''});renderPane(act);toast('건너뛰기를 취소했어요')};
document.addEventListener('change',e=>{if(e.target.dataset?.upauto!=null)setS({autoUpdate:e.target.checked})});
const updateSection=()=>{const c=(S.info||{}).cfg||{},ok=/^[\w.-]+\/[\w.-]+$/.test(String(c.githubRepo||'').trim());
  return`<section><h3>업데이트</h3><div class="sr col"><span>현재 버전 v${esc((S.info||{}).version||'?')}${S.set.skipVer?` · 건너뛴 버전: v${esc(S.set.skipVer)}`:''}</span><div class="wrapbtn"><label class="chk"><input type="checkbox" data-upauto ${S.set.autoUpdate===false?'':'checked'}>시작할 때 새 버전 확인</label><button data-act="updcheck" ${ok?'':'disabled title="배포자가 연결하지 않았어요"'}>지금 확인</button>${S.set.skipVer?'<button data-act="updunskip">건너뛰기 취소</button>':''}</div></div>
  ${ok?'':'<p class="mu">업데이트 주소(GitHub 저장소)가 아직 연결되지 않았어요. (만드는 분: app.config.json의 githubRepo에 "아이디/저장소이름"을 적으세요)</p>'}</section>`};

/* 플러그인 버튼 / 분류 / 검색 */
const pbHtml=(b,pid)=>`<button class="pbtn" data-act="pbtn" data-pid="${esc(pid)}" data-bid="${esc(b.id)}" title="${esc(b.title)} · ${esc(S.plugins.find(p=>p.id==pid)?.name||pid)}">${b.icon?`<i data-lucide="${b.icon}"></i>`:esc(b.text)}</button>`;
const plugBtns=(w,c)=>Object.entries(PL.btns).flatMap(([pid,bs])=>bs.filter(b=>b.where==w&&(w!='doc'||!b.types||b.types.includes(c?.type))).map(b=>pbHtml(b,pid))).join('');
const plugDocBtns=c=>plugBtns('doc',c);
function plugBtnsRender(){const m=document.getElementById('pmenu'),t=document.getElementById('ptb');if(m)m.innerHTML=plugBtns('sidebar');if(t)t.innerHTML=plugBtns('titlebar');lucide.createIcons();
  if(Object.values(PL.btns).some(bs=>bs.some(b=>b.where=='doc'))){clearTimeout(PL.dt);PL.dt=setTimeout(()=>panes.forEach((p,i)=>{const b=p.tabs[p.cur];if(b?.t=='doc'&&!b.a.edit&&!b.a.form)renderPane(i)}),60)}}
PACT.pbtn=d=>plugRun(d.dataset.pid,d.dataset.bid);
const pfName=s=>String(s||'').replace(/[\\/:*?"<>|]/g,'_').trim().slice(0,30);
const pfAll=()=>[...new Set(['기타',...(S.set.pfolders||[]),...S.plugins.map(plugCat)])];
async function plugMove(id,to){to=pfName(to)||'기타';const p=S.plugins.find(x=>x.id==id);if(!p||plugCat(p)==to)return;const pf=S.set.pfolders||[];await setS({pcat:{...(S.set.pcat||{}),[id]:to},pfolders:to=='기타'||pf.includes(to)?pf:[...pf,to]});if(curTab()?.t=='plugins')renderPane(act);toast(`'${p.name}'을(를) '${to}' 폴더로 옮겼어요`)}
PACT.pcat=d=>{const p=S.plugins.find(x=>x.id==d.dataset.pid);if(!p)return;const cur=plugCat(p);$('#modal').innerHTML=`<div class="dlg"><div class="shd"><b>폴더로 옮기기</b><span class="en">${esc(p.name)}</span></div><div class="pickl">${pfAll().map(k=>`<button data-act="pmoveto" data-pid="${esc(p.id)}" data-to="${esc(k)}" class="${k==cur?'on':''}">${esc(k)}${k==cur?' (현재)':''}</button>`).join('')}<button data-act="pmovenew" data-pid="${esc(p.id)}">＋ 새 폴더 만들어서 옮기기</button></div><div class="row"><button data-act="cancel">닫기</button></div></div>`;$('#modal').classList.add('on')};
PACT.pmoveto=async d=>{closeModal();await plugMove(d.dataset.pid,d.dataset.to)};
PACT.pmovenew=async d=>{closeModal();const n=await ask('새 폴더 이름','예: 도구');if(n)await plugMove(d.dataset.pid,n)};
PACT.pfnew=async()=>{const n=pfName(await ask('새 플러그인 폴더 이름','예: 도구'));if(!n)return;if(pfAll().includes(n))return toast('같은 이름의 폴더가 이미 있어요');await setS({pfolders:[...(S.set.pfolders||[]),n]});renderPane(act);toast(`'${n}' 폴더를 만들었어요`)};
PACT.pfren=async d=>{const old=d.dataset.pf,n=pfName(await ask('폴더 새 이름','폴더 이름',old));if(!n||n==old)return;if(pfAll().includes(n))return toast('같은 이름의 폴더가 이미 있어요');const pc={...(S.set.pcat||{})};S.plugins.forEach(p=>{if(plugCat(p)==old)pc[p.id]=n});await setS({pcat:pc,pfolders:[...(S.set.pfolders||[]).filter(x=>x!=old),n]});renderPane(act)};
PACT.pfdel=async d=>{const k=d.dataset.pf,m=S.plugins.filter(p=>plugCat(p)==k);if(!await ask(`'${k}' 폴더를 삭제할까요?`+(m.length?`\n안에 있는 플러그인 ${m.length}개는 삭제되지 않고 '기타' 폴더로 옮겨져요.`:'')))return;const pc={...(S.set.pcat||{})};m.forEach(p=>pc[p.id]='기타');await setS({pcat:pc,pfolders:(S.set.pfolders||[]).filter(x=>x!=k)});renderPane(act)};
let pdrag=null;
document.addEventListener('dragstart',e=>{const c=e.target.closest?.('.pcard[data-pcid]');if(c){pdrag=c.dataset.pcid;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',pdrag)}});
document.addEventListener('dragover',e=>{if(!pdrag)return;const g=e.target.closest?.('.pgrp[data-pf]');document.querySelectorAll('.pgrp.pdrop').forEach(x=>x!=g&&x.classList.remove('pdrop'));if(g){e.preventDefault();g.classList.add('pdrop')}});
document.addEventListener('drop',e=>{if(!pdrag)return;const g=e.target.closest?.('.pgrp[data-pf]'),id=pdrag;pdrag=null;document.querySelectorAll('.pdrop').forEach(x=>x.classList.remove('pdrop'));if(g){e.preventDefault();plugMove(id,g.dataset.pf)}});
document.addEventListener('dragend',()=>{pdrag=null;document.querySelectorAll('.pdrop').forEach(x=>x.classList.remove('pdrop'))});
document.addEventListener('click',e=>{if(e.target.closest?.('.pgs button'))e.preventDefault()},true);
document.addEventListener('input',e=>{if(e.target.dataset?.psearch==null)return;const q=e.target.value.trim().toLowerCase(),root=e.target.closest('.pb');root.querySelectorAll('.pcard').forEach(c=>c.style.display=!q||c.dataset.hay.includes(q)?'':'none');root.querySelectorAll('.pgrp').forEach(g=>{const any=[...g.querySelectorAll('.pcard')].some(c=>c.style.display!='none');g.style.display=!q||any?'':'none';if(q&&any)g.open=true})});
document.addEventListener('change',e=>{const k=e.target.dataset?.sck;if(k){setS({[k]:e.target.checked});if(k=='restoreTabs'&&!e.target.checked)setS({session:null})}});
