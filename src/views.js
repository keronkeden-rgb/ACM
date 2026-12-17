const pic=c=>c.img?`<img src="${esc(img(c.img))}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'ph',textContent:'?'}))">`:`<div class="ph">${esc(c.name[0]||'?')}</div>`;
const tagA=t=>`<a class="tag" data-tag="${esc(t)}">${esc(t)}</a>`;
const poolDocs=(a,skip)=>S.docs.filter(c=>inF(c,a.folder)&&(skip=='gender'||!a.gender||c.gender==a.gender)&&(skip=='tag'||!a.tag||c.tags.includes(a.tag)));
const fixF=a=>{if(a.tag&&!poolDocs(a,'tag').some(c=>c.tags.includes(a.tag)))a.tag='';if(a.gender&&!poolDocs(a,'gender').some(c=>c.gender==a.gender))a.gender=''};
const selF=(a,all)=>(fixF(a),`<select data-f="folder"><option value="">${all}</option>${folderList().map(v=>`<option value="${esc(v)}" ${a.folder==v?'selected':''}>${esc(v)}</option>`).join('')}</select>`);
const sel=(a,k,all,vals)=>`<select data-f="${k}"><option value="">${all}</option>${vals.map(v=>`<option ${a[k]==v?'selected':''}>${esc(v)}</option>`).join('')}</select>`;
const inF=(c,f)=>!f||c.folder==f||c.folder.startsWith(f+'/');
const filt=a=>c=>inF(c,a.folder)&&(!a.gender||c.gender==a.gender)&&(!a.tag||c.tags.includes(a.tag))&&(!a.q||(c.name+c.text).toLowerCase().includes(a.q.toLowerCase()));
const bar=a=>`<div class="bar">${selF(a,'전체 폴더')}${sel(a,'gender','전체 성별',[...new Set(poolDocs(a,'gender').map(c=>c.gender).filter(Boolean))].sort())}${sel(a,'tag','전체 태그',[...new Set(poolDocs(a,'tag').flatMap(c=>c.tags))].sort())}<select data-f="sort">${SORTS.map(([v,l])=>`<option value="${v}" ${a.sort==v?'selected':''}>${l}</option>`).join('')}</select><input data-f="q" placeholder="검색" value="${esc(a.q||'')}"></div>`;
const vh=(t,en)=>`<div class="vh"><h2>${t}</h2><span class="en">${en}</span></div>`;
marked.use({gfm:true,breaks:true});
const SORTS=[['name','이름순'],['name-desc','이름 역순'],['mod-desc','최근 수정순'],['mod-asc','오래된 수정순'],['cre-desc','최근 생성순'],['cre-asc','오래된 생성순']];
const sortFn=k=>({name:(a,b)=>a.name.localeCompare(b.name),'name-desc':(a,b)=>b.name.localeCompare(a.name),'mod-desc':(a,b)=>b.mtime-a.mtime,'mod-asc':(a,b)=>a.mtime-b.mtime,'cre-desc':(a,b)=>b.ctime-a.ctime,'cre-asc':(a,b)=>a.ctime-b.ctime}[k]||((a,b)=>a.name.localeCompare(b.name)));
let ck=0;
function footnotes(b){const defs={};b=b.replace(/^\[\^([^\]\s]+)\]:[ \t]*(.*(?:\n(?: {2,}|\t).*)*)$/gm,(m,id,t)=>{defs[id]=t.replace(/\n[ \t]+/g,' ').trim();return''});
  const order=[];b=b.replace(/\[\^([^\]\s]+)\](?!:)/g,(m,id)=>{if(!(id in defs))return m;if(!order.includes(id))order.push(id);return`<sup class="fnref" id="fnr-${esc(id)}"><a data-fnref="${esc(id)}">${order.indexOf(id)+1}</a></sup>`});
  return{b,fn:order.length?`<section class="footnotes"><hr><ol>${order.map(id=>`<li id="fn-${esc(id)}">${marked.parseInline(defs[id])} <a class="fnback" data-fnback="${esc(id)}">↩</a></li>`).join('')}</ol></section>`:''}}
const preHtml=h=>h.replace(/<li>(<input (?:checked="" )?disabled="" type="checkbox">)([\s\S]*?)(?=<ul|<ol|<\/li>)/g,(m,i,t)=>`<li class="task${/checked/.test(i)?' done':''}">${i}<span class="tt">${t}</span>`)
  .replace(/<li><p>(<input (?:checked="" )?disabled="" type="checkbox">)/g,(m,i)=>`<li class="task${/checked/.test(i)?' done':''}"><p>${i}`)
  .replace(/<blockquote>\s*<p>\[!(\w+)\][ \t]*([^<\n]*)/g,(m,t,ti)=>`<blockquote class="callout c-${t.toLowerCase()}"><p><b class="ctitle">${ti||t.toUpperCase()}</b>`);
