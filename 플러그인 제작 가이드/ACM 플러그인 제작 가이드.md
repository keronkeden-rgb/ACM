# ACM 플러그인 제작 가이드

Dec 17, 2026 · @111

## 5분 만에 첫 플러그인

ACM 플러그인은 `.acmplugin` 파일 하나이고, 속은 JSON이에요. `id`, `name`, `code` 세 개만 있으면 돌아가요.

1. 메모장을 열고 아래 내용을 붙여넣어요.
2. `hello.acmplugin` 이름으로 저장해요. 인코딩은 UTF-8이에요.
3. ACM 왼쪽 메뉴의 퍼즐 아이콘을 눌러 **＋ 플러그인 가져오기**에서 파일을 골라요.
4. **설치**를 누르면 카드에 **▶ 인사하기** 버튼이 생겨요. 눌러서 알림이 뜨면 성공이에요.

```json
{
  "id": "hello",
  "name": "첫 플러그인",
  "version": "1.0.0",
  "code": "acm.registerCommand('hi', '인사하기', () => acm.toast('안녕하세요!'))"
}
```

고친 뒤에는 같은 `id`로 다시 가져오면 덮어써져요.

## 파일 형식과 권한

기능은 `code`에, 디자인은 `css`에, 새 문서 양식은 `templates`에 넣어요.

| 키 | 필수 | 형식 | 설명 |
| --- | --- | --- | --- |
| `id` | 필수 | 문자열, 2\~40자 | 영문 소문자·숫자로 시작, `. _ -` 가능. 같으면 덮어씀 |
| `name` | 필수 | 문자열 | 화면에 보이는 이름 |
| `code` | 필수 | 문자열, 100만 자 미만 | 실행할 자바스크립트. 테마 전용이어도 있어야 함 (`""` 가능) |
| `version` | 선택 | 문자열 | 예: `1.0.0` |
| `author` | 선택 | 문자열 | 만든 사람 |
| `description` | 선택 | 문자열 | 카드에 보이는 설명 |
| `category` | 선택 | 문자열 | 처음 들어갈 플러그인 폴더. 없으면 `기타` |
| `permissions` | 선택 | 배열 | 아래 권한 표 참고 |
| `templates` | 선택 | 객체 | `{ "양식 이름": "문서 내용" }`. 읽기 전용 템플릿으로 추가됨 |
| `css` | 선택 | 문자열 | `theme` 권한이 있어야 적용됨 |
| `libs` | 선택 | 배열, 최대 5개 | 버전이 고정된 jsDelivr(npm)·cdnjs의 `.js` 주소 |

권한은 실제로 쓰는 것만 적어요. 설치할 때 사용자에게 그대로 보여요.

| 권한 | 열리는 기능 |
| --- | --- |
| `read` | `listDocs`, `readDoc`, `getCurrentDoc`, `on('docSave')` |
| `write` | `writeDoc` |
| `clipboard` | `copy` |
| `theme` | `css` 적용 |

## acm API 레퍼런스

`code` 안에서는 `acm` 객체 하나로 프로그램과 대화해요. 값을 받는 함수는 `await`를 붙여요.

"블록·화면" 열은 문서 안 블록이나 문서 종류 화면 **안에서도** 부를 수 있는지를 뜻해요.

