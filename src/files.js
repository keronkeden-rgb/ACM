/* ===== 문서 외 파일(이미지): 확장자 설정, 목록, 보기 화면 ===== */
/* [설정에 보이는 이름, 실제 확장자들]. 확장자를 늘리면 main.js의 IMGRX도 같이 고쳐주세요 */
const EXTS=[['png',['png']],['jpg',['jpg','jpeg']],['webp',['webp']],['gif',['gif']],['bmp',['bmp']],['svg',['svg']],['avif',['avif']]];
const extKey=f=>{const x=(f.split('.').pop()||'').toLowerCase();return(EXTS.find(e=>e[1].includes(x))||[])[0]};
const extOn=k=>!(S.set.extOff||[]).includes(k);
const isAsset=f=>!/\.md$/i.test(f);
const tabFor=f=>isAsset(f)?'image':'doc';
const assetBy=f=>S.files.find(x=>x.file==f);
const assets=()=>S.files.filter(x=>extOn(extKey(x.file)));
const fileBase=f=>f.split('/').pop();
const fileDir=f=>f.split('/').slice(0,-1).join('/');
const byBase=(a,b)=>fileBase(a.file).localeCompare(fileBase(b.file),undefined,{numeric:true});
/* 같은 이름으로 덮어써도 새 그림이 보이도록 수정 시각을 붙여요 */
const assetSrc=a=>img('notes/'+a.file)+'?m='+Math.round(a.m);
const fmtSize=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
const siblings=f=>{const d=fileDir(f);return S.files.filter(x=>fileDir(x.file)==d&&(x.file==f||extOn(extKey(x.file)))).sort(byBase)};

V.image=a=>{const x=assetBy(a.file);if(!x)return'<div class="empty">삭제되었거나 옮겨진 파일이에요</div>';
  const l=siblings(x.file),i=l.indexOf(x),dir=fileDir(x.file);
  return`<div class="iv" data-iv="${esc(x.file)}"><div class="ivbar"><b>${esc(fileBase(x.file))}</b><span class="mu">${esc(dir||'(최상위)')} · <span class="ivdim"></span>${fmtSize(x.size)}</span><span class="bsep"></span>
  <button data-iva="prev" title="이전 이미지 (←)" ${l.length<2?'disabled':''}>&#8249;</button><span class="mu">${i+1} / ${l.length}</span><button data-iva="next" title="다음 이미지 (→)" ${l.length<2?'disabled':''}>&#8250;</button>
  <button data-iva="out" title="작게">&#8722;</button><button data-iva="in" title="크게">＋</button><button data-iva="fit">화면 맞춤</button><button data-iva="real">원본 크기</button>
  <button data-iva="copy" title="문서에 붙여넣으면 이 이미지가 보여요">문서용 링크 복사</button><button data-iva="reveal">탐색기에서 보기</button></div>
  <div class="ivs"><img src="${esc(assetSrc(x))}" alt="${esc(fileBase(x.file))}" draggable="false"></div></div>`};

/* a.zoom 이 없으면 화면 맞춤, 있으면 원본 대비 배율 */
function ivZoom(pe,a){const s=pe.querySelector('.ivs'),m=s?.querySelector('img');if(!m)return;s.classList.toggle('fit',!a.zoom);m.style.width=a.zoom?Math.round(m.naturalWidth*a.zoom)+'px':''}
function bindImage(pi){const pe=$(`.pane[data-pi="${pi}"]`),m=pe?.querySelector('.ivs img');if(!m)return;const a=curTab(pi).a;
  const ready=()=>{const d=pe.querySelector('.ivdim');if(d)d.textContent=m.naturalWidth?`${m.naturalWidth}×${m.naturalHeight} · `:'';ivZoom(pe,a)};
  m.complete?ready():m.onload=ready;m.onerror=()=>{m.replaceWith(Object.assign(document.createElement('div'),{className:'empty',textContent:'이미지를 열 수 없어요'}))};ivZoom(pe,a)}
function ivStep(pi,dir){const b=curTab(pi);if(b?.t!='image')return;const x=assetBy(b.a.file);if(!x)return;const l=siblings(x.file);if(l.length<2)return;
  b.a.file=l[(l.indexOf(x)+dir+l.length)%l.length].file;delete b.a.zoom;navPush(pi,b.t,b.a);renderPane(pi,false)}
async function ivAct(k,pi){const b=curTab(pi),pe=$(`.pane[data-pi="${pi}"]`),m=pe?.querySelector('.ivs img'),a=b.a;
  if(k=='prev'||k=='next')return ivStep(pi,k=='next'?1:-1);
  if(k=='copy'){await navigator.clipboard.writeText(`![](notes/${a.file})`);return toast('문서용 링크를 복사했어요')}
  if(k=='reveal')return api.reveal(a.file);
  if(!m?.naturalWidth)return;
  if(k=='fit')delete a.zoom;else if(k=='real')a.zoom=1;
  else{const cur=a.zoom||m.getBoundingClientRect().width/m.naturalWidth,fit=!a.zoom&&m.naturalWidth<=m.parentElement.clientWidth&&m.naturalHeight<=m.parentElement.clientHeight;a.zoom=Math.min(8,Math.max(.05,(fit?1:cur)*(k=='in'?1.25:.8)))}
  ivZoom(pe,a)}
