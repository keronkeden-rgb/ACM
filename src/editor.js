/* 편집기 보조: 들여쓰기(Tab/Shift+Tab), 목록 자동 이어쓰기 */
const fireIn=ta=>ta.dispatchEvent(new Event('input',{bubbles:true}));
const LISTRX=/^\s*([-*+]|\d+[.)])\s/;
function tabKey(ta,shift){const v=ta.value,s=ta.selectionStart,e=ta.selectionEnd,ls=v.lastIndexOf('\n',s-1)+1;let le=v.indexOf('\n',e>s&&v[e-1]=='\n'?e-1:e);if(le<0)le=v.length;
  const lines=v.slice(ls,le).split('\n'),unit=l=>LISTRX.test(l)?4:2;
  if(!shift&&s==e&&!LISTRX.test(lines[0])){ta.setRangeText('  ',s,e,'end');return fireIn(ta)}
  const out=lines.map(l=>shift?l.replace(new RegExp('^(\\t| {1,'+unit(l)+'})'),''):' '.repeat(unit(l))+l),d0=out[0].length-lines[0].length,tot=out.join('\n').length-lines.join('\n').length;
  ta.setRangeText(out.join('\n'),ls,le,'preserve');ta.setSelectionRange(Math.max(ls,s+d0),Math.max(ls,e+tot));fireIn(ta)}
function listEnter(ta){const v=ta.value,s=ta.selectionStart,e=ta.selectionEnd;if(s!=e)return false;const ls=v.lastIndexOf('\n',s-1)+1;let le=v.indexOf('\n',s);if(le<0)le=v.length;const line=v.slice(ls,le),m=line.match(/^(\s*)([-*+]|\d+[.)]|>)([ \t]+)(\[[ xX]\][ \t]+)?/);
  if(!m||s-ls<m[0].length)return false;const rest=line.slice(m[0].length);
  if(!rest.trim()&&s==le){if(m[1].length>0){const nl=m[1].slice(Math.min(4,m[1].length));const t=nl+line.slice(m[1].length);ta.setRangeText(t,ls,le,'end')}else ta.setRangeText('',ls,le,'end');fireIn(ta);return true}
  let mk=m[2];if(/^\d+[.)]$/.test(mk))mk=(parseInt(mk)+1)+mk.slice(-1);
  ta.setRangeText('\n'+m[1]+mk+m[3]+(m[4]?'[ ] ':''),s,e,'end');fireIn(ta);return true}
function hcodeEnter(ta){const v=ta.value,s=ta.selectionStart,ls=v.lastIndexOf('\n',s-1)+1,ind=(v.slice(ls,s).match(/^[ \t]*/)||[''])[0];ta.setRangeText('\n'+ind,s,ta.selectionEnd,'end');fireIn(ta)}