| 함수 | 하는 일 | 돌려주는 값 | 권한 | 블록·화면 |
| --- | --- | --- | --- | --- |
| `acm.toast(메시지)` | 알림 (200자, 앞에 플러그인 이름이 붙음) | 없음 | 없음 | 가능 |
| `acm.prompt(질문, 예시)` | 입력창 (질문 300자) | 입력값. 취소·빈칸이면 `null` | 없음 | 가능 |
| `acm.copy(글자)` | 클립보드에 복사 | 없음 | clipboard | 가능 |
| `acm.listDocs()` | 문서 목록 | `[{file, name, type, folder, tags}]` | read | 가능 |
| `acm.readDoc(file)` | 문서 읽기 | 전체 문자열, 없으면 `null` | read | 가능 |
| `acm.getCurrentDoc()` | 지금 보는 문서 | `{file, name, type, folder, tags, text}` 또는 `null` | read | 가능 |
| `acm.writeDoc(file, text)` | 문서 만들기·**통째로** 덮어쓰기 | `true` | write | 가능 |
| `acm.openView(id, file)` | 등록한 화면을 새 탭으로 열기 | 없음 | 없음 | 가능 |
| `acm.showPanel()` | 큰 플러그인 창 열기 | 없음 | 없음 | 불가 |
| `acm.closePanel()` | 플러그인 창 닫기 | 없음 | 없음 | 불가 |
| `acm.addButton(옵션)` | 버튼 추가 (12개까지) | 없음 | 없음 | 등록 전용 |
| `acm.registerCommand(id, 이름, fn)` | 플러그인 카드에 ▶ 버튼 | 없음 | 없음 | 등록 전용 |
| `acm.registerBlock(lang, fn)` | 코드블록 자리에 그리기. `ctx = {lang, text, file}` | 없음 | 없음 | 등록 전용 |
| `acm.registerView(옵션)` | 문서 종류 화면. `ctx = {view, file, name, text}` | 없음 | 없음 | 등록 전용 |
| `acm.on('docSave', fn)` | 저장 알림. `{file, text}` | 없음 | read | 가능 |

### 코드가 실행되는 시점

같은 `code`가 여러 번 처음부터 실행돼요.

1. **앱을 켤 때 한 번**, 숨겨진 상자에서. 버튼·명령·블록·화면 등록은 이때만 적용돼요.
2. **블록이나 화면이 그려질 때마다 한 번씩 더**, 각자의 상자에서. 이때 등록 호출은 무시되고 해당 콜백만 실행돼요.

그래서 등록은 최상위에 쓰고, 그리는 코드는 콜백 안에 써요. 상자끼리는 변수를 공유하지 않아요.

## 유형별 예제

만들고 싶은 것에 가장 가까운 예제를 복사해서 고치면 돼요. JS 예제는 `code` 값에 들어갈 내용이에요.

### 1. 버튼: 현재 문서 복사

캐릭터 문서 위에 복사 버튼을 달아요. 권한: `read`, `clipboard`

```js
acm.addButton({
  where: 'doc',            // 'sidebar' | 'titlebar' | 'doc'
  id: 'copy-doc',
  title: '문서 복사',
  icon: 'clipboard-copy',  // lucide 아이콘 이름 또는 글자 1~2자
  docTypes: ['캐릭터'],     // 생략하면 모든 문서
  run: async () => {
    const d = await acm.getCurrentDoc();
    if (!d) return acm.toast('열린 문서가 없어요');
    await acm.copy(d.text);
    acm.toast(d.name + ' 복사 완료');
  }
});
```

### 2. 문서 안 블록: 스탯 바

문서에 언어가 `stats`인 코드블록을 쓰고 `근력: 80`처럼 적으면 게이지로 그려요. 권한: 없음

```js
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

acm.registerBlock('stats', ctx => {
  document.body.innerHTML = ctx.text.split('\n').map(line => {
    const i = line.indexOf(':');
    if (i < 0) return '';
    const v = Math.max(0, Math.min(100, parseInt(line.slice(i + 1)) || 0));
    return '<div style="display:flex;gap:10px;align-items:center;margin:6px 0">'
      + '<span style="width:64px">' + esc(line.slice(0, i).trim()) + '</span>'
      + '<div style="flex:1;height:10px;background:var(--line)">'
      + '<div style="width:' + v + '%;height:100%;background:var(--ac)"></div></div>'
      + '<b style="width:30px">' + v + '</b></div>';
  }).join('');
});
```

- `lang`은 영문으로 시작하는 2\~31자예요.
- `image`, `prompt`, `html`, `htm`, `svg`, `jsx`, `js`, `javascript`, `css`, `json`, `md`, `text`, `txt`는 예약어라 못 써요.
- 높이는 내용에 맞춰 40\~1600px로 자동 조절돼요. `100vh`는 쓰지 마세요.

### 3. 문서 종류 화면: 메모 보드

`종류: 메모보드`인 문서를 마크다운 대신 전용 화면으로 열어요. 권한: `read`, `write`