/* 문서 속 HTML 정화: 허용한 태그·속성만 남겨요 */
const OKTAG=new Set('a abbr b blockquote br button caption center code col colgroup dd del details div dl dt em figcaption figure font h1 h2 h3 h4 h5 h6 hr i img input ins kbd li mark ol p pre q s section small span strong sub summary sup table tbody td tfoot th thead tr u ul'.split(' '));
const OKATTR=new Set('class href src alt title width height align colspan rowspan start open type checked disabled color style data-char data-tag data-ck data-fnref data-fnback data-p data-lang data-code data-cp1 data-lucide'.split(' '));
function clean(html){const t=document.createElement('template');t.innerHTML=html;
  for(const el of[...t.content.querySelectorAll('*')]){const tag=el.localName;if(!OKTAG.has(tag)||(tag=='input'&&el.getAttribute('type')!='checkbox')){el.remove();continue}
    for(const{name,value}of[...el.attributes]){const x=value.trim();
      if(!(OKATTR.has(name)||(name=='id'&&/^fnr?-/.test(x)))||(name=='href'&&!/^(https?:|mailto:|#)/i.test(x))||(name=='src'&&/^(file:\/\/(?!\/)|\\\\|\/\/)/i.test(x))||(name=='style'&&/url|position|\\/i.test(x)))el.removeAttribute(name)}}
  return t.innerHTML}
function mdHtml(b){ck=0;const bl=[];
  b=b.replace(/```([\w-]*)[ \t]*([^\n]*)\n([\s\S]*?)```/g,(m,l,t,c)=>{bl.push({l,t:t.trim(),c:c.replace(/\n$/,'')});return`\n\n@@B${bl.length-1}@@\n\n`})
   .replace(/!\[([^\]]*)\]\(((?:[^()\n]|\([^()\n]*\))+)\)/g,(m,a,p)=>`![${a}](${img(p)})`)
   .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(m,n,al)=>`<a class="wl${byName(n.trim())?'':' new'}" data-char="${esc(n.trim())}">${esc((al||n).trim())}</a>`)
   .replace(/(^|\s)#([^\s#<"]+)/gm,(m,s,t)=>s+tagA(t)).replace(/==([^=\n]+)==/g,'<mark>$1</mark>');
  const fnr=footnotes(b);b=fnr.b;
  return clean(preHtml(marked.parse(b)+fnr.fn).replace(/<table>/g,'<div class="tbw"><table>').replace(/<\/table>/g,'</table></div>').replace(/<input (checked="" )?disabled="" type="checkbox">/g,(m,c)=>`<input type="checkbox" data-ck="${ck++}" ${c?'checked':''}>`)
   .replace(/(?:<p>)?@@B(\d+)@@(?:<\/p>)?/g,(m,i)=>{const x=bl[i],im=x.l=='image'||x.l=='prompt';if(typeof PL!='undefined'&&PL.blocks[x.l])return`<div class="pblk" data-lang="${esc(x.l)}" data-code="${esc(x.c)}" style="min-height:60px;margin:10px 0"></div>`;return`<div class="prompt${im?' img':''}" data-p="${esc(x.c)}" data-lang="${esc(x.l)}"><div class="ph2"><i data-lucide="${im?'image':'code'}"></i><b>${esc(x.t||(im?'이미지 프롬프트':x.l||'복사'))}</b>${/^(html?|svg)$/i.test(x.l)?'<button class="cpx" data-cp1 title="줄바꿈 없이 한 줄로 만들어 복사">한 줄 복사</button>':''}<button class="cp">COPY</button></div><pre>${esc(x.c)}</pre></div>`}))}
function kparse(body){const cols=[];body.split('\n').forEach(l=>{let m;if(m=l.match(/^##\s+(.*)/))cols.push({t:m[1].trim(),items:[]});else if((m=l.match(/^\s*[-*] (?:\[[ x]\] )?(.+)/))&&cols.length)cols.at(-1).items.push(m[1])});return cols}
const kanban=c=>`<div class="kb" data-kb="${c.file}">${kparse(c.body).map((col,i)=>`<div class="kcol"><div class="khd"><b><span>${String(i+1).padStart(2,'0')}</span></b><span data-kt contenteditable="true">${esc(col.t)}</span><small>${col.items.length}</small><button class="kx" data-kcdel title="열 삭제"><i data-lucide="trash-2"></i></button></div>
  <div class="klist">${col.items.map(x=>`<div class="kcard"><span>${esc(x)}</span><button data-kedit title="수정"><i data-lucide="pencil"></i></button><button data-kdel title="삭제"><i data-lucide="x"></i></button></div>`).join('')}</div><input class="kadd" placeholder="+ 카드 추가 (Enter)"></div>`).join('')}<div class="kcol"><input class="kaddcol" placeholder="+ 새 열 (Enter)"></div></div>`;
const loreCard=(e,i)=>`<div class="lcard"><div class="lh"><button class="lt" data-ltoggle title="접기/펼치기">&#9662;</button><b class="ln">${String(i+1).padStart(2,'0')}</b><input data-lf="title" placeholder="제목 (선택)" value="${esc(e.title)}"><span class="lbadge">ACTIVE</span><button data-ldel title="항목 삭제">&#10005;</button></div><div class="lbody"><div class="lk"><input data-lf="keys" placeholder="키워드 (쉼표로 구분, /정규식/도 가능)" value="${esc(e.keys.join(', '))}"><button class="cpb" data-lcopy="keys">키워드 복사</button></div><div class="lc"><textarea data-lf="content" rows="5" placeholder="내용">${esc(e.content)}</textarea><button class="cpb" data-lcopy="content">본문 복사</button></div></div></div>`;
const loreView=c=>`<div class="lore" data-lore="${esc(c.file)}"><div class="lbar"><button data-act="lorenew">＋ 항목 추가</button><button data-act="lfold">모두 접기</button><button data-act="lunfold">모두 펼치기</button><button data-act="csv">CSV 내보내기</button><input class="lsearch" data-lsearch placeholder="제목, 키워드, 내용 검색 (Ctrl+F)"><span class="lscnt mu"></span></div>
  <div class="ltest"><div class="en">Keyword Test</div><div class="lrow"><textarea data-ltest rows="2" placeholder="여기에 채팅 입력을 넣어보세요. 어떤 항목이 작동하는지 확인해요. (저장되지 않아요)"></textarea><button data-act="lclear">입력 지우기</button></div><div class="lres" hidden></div></div>
  <div class="lcards">${loreParse(c.body).map(loreCard).join('')||'<div class="empty">항목이 없어요. 위의 항목 추가를 눌러보세요</div>'}</div></div>`;
function fmSplit(t){const m=t.match(/^---\n([\s\S]*?)\n---\n?/),body=m?t.slice(m[0].length):t,p=body.split(/^##[ \t]+/m);return{fm:m?m[0]:'',pre:p[0].trim(),secs:p.slice(1).map(x=>{const i=x.indexOf('\n');return{h:(i<0?x:x.slice(0,i)).trim(),b:(i<0?'':x.slice(i+1)).replace(/^\n+|\n+$/g,'')}})}}
const getFm=(fm,k)=>(fm.match(new RegExp('^'+k+':[ \\t]*(.*)$','m'))||[])[1]||'';
const setFm=(fm,k,v)=>{const re=new RegExp('^'+k+':.*$','m');return re.test(fm)?fm.replace(re,k+': '+v):fm.replace(/\n---\n?$/,`\n${k}: ${v}\n---\n`)};
const imgOf=s=>{const m=(s||'').match(/^\s*!\[[^\]]*\]\((.*)\)\s*$/),v=(m?m[1]:s||'').trim();return v=='이미지경로입력'?'':v};
const cellParts=c=>({text:c.replace(new RegExp(MDIMG.source,'g'),'').trim(),imgs:[...c.matchAll(new RegExp(MDIMG.source,'g'))].map(m=>m[0])});
const thumb=im=>`<span class="tcim" data-md="${esc(im)}"><img src="${esc(img(imgOf(im)))}"><i data-tcimgdel title="이미지 제거">&#10005;</i></span>`;
const cellHtml=(c,tag)=>{const p=cellParts(c);return`<${tag}><div class="tc"><div class="tci">${p.imgs.map(thumb).join('')}</div><div class="tcr"><input value="${esc(p.text)}"><button class="tcb" data-tcimg title="이미지 넣기 (내 컴퓨터)">&#128444;</button></div></div></${tag}>`};
function segParse(b,h){const L=b.split('\n'),out=[],RR=/^\s*[-*]\s*\[\[([^\]|]+)(?:\|[^\]]*)?\]\]\s*[:：]\s*(.*)$/;let i=0,buf=[];
  const flush=()=>{const t=buf.join('\n').replace(/^\n+|\n+$/g,'');if(t)out.push({t:'text',v:t});buf=[]};
  while(i<L.length){const l=L[i],f=l.match(/^```([\w-]*)[ \t]*(.*)$/),im=l.match(/^\s*!\[([^\]]*)\]\(((?:[^()\n]|\([^()\n]*\))+)\)\s*$/);
    if(f){flush();let j=i+1,c=[];while(j<L.length&&!/^```/.test(L[j]))c.push(L[j++]);out.push({t:'code',lang:f[1],label:f[2].trim(),v:c.join('\n')});i=j+1;continue}
    if(im){flush();out.push({t:'img',alt:im[1],src:im[2]=='이미지경로입력'?'':im[2]});i++;continue}
    if(/^\|/.test(l)){flush();const rows=[];while(i<L.length&&/^\|/.test(L[i]))rows.push(L[i++]);out.push({t:'table',v:rows.filter(r=>!/^\|[\s:|-]+\|?$/.test(r)).map(r=>r.replace(/^\||\|\s*$/g,'').split('|').map(x=>x.trim()))});continue}
    if(h=='관계'&&RR.test(l)){flush();const rows=[];while(i<L.length&&RR.test(L[i])){const m=L[i++].match(RR);rows.push(m[1].trim()=='이름'&&m[2].trim()=='관계'?['','']:[m[1].trim(),m[2].trim()])}out.push({t:'rel',v:rows});continue}
    buf.push(l);i++}
  flush();if(!out.length||out.at(-1).t!='text')out.push({t:'text',v:''});return out}
const TOOL='<div class="ftool"><button data-tb="b" title="굵게"><b>B</b></button><button data-tb="i" title="기울임"><i>I</i></button><button data-tb="link" title="링크">링크</button><button data-tb="ul" title="목록">목록</button><button data-tb="ck" title="체크박스">체크</button><button data-tb="quote" title="인용">인용</button><button data-tb="hr" title="구분선">구분선</button></div><div class="flink" hidden><input placeholder="표시할 글자"><input placeholder="주소 https://..."><button data-tblink>삽입</button></div>';
const SX='<button class="fx segx" data-fsegdel title="이 블록 삭제">&#10005;</button>';
function segHtml(s){const rows=v=>Math.min(14,Math.max(3,v.split('\n').length+1));
  if(s.t=='text')return`<div class="fseg">${TOOL}<textarea class="fta" data-seg="text" rows="${rows(s.v)}" placeholder="내용을 입력하세요">${esc(s.v)}</textarea></div>`;
  if(s.t=='code'){const im=s.lang=='image'||s.lang=='prompt';return`<div class="fseg fcode${im?' im':''}"><div class="fch"><span>${im?'이미지 프롬프트':'복사용 블록'}</span><input data-cl placeholder="라벨 (선택)" value="${esc(s.label)}">${/^(html?|svg)$/i.test(s.lang)?'<button class="cfb" data-cfmt="beautify" title="코드 정렬">정렬</button><button class="cfb" data-cfmt="minify" title="한 줄로 만들기">한 줄로</button>':''}${SX}</div><textarea class="fta" data-seg="code" data-lang="${esc(s.lang)}" rows="${rows(s.v)}">${esc(s.v)}</textarea></div>`}
  if(s.t=='img')return`<div class="fseg fimgseg" data-seg="img"><div class="fiprev">${s.src?`<img src="${esc(img(s.src))}">`:'이미지 없음'}</div><div class="fic"><input data-isrc placeholder="이미지 주소(링크) 또는 파일 경로" value="${esc(s.src)}"><div class="fib"><button data-iloc>내 컴퓨터에서 찾기</button><span class="mu">또는 위 칸에 링크를 붙여넣으세요</span></div><input data-ialt placeholder="설명 (선택)" value="${esc(s.alt)}"></div>${SX}</div>`;
  if(s.t=='table')return`<div class="fseg ftw"><table class="ftab" data-seg="table">${s.v.map((r,i)=>`<tr>${r.map(c=>cellHtml(c,i?'td':'th')).join('')}${i?'<td class="fxc"><button data-frowdel title="행 삭제">&#10005;</button></td>':'<th class="fxc"></th>'}</tr>`).join('')}</table><div class="ftb"><button data-fadd="row">＋ 행 추가</button><button data-fadd="col">＋ 열 추가</button>${SX}</div></div>`;
  return`<div class="fseg frel" data-seg="rel">${s.v.map(r=>FR(r[0],r[1])).join('')}<div class="ftb"><button data-fadd="rel">＋ 관계 추가</button></div></div>`}
const FR=(n='',l='')=>`<div class="frr"><input data-c="name" placeholder="캐릭터 이름" value="${esc(n)}"><input data-c="label" placeholder="관계 (예: 소꿉친구)" value="${esc(l)}"><button data-frdel title="삭제">&#10005;</button></div>`;
const secHtml=(h,b,i)=>`<section class="fsec" data-h="${esc(h)}"><header><span class="fn">${String(i+1).padStart(2,'0')}</span><b>${esc(h)}</b><button class="fx" data-fup title="위로">&#8593;</button><button class="fx" data-fdn title="아래로">&#8595;</button><button class="fx" data-fsecdel title="섹션 삭제">&#10005;</button></header><div class="fbody">${segParse(b,h).map(segHtml).join('')}<div class="fins"><span>＋ 블록 추가</span><button data-ins="table">표</button><button data-ins="image">이미지</button><button data-ins="code">복사용 블록</button><button data-ins="prompt">이미지 프롬프트</button></div></div></section>`;
function fNav(root){const n=root.querySelector('.fnav');if(n)n.innerHTML=[...root.querySelectorAll('.fsec[data-h]')].map((s,i)=>`<a data-fjump="${i}">${esc(s.dataset.h)}</a>`).join('');root.querySelectorAll('.fsec[data-h] .fn').forEach((x,i)=>x.textContent=String(i+1).padStart(2,'0'))}
function formHtml(text,o={}){const f=fmSplit(text),has=k=>new RegExp('^'+k+':','m').test(f.fm),iv=imgOf(getFm(f.fm,'이미지 경로'));
  const meta=`<section class="fsec fmeta"><header><span class="fn">00</span><b>기본 정보</b></header><div class="fbody"><div class="fgrid">${o.noname?'':`<label>이름<input data-ff="이름" value="${esc(getFm(f.fm,'이름'))}"></label>`}${o.notags?'':`<label>태그<input data-ff="태그" value="${esc(getFm(f.fm,'태그'))}" placeholder="쉼표로 구분 (예: S급, 탱커)"><div class="ftags">${allTags().slice(0,40).map(t=>`<a class="tag" data-ftag="${esc(t)}">${esc(t)}</a>`).join('')}</div></label>`}${has('이미지 경로')?`<label>이미지<div class="fimg"><div class="fprev">${iv?`<img src="${esc(img(iv))}">`:'이미지 없음'}</div><input data-ff="이미지 경로" value="${esc(iv)}" placeholder="이미지 파일 경로 또는 링크"><button data-pickimg>찾기</button></div></label>`:''}</div></div></section>`;
  const pre=f.pre?`<section class="fsec"><header><span class="fn">··</span><b>소개</b></header><div class="fbody"><textarea class="fta" data-pre rows="3">${esc(f.pre)}</textarea></div></section>`:'';
  return`<div class="fform"><div class="fnav">${f.secs.map((s,i)=>`<a data-fjump="${i}">${esc(s.h)}</a>`).join('')}</div>${meta}${pre}${f.secs.map((s,i)=>secHtml(s.h,s.b,i)).join('')}<div class="fadd"><input data-newsec placeholder="새 섹션 제목 (예: 능력, 말투)"><button data-fsecadd>＋ 섹션 추가</button></div></div>`}
function segText(el){const t=el.dataset.seg;
  if(t=='text')return el.value.replace(/\s+$/,'');
  if(t=='code'){const l=el.closest('.fcode').querySelector('[data-cl]').value.trim();return'```'+el.dataset.lang+(l?' '+l:'')+'\n'+el.value.replace(/\s+$/,'')+'\n```'}
  if(t=='img'){const s=el.querySelector('[data-isrc]').value.trim();return s?`![${el.querySelector('[data-ialt]').value.trim()}](${s})`:''}
  if(t=='table'){const rows=[...el.querySelectorAll('tr')].map(tr=>[...tr.children].filter(c=>c.querySelector('.tc')).map(c=>[c.querySelector('.tc input').value.trim(),...[...c.querySelectorAll('.tcim')].map(s=>s.dataset.md)].filter(Boolean).join(' ').replace(/\|/g,'\\|')));return rows.map((r,i)=>'| '+r.join(' | ')+' |'+(i==0?'\n|'+'---|'.repeat(r.length):'')).join('\n')}
  return[...el.querySelectorAll('.frr')].map(r=>{const n=r.querySelector('[data-c=name]').value.trim(),l=r.querySelector('[data-c=label]').value.trim();return n?`- [[${n}]] : ${l}`:''}).filter(Boolean).join('\n')}
function formRead(root,text){const f=fmSplit(text);let fm=f.fm||'---\n---\n';
  root.querySelectorAll('[data-ff]').forEach(i=>{let v=i.value;if(i.dataset.ff=='이미지 경로'){v=v.trim();v=v?(v.startsWith('![')?v:`![](${v})`):'![](이미지경로입력)'}fm=setFm(fm,i.dataset.ff,v)});
  const pe=root.querySelector('[data-pre]'),pre=pe?pe.value.trim():f.pre;
  return fm+(pre?pre+'\n\n':'')+[...root.querySelectorAll('.fsec[data-h]')].map(s=>`## ${s.dataset.h}\n${[...s.querySelectorAll('[data-seg]')].map(segText).filter(Boolean).join('\n\n')}\n`).join('\n')}
const jsxBlocks=b=>{const bs=[...b.matchAll(/```(?:jsx|tsx|js)[ \t]*([^\n]*)\n([\s\S]*?)```/g)].map(m=>({l:m[1].trim(),c:m[2]}));return{comp:bs.find(x=>x.l!='호출')?.c||'',call:bs.find(x=>x.l=='호출')?.c.trim()||''}};
const jsxPanel=c=>`<div class="jsxp" data-jsx="${esc(c.file)}"><div class="lbar"><button class="pri" data-act="jsxrun">▶ 미리보기</button><span class="mu">아래 호출 예시를 고쳐서 props를 바꿔 테스트해보세요 (저장되지 않아요)</span></div><textarea data-jsxcall rows="3" spellcheck="false" placeholder='&lt;Card name="아린" /&gt;'>${esc(jsxBlocks(c.body).call)}</textarea><iframe class="jsxf" sandbox="allow-scripts" hidden></iframe></div>`;
function jsxDoc(code,call,libs){const src=(code+'\n;ReactDOM.createRoot(document.getElementById("root")).render('+call+');').replace(/</g,'\\u003c');
  return`<!doctype html><body style="margin:0;padding:16px;font-family:sans-serif"><div id="root"></div>${libs.map(x=>`<script src="data:text/javascript;base64,${x}"><\/script>`).join('')}<script>const err=m=>document.body.insertAdjacentHTML('beforeend','<pre style="color:#c00;white-space:pre-wrap">'+String(m).replace(/</g,'&lt;')+'</pre>');window.onerror=err;try{const {useState,useEffect,useRef,useMemo,useCallback}=React;const out=Babel.transform('const {useState,useEffect,useRef,useMemo,useCallback}=React;\\n'+${JSON.stringify(src)}.replace(/\\\\u003c/g,'<'),{presets:['react']}).code;(0,eval)(out)}catch(e){err(e.message)}<\/script>`}
const HFENCE=/```html[^\n]*\n([\s\S]*?)```/;
const htmlCode=t=>((t.match(HFENCE)||[])[1]||'').replace(/\n$/,'');
const setHtmlCode=(t,code)=>HFENCE.test(t)?t.replace(HFENCE,m=>m.slice(0,m.indexOf('\n')+1)+code+'\n```'):t.trimEnd()+'\n\n## 코드\n```html\n'+code+'\n```\n';
const hDoc=code=>/<html|<!doctype/i.test(code)?code:`<!doctype html><meta charset="utf-8"><body style="margin:0;padding:14px;font-family:'Malgun Gothic',sans-serif">${code}</body>`;
function hPreview(r){const ta=r.querySelector('[data-hcode]'),fr=r.querySelector('.hfr');if(ta&&fr)fr.srcdoc=hDoc(ta.value)}
const htmlView=c=>`<div class="htmlp" data-html="${esc(c.file)}"><div class="lbar"><button class="pri" data-act="hrun">▶ 미리보기 갱신</button><button data-act="hfmt" title="들여쓰기를 보기 좋게 정리해요">정렬</button><button data-act="hmin" title="줄바꿈 없이 한 줄로 만들어요">한 줄로</button><button data-act="hcopy">코드 복사</button><button data-act="hsave">HTML 파일로 저장</button><span class="bsep"></span><select data-hw><option value="">미리보기 폭: 자동</option><option value="375">모바일 (375px)</option><option value="768">태블릿 (768px)</option><option value="1200">데스크탑 (1200px)</option></select></div>
  <div class="hgrid"><textarea class="hcode" data-hcode spellcheck="false" placeholder="여기에 HTML 코드를 입력하세요">${esc(htmlCode(c.text))}</textarea><div class="hfw"><iframe class="hfr" sandbox="allow-scripts allow-popups"></iframe></div></div>
  <p class="hhint">입력하는 즉시 저장되고 미리보기가 갱신돼요. Ctrl+Z로 되돌릴 수 있어요. 미리보기는 보안을 위해 격리돼서 내 컴퓨터 이미지(파일 경로)는 보이지 않고, 인터넷 이미지 링크는 보여요.</p></div>`;
async function loadBeautify(){await lazy('node_modules/js-beautify/js/lib/beautify-css.js','css_beautify');await lazy('node_modules/js-beautify/js/lib/beautify.js','js_beautify');await lazy('node_modules/js-beautify/js/lib/beautify-html.js','html_beautify')}
const minCss=c=>c.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{};,])\s*/g,'$1').replace(/:\s+/g,':').replace(/;}/g,'}').trim();
async function minJs(code){try{await lazy('node_modules/terser/dist/bundle.min.js','Terser');const r=await Terser.minify(code,{compress:false,mangle:false,format:{comments:false}});return r.code!=null?r.code:code}catch{return null}}
async function minifyHtml(src){const keep=[],sc=[];let h=src.replace(/<!--[\s\S]*?-->/g,'').replace(/<(pre|textarea)\b[\s\S]*?<\/\1>/gi,m=>{keep.push(m);return`\u0001${keep.length-1}\u0001`});
  h=h.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi,(m,a,c)=>`<style${a}>${minCss(c)}</style>`);
  h=h.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi,(m,a,c)=>{sc.push([a,c.trim()]);return`\u0002${sc.length-1}\u0002`});
  const outs=[];for(const[a,c]of sc){let o=c;if(c&&!/type\s*=\s*["']?(text\/babel|text\/jsx)/i.test(a)){const r=await minJs(c);if(r!=null)o=r}outs.push(`<script${a}>${o}</script>`)}
  h=h.replace(/>\s*[\r\n]\s*(?=<|[\u0001\u0002])/g,'>').replace(/([\u0001\u0002]\d+[\u0001\u0002])\s*[\r\n]\s*(?=<|[\u0001\u0002])/g,'$1').replace(/[\r\n]+/g,' ').replace(/[ \t]{2,}/g,' ').trim();
  return h.replace(/\u0002(\d+)\u0002/g,(m,i)=>outs[i]).replace(/\u0001(\d+)\u0001/g,(m,i)=>keep[i])}
async function codeFmt(mode,lang,code){lang=(lang||'').toLowerCase();const L=/^(html|htm|xml|svg)$/.test(lang)?'html':/^(css|scss)$/.test(lang)?'css':/^(js|javascript|jsx|ts|mjs)$/.test(lang)?'js':lang=='json'?'json':/^\s*<[\s\S]*>\s*$/.test(code)?'html':'text';
  if(mode=='beautify'){if(L=='json'){try{return JSON.stringify(JSON.parse(code),null,2)}catch{return code}}if(L=='text')return code;await loadBeautify();const o={indent_size:2,preserve_newlines:true,max_preserve_newlines:1};return L=='html'?html_beautify(code,{...o,indent_inner_html:true}):L=='css'?css_beautify(code,o):js_beautify(code,o)}
  if(L=='json'){try{return JSON.stringify(JSON.parse(code))}catch{return code}}
  if(L=='html')return minifyHtml(code);if(L=='css')return minCss(code);if(L=='js')return(await minJs(code))??code;return code.replace(/\s*[\r\n]+\s*/g,' ').trim()}
const V={
  doc(a){const c=byFile(a.file);if(!c)return'<div class="empty">삭제된 문서예요</div>';
    if(a.form&&!['칸반','로어북'].includes(c.type))return`<div class="formwrap" data-formdoc="${esc(c.file)}"><div class="dbar"><button data-act="formcancel">취소</button><button class="pri" data-act="formdone">완료</button></div>${formHtml(c.text)}</div>`;
    if(a.edit)return`<div class="ehint"><b>마크다운 편집 중</b><span>입력하는 즉시 자동 저장돼요 · 끝내려면 <kbd>Esc</kbd> 를 누르거나 오른쪽 버튼을 누르세요</span><button class="pri" data-act="editdone">편집 종료</button></div><textarea class="md-edit" data-edit spellcheck="false">${esc(c.text)}</textarea>`;
    const back=S.docs.filter(o=>o!=c&&(o.body.includes('[['+c.name+']]')||o.body.includes('[['+c.name+'|')));
    const cr=c.folder?c.folder.split('/').map((s,i,x)=>`<a data-folder="${esc(x.slice(0,i+1).join('/'))}">${esc(s)}</a>`).join(' › '):'(최상위)';
    return`<div class="docwrap"><article class="md-view" data-doc="${esc(c.file)}"><div class="dbar">${plugDocBtns(c)}${['칸반','로어북'].includes(c.type)?'':'<button class="icb" data-act="formedit" title="입력폼으로 편집"><i data-lucide="square-pen"></i></button>'}</div><header class="hero">${c.type=='캐릭터'?`<div class="por">${pic(c)}</div>`:''}<div>
    <div class="kick"><i>${ico(c.type)}</i><span class="en">${esc(c.type)}</span> // ${cr}${c.gender?' · '+esc(c.gender):''}</div>
    <h1 class="edt">${esc(c.name)}</h1><div class="tagrow">${c.tags.map(tagA).join('')}</div></div></header>
    ${plugViewOf(c.type)?pvHost(c):c.type=='칸반'?kanban(c):c.type=='로어북'?loreView(c):(c.type=='컴포넌트'?jsxPanel(c):c.type=='HTML'?htmlView(c):'')+`<div class="md">${mdHtml(c.type=='HTML'?c.body.replace(/(^##[ \t]*코드[ \t]*\n+)?```html[^\n]*\n[\s\S]*?```/m,''):c.body)}</div>`}
    ${back.length?`<footer><span class="en">Linked from</span> &nbsp; ${back.map(o=>`<a data-file="${esc(o.file)}">${esc(o.name)}</a>`).join('')}</footer>`:''}</article><nav class="toc"></nav></div>`},
  pview:a=>pvTab(a),
  gallery:a=>vh(a.tag?'#'+esc(a.tag):'캐릭터','Character Index')+bar(a)+`<div class="list">${V.galleryList(a)}</div>`,
  galleryList(a){const g={};let n=0;(a.tag?S.docs:chars()).filter(filt(a)).sort(sortFn(a.sort)).forEach(c=>(g[c.folder||'미분류']??=[]).push(c));
    return Object.keys(g).sort(wsort).map(k=>`<div class="sec">${esc(k)}<small>${g[k].length}</small></div><div class="cards">${g[k].map(c=>`<div class="card" data-file="${esc(c.file)}">${c.type=='캐릭터'?pic(c):`<div class="ph">${ico(c.type)}</div>`}<span class="no">No.${String(++n).padStart(2,'0')}</span><b>${esc(c.name)}</b><small>${c.tags.slice(0,3).map(t=>'#'+esc(t)).join(' ')||esc(c.type)}</small></div>`).join('')}</div>`).join('')||'<div class="empty">조건에 맞는 항목이 없어요</div>'},
  prompts:a=>vh('이미지 프롬프트','Image Prompts')+bar(a)+`<div class="list">${V.promptsList(a)}</div>`,
  promptsList:a=>S.docs.filter(filt(a)).sort(sortFn(a.sort)).flatMap(c=>c.prompts.map(p=>`<div class="prompt img" data-p="${esc(p.text)}"><div class="ph2"><a data-file="${esc(c.file)}">${esc(c.name)}</a><b>${esc(p.label)}</b><button class="cp">COPY</button></div><pre>${esc(p.text)}</pre></div>`)).join('')||'<div class="empty">문서에 ```image 라벨 블록을 넣으면 여기 모여요</div>',
  graph:a=>vh('관계도','Relation Map')+`<div class="bar">${selF(a,'전체 폴더')}${sel(a,'focus','중심 캐릭터 (전체 보기)',chars().filter(c=>inF(c,a.folder)).map(c=>c.name).sort())}<label class="chk"><input type="checkbox" data-f="zone" ${a.zone=='0'?'':'checked'}>구역 표시</label><label class="chk"><input type="checkbox" data-f="elab" ${a.elab=='0'?'':'checked'}>관계 글씨 표시</label><span class="bsep"></span><button data-act="gmlink" class="${gm.m=='link'?'pri':''}">관계 지정</button><button data-act="gmzone" class="${gm.m=='zone'?'pri':''}">구역 지정</button><button data-act="gmdelzone" class="${gm.m=='delzone'?'pri':''}">구역 삭제</button><button data-act="gmcolor" class="${gm.m=='color'?'pri':''}">구역 색</button><button data-act="glayout">배치 초기화</button></div><p class="gh">${esc(gmHint())}</p><div class="cy"></div>`,
  tags:a=>vh('태그','Tag Index')+`<div class="bar">${selF(a,'전체 폴더')}<input data-f="q" placeholder="태그 검색" value="${esc(a.q||'')}"></div><div class="list">${V.tagsList(a)}</div>`,
  tagsList(a){const n={};S.docs.filter(d=>inF(d,a.folder)).forEach(d=>d.tags.forEach(t=>n[t]=(n[t]||0)+1));return Object.entries(n).filter(([t])=>!a.q||t.toLowerCase().includes(a.q.toLowerCase())).sort((x,y)=>y[1]-x[1]).map(([t,k])=>`<a class="tag big" data-tag="${esc(t)}">${esc(t)}<small>${k}</small></a>`).join('')||'<div class="empty">태그가 없어요</div>'},
  tpls(a){const i=a.i||0,t=S.tpls[i];return vh('템플릿','Templates')+`<div class="bar">${S.tpls.map((x,j)=>`<button data-ti="${j}" class="${j==i?'pri':''}">${S.set.defTpl==x.name?'★ ':''}${esc(x.name.replace('.md','').replace(/^\d+ /,''))}</button>`).join('')}<button data-act="newtpl">＋ 새 템플릿</button><span class="bsep"></span>${t&&!t.ro?`<button data-act="tplrename">이름 변경</button><button data-act="tpldel" class="dgb">삭제</button><button data-act="tpldef">${S.set.defTpl==t.name?'기본 템플릿 해제':'★ 기본 템플릿으로 지정'}</button>`:''}</div>${t?`<textarea class="md-edit" data-tedit="${i}" ${t.ro?'readonly':''}>${esc(t.text)}</textarea>`:''}`}};
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
let gm={m:null,zone:'',from:null},tapT,gT;
const gmHint=()=>({link:'관계 지정 모드 — 캐릭터 두 명을 차례로 클릭하세요 (Esc로 종료)',zone:`'${gm.zone}' 구역 지정 모드 — 넣을 캐릭터를 클릭하세요. 다시 클릭하면 제외돼요 (Esc로 종료)`,delzone:'구역 삭제 모드 — 삭제할 구역 상자를 클릭하세요 (Esc로 종료)',color:'구역 색 지정 모드 — 색을 바꿀 구역 상자를 클릭하세요. 구역 상자를 우클릭해도 돼요 (Esc로 종료)'}[gm.m]||'노드는 드래그로 옮길 수 있고 배치는 저장돼요 · 더블클릭: 문서 열기 · 선 클릭: 관계 삭제 · 점선 노드: 파일 없는 캐릭터 (클릭하면 새 문서) · 마우스를 올리면 관계 글씨가 전체로 보여요');
async function delZone(name){for(const d of S.docs)if(d.zone==name)await saveDoc(d.file,setFm(d.fm||'---\n---\n','구역','')+d.body);toast(`'${name}' 구역을 삭제했어요`)}
function nodeTap(d,pi){if(d.z){if(gm.m=='color'){zoneColorDialog(d.id,pi);return}if(gm.m=='delzone'){if(d.id.startsWith('Z:'))delZone(d.id.slice(2)).then(()=>renderPane(pi));else toast('폴더 구역은 폴더 구조로 만들어져요. 폴더를 옮기면 바뀌어요')}return}
  if(d.ghost)return newDoc(d.id);
  if(gm.m=='zone'){const c=byName(d.id);saveDoc(c.file,setFm(c.fm||'---\n---\n','구역',c.zone==gm.zone?'':gm.zone)+c.body).then(()=>renderPane(pi));return}
  if(gm.m=='link'){if(!gm.from||gm.from==d.id){gm.from=d.id;toast(`${d.id} 선택 · 이을 캐릭터를 클릭하세요`);return}const f=gm.from;gm.from=null;addRel(f,d.id,pi)}}
const ZPAL=['#ffc81e','#ff5577','#53d8f0','#a3e635','#c084fc','#f472b6','#fb923c','#34d399','#60a5fa','#f87171','#e879f9','#2dd4bf'];
const zoneCol=(id,i)=>(S.set.zoneColors||{})[id]||(i<12?ZPAL[i]:`hsl(${Math.round(i*137.5)%360} 70% 60%)`);
function drawGraph(pi,a){const zone=a.zone!='0';let cs=chars().filter(c=>inF(c,a.folder)),ns=new Set(cs.map(c=>c.name));
  let es=cs.flatMap(c=>c.rels.map(r=>({s:c.name,t:r.to,l:r.label}))),gh=new Set(es.map(e=>e.t).filter(t=>!byName(t)));
  es=es.filter(e=>ns.has(e.t)||gh.has(e.t));
  if(a.focus){const k=new Set([a.focus]);es=es.filter(e=>e.s==a.focus||e.t==a.focus);es.forEach(e=>{k.add(e.s);k.add(e.t)});cs=cs.filter(c=>k.has(c.name))}
  gh=[...gh].filter(g=>es.some(e=>e.t==g));
  const par=new Map(),zid=c=>c.zone?'Z:'+c.zone:c.folder?'F:'+c.folder:undefined;
  if(zone)cs.forEach(c=>{if(c.zone){par.set('Z:'+c.zone,{data:{id:'Z:'+c.zone,label:c.zone,z:1}});return}const p=c.folder.split('/').filter(Boolean);p.forEach((s,i)=>{const id=p.slice(0,i+1).join('/');if(!par.has(id))par.set(id,{data:{id:'F:'+id,label:s,z:1,parent:i?'F:'+p.slice(0,i).join('/'):undefined}})})});
  const zl=[...par.values()].map(z=>z.data.id).sort(),col={};zl.forEach((id,i)=>col[id]=zoneCol(id,i));
  const pos={};
  if(zone&&!a.focus){const zs=new Map(),root={kids:[],leaves:[]},LW=150,GAP=56;
    for(const z of par.values())zs.set(z.data.id,{kids:[],leaves:[]});
    for(const z of par.values())(z.data.parent?zs.get(z.data.parent):root).kids.push(zs.get(z.data.id));
    cs.forEach(c=>(zid(c)?zs.get(zid(c)):root).leaves.push(c.name));gh.forEach(g=>root.leaves.push(g));
    const box=(z,isRoot)=>{const items=[...z.kids.map(k=>({...box(k)})),...z.leaves.map(n=>({n,w:LW,h:LW}))];
      if(!isRoot&&!z.kids.length&&z.leaves.length>=3&&z.leaves.length<=10){const n=z.leaves.length,r=Math.max(90,n*62/6.28);return{w:2*r+LW,h:2*r+LW,place:(x,y)=>z.leaves.forEach((id,i)=>{const an=2*Math.PI*i/n-Math.PI/2;pos[id]={x:x+r+LW/2+r*Math.cos(an),y:y+r+LW/2+r*Math.sin(an)}})}}
      const tot=items.reduce((s,i)=>s+i.w*i.h,0),maxW=Math.max(...items.map(i=>i.w),Math.sqrt(tot)*1.35,LW);let x=0,y=0,rh=0,W=0;const pl=[];
      for(const it of items){if(x>0&&x+it.w>maxW){y+=rh+GAP;x=0;rh=0}pl.push([it,x,y]);x+=it.w+GAP;rh=Math.max(rh,it.h);W=Math.max(W,x-GAP)}
      const pad=isRoot?0:34;return{w:W+pad*2,h:y+rh+pad*2,place:(ox,oy)=>pl.forEach(([it,px,py])=>it.place?it.place(ox+pad+px,oy+pad+py):pos[it.n]={x:ox+pad+px+LW/2,y:oy+pad+py+LW/2})}};
    box(root,true).place(0,0)}
  const cy=cytoscape({container:document.querySelector(`.pane[data-pi="${pi}"] .cy`),minZoom:.25,maxZoom:2.5,wheelSensitivity:.25,
    elements:[...[...par.values()].map(z=>({data:{...z.data,col:col[z.data.id]}})),...cs.map(c=>({data:{id:c.name,label:c.name,img:c.img?img(c.img):undefined,f:c.name==a.focus?1:0,parent:zone?zid(c):undefined,ncol:zone&&zid(c)?col[zid(c)]:undefined}})),...gh.map(g=>({data:{id:g,label:g+' (파일 없음)',ghost:1}})),...es.map((e,i)=>({data:{id:'e'+i,source:e.s,target:e.t,label:e.l}}))],
    style:[{selector:'node',style:{label:'data(label)',color:css('--tx'),'font-size':12,'font-weight':700,'text-wrap':'wrap','text-max-width':120,'text-valign':'bottom','text-margin-y':6,width:40,height:40,shape:'diamond','background-color':css('--p2'),'border-width':2,'border-color':css('--ac')}},
      {selector:'node[ncol]',style:{'border-color':'data(ncol)'}},
      {selector:'node[?img]',style:{shape:'round-rectangle','background-image':'data(img)','background-fit':'cover','background-image-crossorigin':'null'}},
      {selector:'node[?ghost]',style:{'border-style':'dashed','border-color':css('--mu'),color:css('--mu'),'background-opacity':.3}},
      {selector:'node[f=1]',style:{width:60,height:60,'border-color':css('--hot'),'border-width':3}},
      {selector:':parent',style:{shape:'rectangle','background-color':'data(col)','background-opacity':.09,'border-width':2,'border-style':'dashed','border-color':'data(col)','text-valign':'top','text-halign':'center','text-margin-y':-4,'font-size':13,'font-weight':700,color:'data(col)',padding:34}},
      {selector:'node:selected',style:{'border-color':css('--hot'),'border-width':4}},
      {selector:'edge',style:{'overlay-padding':'8px',width:2,'line-opacity':.7,'curve-style':'bezier','control-point-step-size':50,'line-color':css('--mu'),'target-arrow-shape':'triangle','target-arrow-color':css('--mu'),label:a.elab=='0'?'':'data(label)','text-wrap':'ellipsis','text-max-width':90,'min-zoomed-font-size':9,'text-events':'yes','font-size':11,color:css('--ink'),'text-background-color':css('--ac'),'text-background-opacity':.95,'text-background-padding':3}},{selector:'.dim',style:{opacity:.12,'text-opacity':.25}},{selector:'edge.hl',style:{label:'data(label)','text-wrap':'wrap','text-max-width':240,width:3,'line-color':css('--ac'),'target-arrow-color':css('--ac'),'line-opacity':1,'z-index':999}},{selector:'node.hl',style:{'border-color':css('--hot'),'border-width':3,'z-index':998}}],
    layout:a.focus?{name:'concentric',concentric:n=>n.data('f')?2:1,levelWidth:()=>1,minNodeSpacing:130,fit:false}:(zone?{name:'preset',positions:n=>pos[n.id()]||{x:0,y:0},fit:false}:{name:'cose',animate:false,fit:false,nodeRepulsion:()=>60000,idealEdgeLength:()=>230,nodeOverlap:60,gravity:.3,componentSpacing:100,numIter:1200})});
  const gp=S.set.gposv==2?(S.set.gpos||{}):{};let miss=false;cy.nodes('[!z]').forEach(n=>{const p=gp[n.id()];if(p)n.position(p);else miss=true});
  const savePos=()=>{clearTimeout(gT);gT=setTimeout(()=>{const o={...(S.set.gposv==2?(S.set.gpos||{}):{})};cy.nodes('[!z]').forEach(n=>o[n.id()]=n.position());setS({gpos:o,gposv:2})},300)};
  if(miss)savePos();cy.on('dragfree','node',savePos);
  cy.zoom(Math.min(1,cy.zoom()));cy.center();
  cy.on('tap','node',e=>{const d=e.target.data();clearTimeout(tapT);tapT=setTimeout(()=>nodeTap(d,pi),230)});
  cy.on('cxttap','node[?z]',e=>zoneColorDialog(e.target.id(),pi));
  const hlOff=()=>cy.elements().removeClass('dim hl'),hlOn=set=>{if(gm.m)return;hlOff();cy.elements().not(set).not(':parent').addClass('dim');set.addClass('hl')};
  cy.on('mouseover','node[!z]',e=>hlOn(e.target.closedNeighborhood().not(':parent')));cy.on('mouseover','edge',e=>hlOn(e.target.union(e.target.connectedNodes())));cy.on('mouseout','node[!z],edge',hlOff);
  cy.on('dbltap','node',e=>{clearTimeout(tapT);const d=e.target.data();if(!d.z&&!d.ghost)openTab('doc',{file:byName(d.id).file},panes.length>1?(pi+1)%panes.length:pi)});
  cy.on('tap','edge',async e=>{const d=e.target.data();if(await ask(`'${d.source} → ${d.target} (${d.label})' 관계를 삭제할까요?`))delRel(d.source,d.target,d.label,pi)});return cy}
