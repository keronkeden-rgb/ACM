/* ===== 설정 화면 (분류별) ===== */
const SETTABS=[['view','화면'],['files','파일'],['claude','Claude'],['app','업데이트 · 제보']];
const SETPAGE={
  view(){const s=S.set,ac=['#ffc81e','#ff4d3d','#53d8f0','#a3e635','#c084fc','#f472b6'],fonts=[['','기본 (IBM Plex Sans KR)'],['Malgun Gothic','맑은 고딕'],['Pretendard','Pretendard (설치된 경우)'],['Batang','바탕 (명조)'],['Consolas','Consolas (고정폭)']];
    return`<section><h3>화면</h3>
    <div class="sr"><span>테마</span><div><button data-set="theme:dark" class="${s.theme!='light'?'pri':''}">다크</button><button data-set="theme:light" class="${s.theme=='light'?'pri':''}">라이트</button></div></div>
    <div class="sr"><span>테마색</span><div class="sw">${ac.map(c=>`<button data-set="accent:${c}" style="background:${c}" class="${s.accent==c?'on':''}"></button>`).join('')}<input type="color" data-setc="accent" value="${s.accent||'#ffc81e'}"><button data-set="accent:">기본값</button></div></div>
    <div class="sr"><span>본문 폰트</span><div><select data-setf>${fonts.map(([v,l])=>`<option value="${v}" ${(s.ff||'')==v&&!s.ffc?'selected':''}>${l}</option>`).join('')}</select><input data-setfc placeholder="직접 입력 (폰트 이름)" value="${esc(s.ffc||'')}"></div></div>
    <div class="sr"><span>글자 크기</span><div><input type="range" min="12" max="18" data-setr="font" value="${s.font||14}"> <b id="fsv">${s.font||14}px</b></div></div>
    <div class="sr"><span>시작할 때 지난번에 열어둔 탭 복원</span><label class="chk"><input type="checkbox" data-sck="restoreTabs" ${s.restoreTabs===false?'':'checked'}>켜기</label></div></section>`},
  files(){const n={};S.files.forEach(x=>{const k=extKey(x.file);n[k]=(n[k]||0)+1});
    const row=(k,list,on,count,lock)=>`<label class="extr"><input type="checkbox" ${lock?'disabled':`data-ext="${k}"`} ${on?'checked':''}><b>${list.map(e=>'.'+e).join(' · ')}</b><span class="mu">${lock?'문서 · 항상 표시':'이미지'}</span><span class="bsep"></span><span class="mu">${count}개</span></label>`;
    return`<section><h3>저장 경로</h3><div class="sr"><span>${esc(S.vault)}</span><div><button data-act="pickvault">변경</button><button data-act="folder">폴더 열기</button></div></div><p class="mu">폴더 구조가 그대로 저장돼요. notes 폴더에 파일을 직접 넣어도 자동으로 나타나요.</p></section>
    <section><h3>지원 확장자</h3><p class="mu">체크한 확장자만 왼쪽 목록에 보여요. 꺼도 파일은 지워지지 않고, 문서에 넣은 이미지도 그대로 보여요.</p>
    <div class="extl">${row('md',['md'],true,S.docs.length,true)}${EXTS.map(([k,l])=>row(k,l,extOn(k),n[k]||0)).join('')}</div>
    <div class="wrapbtn"><button data-act="extall">이미지 모두 켜기</button><button data-act="extnone">이미지 모두 끄기</button></div></section>`},
  claude(){return`${claudeSection()}<section><h3>폴더별 Claude 지침</h3><p class="mu">Claude가 해당 폴더 작업 전에 먼저 읽는 지침(CLAUDE.md)이에요.</p>
    ${folderList().filter(f=>!f.includes('/')).map(w=>`<label class="gl">${esc(w)}</label><textarea class="gd" data-guide="${esc(w)}" placeholder="예: 말투는 반말 위주. 세력 이름은 한자어로.">${esc(S.guides[w]||'')}</textarea>`).join('')||'<p class="mu">폴더를 만들면 여기에 나타나요.</p>'}</section>`},
  app(){return aboutSection()+updateSection()+feedbackSection()}};
/* 프로그램 정보 */
const aboutSection=()=>`<section><h3>프로그램 정보</h3>
  <div class="sr"><span>프로그램</span><div>ACM — AI Chat Character Maker</div></div>
  <div class="sr"><span>버전</span><div>v${esc((S.info||{}).version||'?')}</div></div>
  <div class="sr"><span>제작자</span><div><b>keronkeden</b></div></div></section>`;
V.settings=a=>{const cur=SETPAGE[a.sec]?a.sec:'view';
  return vh('설정','Settings')+`<div class="stabs">${SETTABS.map(([k,l])=>`<button data-stab="${k}" class="${k==cur?'on':''}">${l}</button>`).join('')}</div><div class="set">${SETPAGE[cur]()}</div>`};
/* 확장자 표시 설정 */
async function setExt(off){await setS({extOff:off});render()}
PACT.extall=()=>setExt([]);
PACT.extnone=()=>setExt(EXTS.map(e=>e[0]));
document.addEventListener('change',e=>{const k=e.target.dataset?.ext;if(!k)return;const off=(S.set.extOff||[]).filter(x=>x!=k);setExt(e.target.checked?off:[...off,k])});
