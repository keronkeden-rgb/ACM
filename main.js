const {app,BrowserWindow,ipcMain,shell,dialog}=require('electron'),fs=require('fs'),path=require('path'),os=require('os'),{execFile}=require('child_process');
const SF=path.join(app.getPath('userData'),'settings.json'),D=app.getPath('documents'),TV=6;
if(!fs.existsSync(SF)){try{const o=path.join(app.getPath('appData'),'ACW','settings.json');if(fs.existsSync(o)){fs.mkdirSync(path.dirname(SF),{recursive:true});fs.copyFileSync(o,SF)}}catch{}}
let SET={};try{SET=JSON.parse(fs.readFileSync(SF,'utf8'))}catch{}
let V,N,T,win,lastW=0,wt,watcher;const paths=()=>{V=SET.vault||path.join(D,'OCW');N=path.join(V,'notes');T=path.join(V,'templates')};paths();
const saveSet=()=>fs.writeFileSync(SF,JSON.stringify(SET,null,1));
const TPLS={
 '1 캐릭터 시트':"---\n종류: 캐릭터\n이름: \n태그: \n이미지 경로: ![](이미지경로입력)\n---\n## 기본 정보\n| 항목 | 내용 |\n|---|---|\n| 나이 | |\n| 키 | |\n| 소속 | |\n\n## 외모\n\n## 성격\n\n## 배경\n\n## 이미지 프롬프트\n```image 기본\n\n```\n\n## 관계\n- [[이름]] : 관계\n",
 '2 세계관':"---\n종류: 세계관\n이름: \n태그: \n---\n## 개요\n\n## 지리\n\n## 세력\n\n## 연표\n| 시기 | 사건 |\n|---|---|\n| | |\n\n## 용어\n",
 '3 체크리스트':"---\n종류: 체크리스트\n이름: \n태그: \n---\n## 할 일\n- [ ] \n- [ ] \n",
 '4 칸반 보드':"---\n종류: 칸반\n이름: \n태그: \n---\n## 할 일\n- 첫 번째 카드\n\n## 진행 중\n\n## 완료\n",
 '6 로어북':"---\n종류: 로어북\n이름: \n태그: \n---\n## 첫 항목\n키워드: 키워드1, 키워드2\n\n여기에 내용을 입력하세요.\n",
 '7 JSX 컴포넌트':"---\n종류: 컴포넌트\n이름: \n태그: \n---\n## 설명\n캐릭터 카드를 보여주는 컴포넌트예요.\n\n## Props\n| 이름 | 타입 | 설명 | 예시 |\n|---|---|---|---|\n| name | string | 캐릭터 이름 | \"아린\" |\n| level | number | 레벨 | 30 |\n\n## 코드\n```jsx 컴포넌트\nfunction Card({name, level}){\n  return <div style={{padding:16,border:'1px solid #999',borderRadius:8}}><b>{name}</b> Lv.{level}</div>\n}\n```\n\n## 호출 예시\n```jsx 호출\n<Card name=\"아린\" level={30} />\n```\n",
 '8 HTML 위젯':"---\n종류: HTML\n이름: \n태그: \n---\n## 설명\n이 코드를 어디에 쓰는지 적어두세요.\n\n## 코드\n```html\n<div style=\"padding:16px;border:1px solid #999;border-radius:8px\">\n  <b>안녕하세요</b>\n</div>\n```\n",
 '5 문서':"---\n종류: 문서\n이름: \n태그: \n---\n## 제목\n\n"};
