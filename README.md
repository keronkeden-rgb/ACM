# ACM — AI Chat Character Maker

AI 채팅용 **캐릭터, 세계관, 로어북, 이미지 프롬프트**를 내 컴퓨터의 폴더 하나에 모아 만들고 관리하는 Windows 데스크톱 앱이에요.
모든 문서는 일반 마크다운(`.md`) 파일이라 언제든 꺼내 쓸 수 있고, 데이터는 서버로 전송되지 않아요.

![ACM 캐릭터 갤러리](docs/img/01_gallery.webp)

📖 **[사용 설명서 보기](https://keronkeden-rgb.github.io/ACM/)** · ⬇️ **[최신 버전 다운로드](https://github.com/keronkeden-rgb/ACM/releases/latest)**

## 주요 기능

- **폴더 = 프로젝트**: 세계관마다 폴더를 만들고, 문서·폴더를 끌어다 놓아 정리해요.
- **8가지 문서 종류**: 캐릭터, 세계관, 로어북, 칸반, 체크리스트, 문서, JSX 컴포넌트, HTML 위젯
- **입력폼 편집 / 마크다운 편집**: 마크다운을 몰라도 폼에 채우면 문서가 완성돼요.
- **관계도**: `[[이름]]` 링크와 `## 관계`만 써도 캐릭터 관계가 그래프로 그려져요. 구역(소속) 묶기와 색 지정도 지원해요.
- **이미지 프롬프트**: ` ```image 라벨 ` 블록을 COPY 한 번으로 복사하고, 모든 문서의 프롬프트를 한곳에서 모아봐요.
- **해시태그 모아보기**: 머리말 `태그:`와 본문 `#태그`를 자동 수집해서 태그별로 문서를 모아봐요.
- **템플릿 제작**: 나만의 템플릿을 만들고 기본 템플릿으로 지정해요.
- **로어북 키워드 테스트**, **HTML/JSX 미리보기**, **이미지 보기**, **화면 분할(최대 4개)**
- **플러그인**: `.acmplugin` 파일로 버튼, 명령, 템플릿, 화면 스타일 등을 추가해요. (권한 표시 + 격리 실행)
- **Claude 연동**: Claude Desktop이 내 `notes` 폴더를 직접 읽고 쓰게 연결해요.
- **업데이트 알림 · 건의/버그 제보**: GitHub 릴리스 확인과 진단 정보가 담긴 제보 기능

자세한 사용법은 [사용 설명서](https://keronkeden-rgb.github.io/ACM/)에서 화면과 함께 볼 수 있어요.

## 설치

1. [Releases](https://github.com/keronkeden-rgb/ACM/releases/latest)에서 `ACM-버전-portable.exe`를 내려받아요.
2. 실행하면 처음에 **문서를 저장할 폴더**를 고르는 창이 떠요. 고른 폴더 안에 `notes`(작업 공간)와 `templates`가 만들어져요.

설치 과정 없이 바로 실행되는 포터블 방식이에요. 저장 폴더는 나중에 **설정 → 파일**에서 바꿀 수 있어요.

## 문서 형식

문서 맨 위의 `---` 블록(머리말)과 마크다운 본문으로 이루어져 있어요.

```markdown
---
종류: 캐릭터
이름: 아린
태그: 주인공, 마법사
이미지 경로: ![](notes/세계관/이미지/아린.png)
---
## 기본 정보
| 항목 | 내용 |
|---|---|
| 나이 | 19세 |

## 이미지 프롬프트
```image 기본
1girl, silver hair, fantasy portrait
```

## 관계
- [[카이엔]] : 소꿉친구
```

| 문법 | 기능 |
|---|---|
| `[[이름]]` · `[[이름\|표시명]]` | 캐릭터 링크, 하단에 "Linked from" 자동 표시 |
| `#태그` | 태그 (클릭하면 모아보기) |
| `- [[이름]] : 관계` (`## 관계` 아래) | 관계도 연결선 |
| ` ```image 라벨 ` | 이미지 프롬프트 |
| `> [!NOTE] 제목` | 콜아웃 상자 |
| `==강조==` · `[^1]` · `- [ ]` | 형광펜 · 각주 · 체크박스 |

## 소스에서 실행하기

[Node.js](https://nodejs.org/) 18 이상이 필요해요.

```bash
git clone https://github.com/keronkeden-rgb/ACM.git
cd ACM
npm install
npm start        # 개발 실행
npm run pack     # 폴더 형태로 빌드 (dist/)
npm run dist     # 포터블 exe 빌드 (dist/)
```

`npm run dist`로 만든 exe는 GitHub Releases에 올려 배포해요.

### 폴더 구조

```
├─ main.js            # Electron 메인 프로세스 (파일 입출력, 설정, 플러그인 저장 등)
├─ preload.js         # 화면과 메인 프로세스를 잇는 안전한 API
├─ index.html
├─ style.css
├─ app.config.json    # 업데이트·제보 연결 설정
├─ src/
│  ├─ store.js        # 문서 파싱, 데이터 저장소
│  ├─ views.js        # 문서·갤러리·관계도·태그·템플릿 화면
│  ├─ editor.js       # 편집 보조 (들여쓰기, 목록 이어쓰기)
│  ├─ plugins.js      # 플러그인, 업데이트, 제보, Claude 점검
│  ├─ files.js        # 이미지 보기, 확장자 설정
│  ├─ settings.js     # 설정 화면
│  └─ app.js          # 앱 시작, 탭·분할 화면, 단축키
├─ build/icon.png
└─ docs/              # 사용 설명서 (GitHub Pages)
```

## 업데이트·제보 연결 (배포자용)

`app.config.json`에 적으면 앱 안의 **업데이트 확인**과 **건의·버그 제보** 버튼이 켜져요. 비워두면 두 버튼은 꺼진 상태로 보여요.

```json
{
  "githubACM": "아이디/저장소이름",
  "feedbackUrl": "https://forms.gle/..."
}
```

- `githubACM`: 이 저장소의 최신 릴리스(`releases/latest`)와 현재 버전을 비교해요. 릴리스 태그는 `v1.1.0`처럼 버전 숫자가 들어가게 만들어주세요.
- `feedbackUrl`: GitHub Issues 주소면 진단 정보가 새 이슈 본문에 채워지고, 구글 폼 같은 주소면 진단 정보가 클립보드에 복사된 뒤 해당 주소가 열려요. 진단 정보에는 문서 내용이 들어가지 않아요.

## 플러그인

플러그인은 `.acmplugin`(JSON) 파일 하나예요. 예전 이름(ACW) 때 만든 `.acwplugin` 파일도 그대로 쓸 수 있어요. 앱의 **플러그인** 화면에서 가져오기로 설치하고, 같은 화면의 *플러그인 만들기* 가이드와 샘플을 참고하세요.
플러그인은 프로그램과 분리된 상자에서 실행되며, 문서 읽기·쓰기, 클립보드 복사, 화면 스타일 권한만 허용해요. **출처를 아는 플러그인만 설치하세요.**

## 기술 스택

Electron · marked · Cytoscape.js · Lucide · SortableJS · React/Babel (JSX 미리보기) · js-beautify · Terser

## 라이선스

라이선스를 정해서 이곳에 적어주세요. (예: MIT)