```js
acm.registerView({
  id: 'memo',
  title: '메모 보드',
  icon: 'sticky-note',
  docTypes: ['메모보드'],
  render: ctx => {
    const draw = text => {
      document.body.innerHTML = '<button id="add">+ 메모 추가</button><div id="list"></div>';
      for (const m of text.matchAll(/^- (.+)$/gm)) {
        const el = document.createElement('p');
        el.textContent = m[1];   // 문서 내용은 textContent로 넣기
        document.getElementById('list').append(el);
      }
      document.getElementById('add').onclick = async () => {
        const memo = await acm.prompt('메모 내용', '예: 3화 떡밥 회수');
        if (!memo) return;
        const cur = await acm.readDoc(ctx.file);   // 쓰기 직전에 최신 내용 읽기
        if (cur === null) return acm.toast('문서를 찾지 못했어요');
        const next = cur.replace(/\n*$/, '\n') + '- ' + memo + '\n';
        await acm.writeDoc(ctx.file, next);
        draw(next);              // 내 화면은 직접 다시 그리기
      };
    };
    draw(ctx.text || '');
  }
});
```

함께 넣을 `templates`. 이게 있어야 사용자가 **새 항목**에서 바로 만들 수 있어요.

```json
"templates": {
  "메모 보드": "---\n종류: 메모보드\n이름: \n태그: \n---\n- 첫 메모\n"
}
```

`캐릭터`, `문서`, `세계관`, `체크리스트`, `칸반`, `로어북`, `컴포넌트`, `HTML`은 기본 종류라 가져갈 수 없어요.

### 4. 테마: CSS만으로 색 바꾸기

색 변수만 덮어써도 앱 전체 분위기가 바뀌어요. 권한: `theme`

```json
{
  "id": "sakura-theme",
  "name": "벚꽃 테마",
  "version": "1.0.0",
  "permissions": ["theme"],
  "code": "",
  "css": "html:root,html[data-theme=light]{--bg:#f7e9ee;--panel:#fff7f9;--p2:#fff;--line:#eccfd9;--tx:#3b2a30;--mu:#8b6c77;--ac:#d9668c!important;--ink:#fff!important;--hot:#c0392b;--tape:#d9668c;--tapetx:#fff}html[data-theme=dark]{--bg:#1b1115;--panel:#26181e;--p2:#322028;--line:#4d303c;--tx:#f6e9ee;--mu:#b8959f;--ac:#f19ab7!important;--ink:#2b1119!important;--hot:#ff6b5e;--tape:#f19ab7;--tapetx:#2b1119}"
}
```

| 변수 | 쓰이는 곳 |
| --- | --- |
| `--bg` | 가장 뒤 배경, 탭 줄 |
| `--panel` | 사이드바, 문서 패널, 창 |
| `--p2` | 입력칸, 카드, hover |
| `--line` | 테두리, 구분선 |
| `--tx` / `--mu` | 본문 글자 / 흐린 글자 |
| `--ac` / `--ink` | 강조색 / 강조색 위의 글자 |
| `--hot` | 삭제, 경고, 없는 링크 |
| `--tape` / `--tapetx` | 폴더 머리·h2 띠 / 그 위의 글자 |

`--ac`는 설정의 테마색이 인라인으로 덮기 때문에 `!important`가 필요해요. 글꼴, 장식, 애니메이션까지 바꾸는 방법은 크리스마스 테마 샘플을 참고하면 돼요.

## 제한사항과 자주 하는 실수

플러그인은 격리된 iframe에서 돌기 때문에 앱 화면을 직접 건드릴 수 없어요.

| 하고 싶은 것 | 되는지 | 대신 |
| --- | --- | --- |
| `fetch`로 API 호출 | 불가 | 라이브러리만 `libs`로 불러오기 |
| `localStorage`에 저장 | 불가 | 문서에 `writeDoc`으로 저장 |
| 외부 이미지·글꼴 | 불가 | `data:` 주소로 파일 안에 넣기 |
| CSS `@import`, 외부 `url()` | 불가 | `data:` 주소 |
| 문서 삭제·이동 | 불가 | 해당 함수 없음 |
| 단축키, 우클릭 메뉴, 설정 항목 추가 | 불가 | 버튼, 명령, 문서 종류 화면 |