if(!app.requestSingleInstanceLock())app.quit();
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');app.commandLine.appendSwitch('disk-cache-dir',path.join(app.getPath('temp'),'acm-cache'));
const GUIDE="# ACM 작업 안내 (Claude용)\n이 폴더는 AI 채팅 캐릭터 제작 작업 폴더예요.\n- 하위 폴더 하나 = 세계관(프로젝트) 하나예요. 폴더 안에 다시 폴더를 만들 수 있어요.\n- 특정 폴더 작업을 요청받으면 그 폴더의 CLAUDE.md(지침)를 먼저 읽고 따르세요.\n- 요청받지 않은 다른 폴더는 읽지 마세요.\n- 문서 형식: 맨 위 --- 블록(종류, 이름, 태그 등) + 마크다운 본문. 새 문서도 이 형식을 지키고 해당 폴더에 저장하세요.\n- 캐릭터 링크는 [[이름]] 또는 [[이름|표시명]], 관계는 '## 관계' 아래 '- [[이름]] : 관계', 이미지 프롬프트는 ```image 라벨 코드블록, 복사용 텍스트/코드는 ``` 코드블록이에요.\n";
function init(){const old=path.join(D,'자캐위키');if(!SET.vault&&fs.existsSync(old)&&!fs.existsSync(V))fs.renameSync(old,V);
  for(const d of[N,T])fs.mkdirSync(d,{recursive:true});
  if(SET.tplVer!=TV){for(const[k,v]of Object.entries(TPLS)){const f=path.join(T,k+'.md');if(!fs.existsSync(f))fs.writeFileSync(f,v)}fs.rmSync(path.join(T,'6 보관함.md'),{force:true});SET.tplVer=TV;saveSet()}
  const g=path.join(N,'CLAUDE.md');if(!fs.existsSync(g)||fs.readFileSync(g,'utf8').includes('자캐(오리지널 캐릭터) 위키예요'))fs.writeFileSync(g,GUIDE);else{const c=fs.readFileSync(g,'utf8');if(c.includes('# ACW 작업 안내'))fs.writeFileSync(g,c.replace('# ACW 작업 안내','# ACM 작업 안내'))}}
const IMGRX=/\.(png|jpe?g|webp|gif|bmp|svg|avif)$/i;
const rd=(b,n)=>{const p=path.join(b,n),st=fs.statSync(p);return{name:n,text:fs.readFileSync(p,'utf8'),m:st.mtimeMs,c:st.birthtimeMs||st.ctimeMs}};
function walk(rel,o){for(const e of fs.readdirSync(path.join(N,rel),{withFileTypes:true})){const r=rel?rel+'/'+e.name:e.name;
  if(e.isDirectory()){o.folders.push(r);walk(r,o)}else if(e.name=='CLAUDE.md')o.guides[rel]=rd(N,r).text;else if(e.name.endsWith('.md'))o.docs.push(rd(N,r));else if(IMGRX.test(e.name))try{const st=fs.statSync(path.join(N,r));o.files.push({file:r,size:st.size,m:st.mtimeMs})}catch{}}return o}
/* 화면에서 받은 경로는 문서/템플릿 폴더 밖으로 못 나가게 */
const P=(d,n)=>{const b=d=='t'?T:N,p=path.join(b,String(n));if(!inside(b,p))throw new Error('허용되지 않는 경로예요');return p};
const WEB=/^(https?|mailto):/i;
ipcMain.handle('jsxLibs',()=>['react/umd/react.production.min.js','react-dom/umd/react-dom.production.min.js','@babel/standalone/babel.min.js'].map(f=>fs.readFileSync(path.join(__dirname,'node_modules',f)).toString('base64')));
ipcMain.handle('load',()=>({...walk('',{docs:[],folders:[],guides:{},files:[]}),plugins:readPlugins(),tpls:fs.readdirSync(T).filter(f=>f.endsWith('.md')).map(f=>rd(T,f)),vault:V,set:SET}));
ipcMain.handle('write',(e,d,n,t)=>{lastW=Date.now();const p=P(d,n);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t)});
ipcMain.handle('move',(e,a,b)=>{lastW=Date.now();const pa=P('n',a),pb=P('n',b);fs.mkdirSync(path.dirname(pb),{recursive:true});fs.renameSync(pa,pb)});
ipcMain.handle('remove',(e,n)=>{lastW=Date.now();fs.rmSync(P('n',n))});
ipcMain.handle('mkdir',(e,n)=>{lastW=Date.now();fs.mkdirSync(P('n',n),{recursive:true})});
ipcMain.handle('rmdir',(e,n)=>{lastW=Date.now();try{fs.rmdirSync(P('n',n));return true}catch{return false}});
ipcMain.handle('open',(e,u)=>{u=String(u);if(WEB.test(u))return shell.openExternal(u);try{if(inside(V,u)&&fs.statSync(u).isDirectory())return shell.openPath(u)}catch{}});
ipcMain.handle('reveal',(e,n)=>{const p=P('n',n);fs.statSync(p).isDirectory()?shell.openPath(p):shell.showItemInFolder(p)});
ipcMain.handle('set',(e,o)=>{const{vault,tplVer,...rest}=o||{};Object.assign(SET,rest);saveSet()});
ipcMain.handle('pickVault',async()=>{const r=await dialog.showOpenDialog({title:'ACM 저장 폴더 선택',properties:['openDirectory','createDirectory']});if(r.canceled)return null;SET.vault=r.filePaths[0];saveSet();paths();init();return V});
ipcMain.handle('claude',()=>{const ds=claudeCands().filter(p=>fs.existsSync(path.dirname(p)));if(!ds.length)return{ok:false};for(const cf of ds){let c={};try{c=JSON.parse(fs.readFileSync(cf,'utf8'))}catch{}c.mcpServers??={};delete c.mcpServers.acw;c.mcpServers.acm={command:'cmd',args:['/c','npx','-y','@modelcontextprotocol/server-filesystem',N]};fs.writeFileSync(cf,JSON.stringify(c,null,2))}return{ok:true,n:ds.length}});
ipcMain.handle('saveCsv',async(e,name,text)=>{const r=await dialog.showSaveDialog({defaultPath:name+'.csv',filters:[{name:'CSV',extensions:['csv']}]});if(r.canceled)return false;fs.writeFileSync(r.filePath,'\ufeff'+text);return true});
ipcMain.handle('renameDir',(e,a,b)=>{lastW=Date.now();fs.mkdirSync(path.dirname(P('n',b)),{recursive:true});fs.renameSync(P('n',a),P('n',b))});
ipcMain.handle('pickImage',async()=>{const r=await dialog.showOpenDialog({properties:['openFile'],filters:[{name:'이미지',extensions:['png','jpg','jpeg','webp','gif','bmp']}]});return r.canceled?null:r.filePaths[0]});
const SKIPD=new Set(['node_modules','.git','.obsidian','.trash']),inside=(a,b)=>{const r=path.relative(a,b);return r===''||(!r.startsWith('..')&&!path.isAbsolute(r))};
ipcMain.handle('importPaths',(e,list)=>{lastW=Date.now();if(!Array.isArray(list)||!list.length)return{ok:false,error:'가져올 경로가 없어요'};
  const LIM=5000;let dirs=0,files=0,images=0,skipped=0,limited=false,refused=0;
  const uniq=(dir,base,ext='')=>{let n=1,t;do{t=path.join(dir,base+(n>1?` (${n})`:'')+ext);n++}while(fs.existsSync(t));return t};
  const cp=(s,d)=>{if(files+images>=LIM){limited=true;return}try{fs.copyFileSync(s,d,fs.constants.COPYFILE_EXCL);try{const st=fs.statSync(s);fs.utimesSync(d,st.atime,st.mtime)}catch{}IMGRX.test(s)?images++:files++}catch{}};
  const copyDir=(src,dst,depth)=>{fs.mkdirSync(dst,{recursive:true});for(const en of fs.readdirSync(src,{withFileTypes:true})){if(en.isSymbolicLink())continue;const s=path.join(src,en.name),d=path.join(dst,en.name);
    if(en.isDirectory()){if(!SKIPD.has(en.name)&&depth<12)copyDir(s,d,depth+1)}else if(/\.md$/i.test(en.name)||IMGRX.test(en.name))cp(s,d);else skipped++}};
  for(const raw of list.slice(0,50)){const p=String(raw||'');let st=null;try{if(path.isAbsolute(p))st=fs.lstatSync(p)}catch{}if(!st||st.isSymbolicLink())continue;
    if(inside(V,p)||inside(p,V)){refused++;continue}
    const base=path.basename(p);if(!base)continue;
    try{if(st.isDirectory()){copyDir(p,uniq(N,base),0);dirs++}else if(/\.md$/i.test(base)||IMGRX.test(base)){const ext=path.extname(base);cp(p,uniq(N,path.basename(base,ext),ext))}else skipped++}catch{}}
  return{ok:dirs+files+images>0,dirs,files,images,skipped,limited,error:refused?'문서 폴더 자신이거나 그 상위 폴더는 추가할 수 없어요':'추가할 폴더, .md 문서, 이미지가 없어요'}});