`writeDoc`으로 `CLAUDE.md`(폴더별 Claude 지침 파일)는 만들거나 고칠 수 없어요. 대소문자와 폴더 위치에 상관없이 막혀요.

안 될 때는 증상부터 찾아보세요.

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| "플러그인 형식이 올바르지 않아요" | `id`에 대문자·한글, 또는 `code` 없음 | `id`를 소문자로, `code` 추가 |
| "파일을 읽을 수 없어요" | JSON 문법 오류 | 마지막 쉼표, `code` 안의 줄바꿈(`\n`)과 따옴표(`\"`) 확인 |
| "플러그인 로드 오류" + await 관련 | 최상위에 `await` | `async` 함수 안으로 옮기기 |
| 블록·화면이 빈칸 | `await` 뒤에서 등록함 | `registerBlock`·`registerView`는 최상위에서 바로 호출 |
| "여기서는 쓸 수 없는 기능이에요" | 블록·화면 안에서 `showPanel` | 버튼의 `run`에서 열거나 `openView` 사용 |
| "권한이 없어요" | `permissions` 누락 | 필요한 권한 추가 후 다시 설치 |
| 스타일이 적용 안 됨 | CSS에 역슬래시나 외부 주소 | `content:"\2744"` 대신 `content:"❄"`처럼 글자 그대로 |
| `docSave` 동작이 여러 번 | 열려 있는 블록·화면 상자마다 리스너가 생김 | 리스너는 가볍게, 그 안에서 `writeDoc` 하지 않기 (무한 반복 위험) |
| 버튼을 눌렀는데 다른 기능이 실행됨 | 버튼 `id`와 명령 `id`가 같음 | 서로 다른 `id` 쓰기 (같은 함수면 같아도 됨) |
| 플러그인 창에서 `var(--ac)`가 안 먹음 | `showPanel` 창에는 테마 변수가 전달되지 않음 | 창에서는 색을 직접 지정. 블록·화면에서는 `--bg --panel --tx --mu --ac --line` 사용 가능 |

## AI에게 맡기기

코드를 몰라도 샘플 파일 하나와 아래 프롬프트면 돼요. 기능 플러그인은 `sample-calendar-docs.acmplugin`(AI용 설명이 `_guide`에 들어 있음), 테마는 `sample-christmas-theme.acmplugin`을 첨부하세요. 테마 샘플은 글꼴 때문에 1.7MB라서 첨부가 안 되면 이 문서를 대신 붙여넣어요.

```text
첨부한 파일은 ACM라는 앱의 플러그인 샘플이야. 같은 형식으로 새 플러그인을 만들어줘.

[만들 것]
- 이름:
- 하는 일:
- 어디에 나오나: (왼쪽 메뉴 버튼 / 문서 위 버튼 / 문서 안 블록 / 문서 종류 화면 / 테마)
- 디자인:

[규칙]
- id는 새로 짓고, 쓰는 권한만 넣어줘
- 등록 함수는 최상위에서 호출하고, 최상위 await는 쓰지 마
- fetch, localStorage 금지. 데이터는 문서에 저장해줘
- 기존 문서를 덮어쓰기 전에는 readDoc으로 최신 내용을 읽어줘
- CSS에 역슬래시와 외부 주소를 쓰지 마
- 결과는 JSON 문법을 검사한 .acmplugin 파일 하나로 줘
```

## 배포 전 체크리스트

- [ ] 새로 설치해서 오류 알림 없이 켜진다
- [ ] 끄기 → 켜기 후에도 동작한다
- [ ] 앱을 재시작해도 동작한다
- [ ] `permissions`에 안 쓰는 권한이 없다
- [ ] 입력창에서 취소를 눌러도 문서가 망가지지 않는다
- [ ] 문서를 쓰는 기능은 복사본 문서로 먼저 시험했다
- [ ] 다크·라이트 테마 둘 다에서 글자가 읽힌다
- [ ] 화면을 2분할해도 깨지지 않는다
- [ ] `version`과 `description`을 채웠다