ipcMain.handle('renameTpl',(e,a,b)=>fs.renameSync(P('t',a),P('t',b)));
ipcMain.handle('removeTpl',(e,n)=>fs.rmSync(P('t',n)));
ipcMain.handle('saveText',async(e,name,ext,text)=>{const r=await dialog.showSaveDialog({defaultPath:name+'.'+ext,filters:[{name:ext.toUpperCase(),extensions:[ext]}]});if(r.canceled)return false;fs.writeFileSync(r.filePath,text);return true});
const PD=()=>path.join(V,'plugins'),okId=s=>/^[a-z0-9][a-z0-9._-]{1,39}$/.test(s||''),okPlugin=p=>p&&okId(p.id)&&typeof p.name=='string'&&typeof p.code=='string'&&p.code.length<1e6;
function readPlugins(){try{fs.mkdirSync(PD(),{recursive:true});return fs.readdirSync(PD()).filter(f=>/\.ac[mw]plugin$/.test(f)).map(f=>{try{return JSON.parse(fs.readFileSync(path.join(PD(),f),'utf8'))}catch{return null}}).filter(okPlugin)}catch{return[]}}
ipcMain.handle('pluginList',()=>readPlugins());
ipcMain.handle('pluginPick',async()=>{const r=await dialog.showOpenDialog({title:'플러그인 파일 선택',filters:[{name:'ACM 플러그인',extensions:['acmplugin','acwplugin','json']}],properties:['openFile']});if(r.canceled)return null;try{const p=JSON.parse(fs.readFileSync(r.filePaths[0],'utf8'));return okPlugin(p)?{plugin:p}:{error:'플러그인 형식이 올바르지 않아요 (id, name, code가 필요해요)'}}catch{return{error:'파일을 읽을 수 없어요'}}});
ipcMain.handle('pluginSave',(e,p)=>{if(!okPlugin(p))return false;fs.mkdirSync(PD(),{recursive:true});fs.rmSync(path.join(PD(),p.id+'.acwplugin'),{force:true});fs.writeFileSync(path.join(PD(),p.id+'.acmplugin'),JSON.stringify(p,null,2));return true});
ipcMain.handle('pluginRemove',(e,id)=>{if(!okId(id))return false;fs.rmSync(path.join(PD(),id+'.acmplugin'),{force:true});fs.rmSync(path.join(PD(),id+'.acwplugin'),{force:true});return true});
ipcMain.handle('appInfo',()=>{let cfg={};try{cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'app.config.json'),'utf8'))}catch{}return{version:app.getVersion(),electron:process.versions.electron,os:process.platform+' '+os.release(),cfg}});
const claudeCands=()=>{const c=[path.join(app.getPath('appData'),'Claude','claude_desktop_config.json')];try{const pk=path.join(process.env.LOCALAPPDATA||'','Packages');if(fs.existsSync(pk))for(const d of fs.readdirSync(pk))if(/^Claude_|AnthropicPBC/i.test(d))c.push(path.join(pk,d,'LocalCache','Roaming','Claude','claude_desktop_config.json'))}catch{}return c};
ipcMain.handle('claudeCheck',async()=>{const files=claudeCands().map(p=>{const ex=fs.existsSync(p);let has=false,bad=false;if(ex){try{has=!!JSON.parse(fs.readFileSync(p,'utf8')).mcpServers?.acm}catch{bad=true}}return{path:p,exists:ex,has,bad,dir:fs.existsSync(path.dirname(p))}});
  const npx=await new Promise(r=>execFile('cmd',['/c','npx','--version'],{timeout:20000},(e,so)=>r(e?{ok:false}:{ok:true,v:String(so).trim()})));return{files,npx,logsExist:fs.existsSync(path.join(app.getPath('appData'),'Claude','logs'))}});
ipcMain.handle('checkUpdate',async()=>{let cfg={};try{cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'app.config.json'),'utf8'))}catch{}
  const repo=String(cfg.githubRepo||'').trim();if(!/^[\w.-]+\/[\w.-]+$/.test(repo))return{ok:false,error:'norepo'};
  try{const r=await fetch(`https://api.github.com/repos/${repo}/releases/latest`,{headers:{'User-Agent':'ACM-updater','Accept':'application/vnd.github+json'},signal:AbortSignal.timeout(10000)});if(!r.ok)return{ok:false,error:'http '+r.status};
    const j=await r.json();return{ok:true,current:app.getVersion(),latest:String(j.tag_name||'').replace(/^v/i,''),url:j.html_url,notes:String(j.body||'').slice(0,800),name:j.name||j.tag_name}}catch(e){return{ok:false,error:String(e.message||e)}}});
ipcMain.handle('win',(e,a)=>{const w=BrowserWindow.fromWebContents(e.sender);a=='min'?w.minimize():a=='max'?(w.isMaximized()?w.unmaximize():w.maximize()):w.close()});
function watch(){try{watcher?.close();watcher=fs.watch(N,{recursive:true},()=>{if(Date.now()-lastW<1200)return;clearTimeout(wt);wt=setTimeout(()=>win?.webContents.send('fs'),500)})}catch{}}
/* 처음 실행할 때 저장 폴더를 직접 고르게 해요 (이미 쓰던 폴더가 있으면 그대로 사용) */
async function chooseVault(){if(SET.vault)return;const def=path.join(D,'OCW');
  if(fs.existsSync(path.join(def,'notes'))||fs.existsSync(path.join(D,'자캐위키')))return;
  await dialog.showMessageBox({type:'info',title:'ACM',message:'문서를 저장할 폴더를 정해주세요',detail:'캐릭터·세계관 문서와 이미지가 이 폴더 안에 저장돼요.\n나중에 설정 > 파일에서 언제든 바꿀 수 있어요.',buttons:['폴더 선택']});
  const r=await dialog.showOpenDialog({title:'ACM 저장 폴더 선택',defaultPath:D,properties:['openDirectory','createDirectory']});
  SET.vault=!r.canceled&&r.filePaths[0]?r.filePaths[0]:def;saveSet();paths()}
app.whenReady().then(async()=>{await chooseVault();init();win=new BrowserWindow({show:false,width:1480,height:920,backgroundColor:'#0f1012',frame:false,title:'ACM',
  icon:path.join(__dirname,'build/icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),spellcheck:false,v8CacheOptions:'code'}});win.once('ready-to-show',()=>win.show());win.loadFile('index.html');win.webContents.on('will-frame-navigate',e=>{if(!e.isMainFrame&&!/^(about:|data:|blob:)/i.test(e.url))e.preventDefault()});win.webContents.on('will-navigate',(e,u)=>{if(u!==win.webContents.getURL())e.preventDefault()});watch();
  win.webContents.setWindowOpenHandler(({url})=>{if(WEB.test(url))shell.openExternal(url);return{action:'deny'}})});
app.on('window-all-closed',()=>app.quit());
