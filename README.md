# 09-pjt : DOM 조작 PJT

AI 기반 도서 분석과 창작 지원 통합 솔루션 서비스의 **도서 목록 화면**을 JavaScript DOM 조작으로 구현한 프로젝트입니다.

- 실행: `skeleton/index.html`을 브라우저(Chrome)로 열거나, Live Server 등 정적 서버로 실행
- 기술: HTML, JavaScript(Vanilla), Bootstrap 5.3
- 제약: HTML 요소 추가에 `innerHTML` 사용 금지 → 모든 요소는 `createElement` / `append`로 생성 (`innerHTML = ''`은 내용 비우기 용도로만 사용)

---

## 1. 역할 분담

| 팀원 | 담당 요구사항 | 브랜치 |
| --- | --- | --- |
| 팀원 A | F901 도서 목록 출력, F902 검색, F905 즐겨찾기 | `feature/F901-book-list`, `feature/F902-search`, `feature/F905-favorites` |
| 팀원 B | F903 입력 탭 전환, F904 도서 추가, 통합 버그 수정, README | `feature/F903-nav-tab`, `feature/F904-create-book`, `fix/F904-search-reset`, `docs/README` |

---

## 2. 주요 기능

### F901 도서 목록 출력
- `books` 데이터를 Bootstrap **Card**로 `div#book-list-row`에 출력 (커버 이미지 · 제목 · 작가/분류 · 소개 일부)
- `col-12 col-sm-6 col-md-4 col-lg-3` Grid로 화면 크기별 한 줄 개수 조정
- 커버가 없거나 빈 문자열이면 `stack-of-books.png` 출력 (이미지 로드 실패 시에도 대체)

### F902 검색 기능
- 검색 양식은 HTML에 직접 작성: 기준 라디오(제목/작가/분류) + 검색창 + Search 버튼 + 검색 초기화 버튼
- 버튼 클릭 / Enter(form `submit`)로 동작, 검색어가 비어 있으면 `alert('검색어를 입력하세요.')`
- 작가·분류는 `authorId`, `categoryId`로 `authors`, `categories`에서 이름을 찾아 비교
- 검색 결과가 없으면 안내 문구 출력, **검색 초기화** 시 전체 목록 다시 출력

### F903 도서 데이터 입력 탭
- Navbar의 `.nav-link`에 `data-tab` 속성을 두고, `#${tab}-container`의 `d-none` 클래스를 토글하여 화면 전환
- 현재 탭의 nav-link에 `active` 클래스 표시

### F904 도서 데이터 추가
- 제목·작가·소개·분류 필수 → 누락 시 `ul#create-book-errors`에 항목별 에러 메시지 출력
- 이미지 URL은 `http`로 시작할 때만 사용, 아니면 빈 문자열(→ 기본 이미지)
- 없는 작가/분류는 새 id를 부여해 `authors` / `categories`에 추가
- 새 도서는 `unshift`로 **목록 맨 앞**에 추가 후 Home 탭으로 이동 (새로고침 시 사라짐)

### F905 즐겨찾기 기능
- Navbar에 **Favorites** 탭 추가, 카드마다 `☆ 즐겨찾기` / `★ 취소` 토글 버튼 (색상으로 상태 구분)
- 즐겨찾기 도서가 없으면 `즐겨찾기에 추가한 도서가 나열됩니다.` 메시지 출력
- Favorites 탭에서 마지막 도서를 취소하면 Home 탭으로 이동
- 도서 데이터에 고유 id가 없어 **도서 객체 참조를 `Set`에 저장**하는 방식으로 구현

---

## 3. Git 협업 원칙

### 3.1 브랜치 전략 (Git Flow 간소화)

```
master  ── 제출용(최종) 브랜치, develop이 완성되면 병합
  └─ develop  ── 기능 통합 브랜치
       ├─ feature/F9xx-기능명   ── 요구사항 단위 기능 개발
       ├─ fix/F9xx-내용          ── 통합 후 발견된 버그 수정
       └─ docs/README            ── 문서 작업
```

- 요구사항 번호 1개 = feature 브랜치 1개, 항상 최신 `develop`에서 분기
- 병합은 `git merge --no-ff`로 수행하여 어떤 브랜치에서 온 작업인지 그래프에 남김
- 동시에 진행하는 두 브랜치가 같은 함수를 수정하지 않도록 라운드 단위로 작업 분배

| 라운드 | 팀원 A | 팀원 B |
| --- | --- | --- |
| 0 | `develop` 생성, `script.js` 섹션 구성 | - |
| 1 | `feature/F901-book-list` | `feature/F903-nav-tab` |
| 2 | `feature/F902-search` | `feature/F904-create-book` → `fix/F904-search-reset` |
| 3 | `feature/F905-favorites` | `docs/README` |

### 3.2 커밋 메시지 규칙

`타입(요구사항번호): 내용` 형식, 하나의 의미 있는 기능 단위가 동작할 때 커밋

| 타입 | 용도 |
| --- | --- |
| `feat` | 기능 추가 |
| `fix` | 버그 수정 |
| `chore` | 구조 정리, 설정 등 기능 외 작업 |
| `docs` | 문서 작업 |

예) `feat(F902): 검색어 필터링, 빈 검색어 alert, 검색 초기화 구현`

### 3.3 브랜치 운영 중 문제 상황과 원인 분석

1. **같은 파일(script.js) 동시 수정으로 인한 충돌 우려**
   - 원인: 두 사람 모두 `script.js` 맨 아래에 코드를 이어 붙이면 같은 위치를 수정하게 되어 merge conflict가 발생함
   - 해결: 작업 시작 전 `develop`에 **요구사항별 섹션 주석**을 먼저 커밋(`chore`)하고, 각자 자기 섹션 안에서만 작성 → 1, 2라운드 모두 충돌 없이 자동 병합됨
2. **병렬 개발한 기능 간 통합 버그 (F902 ↔ F904)**
   - 현상: 검색 상태에서 도서를 추가하면 검색창에 이전 검색어가 그대로 남아 있었음
   - 원인: F904는 F902가 병합되기 전 `develop`에서 분기하여 `resetSearch()`의 존재를 몰랐음
   - 해결: 통합 후 `fix/F904-search-reset` 브랜치에서 `resetSearch()`를 호출하도록 수정
3. **선언 전 변수 참조 문제 (F905)**
   - 현상: 카드 생성 시 F905 섹션의 `favoriteBooks`(const)를 참조하는데, F901 섹션에서 초기 렌더링을 바로 호출하면 TDZ로 `ReferenceError` 발생
   - 해결: 초기 렌더링 호출을 파일 맨 아래 **"초기 화면 출력"** 섹션으로 이동

### 3.4 원칙 준수 점검

제출용 저장소의 커밋 그래프(3.5) 기준으로 점검한 결과입니다.

- [x] 최종 결과를 `master` 브랜치에 반영
- [ ] 모든 기능은 feature 브랜치에서 개발 후 `develop`에 `--no-ff` 병합
  - 제출용 저장소에는 `master` 브랜치만 있고, 기능 코드가 `제출` 커밋 하나로 올라가 있어 브랜치·병합 기록이 남아 있지 않음
- [ ] 커밋 메시지에 타입과 요구사항 번호 표기
  - 문서 커밋은 `docs:` 타입을 표기했으나 요구사항 번호는 없음, `제출` 커밋은 규칙을 따르지 않음
- [ ] 최종 결과는 `develop` → `master` 병합으로 반영
  - `develop` 브랜치 없이 `master`에 직접 커밋함

> 3.1~3.3의 브랜치 전략은 계획했던 협업 방식이며, 다음 프로젝트에서는 제출용 저장소에서도 처음부터 브랜치를 나눠 작업하여 기록이 그래프에 남도록 할 예정입니다.

### 3.5 커밋 내역

GitLab의 Repository > Graph 화면입니다.

![commit graph](images/commit_graph.png)

> 제출용 저장소에는 최종 결과가 `제출` 커밋 하나로 올라가 있습니다. 그래서 그래프에는 브랜치와 병합 기록 없이 `master`의 커밋만 일렬로 보입니다.

---

## 4. 실행 결과

> 실행 화면 캡처는 `images/` 폴더에 있습니다. (Chrome, 1280×900)

### F901 도서 목록 출력
전체 도서가 Bootstrap Card로 출력되고, 화면 너비에 따라 한 줄에 4개씩 배치됩니다.

![F901 도서 목록](images/F901.png)

### F902 검색 기능
**작가** 기준으로 `한강`을 검색한 결과입니다.

![F902 작가 검색](images/F902.png)

검색 결과가 없으면 안내 문구를 출력합니다.

![F902 검색 결과 없음](images/F902_empty.png)

### F903 도서 데이터 입력 탭
Navbar의 **Create**를 누르면 입력 화면으로 전환되고, 현재 탭에 `active`가 표시됩니다.

![F903 Create 탭](images/F903.png)

### F904 도서 데이터 추가
제목만 입력하고 추가하면, 빠진 항목별 에러 메시지가 출력됩니다.

![F904 필수값 에러](images/F904_error.png)

모든 값을 입력하면 Home 탭으로 이동하고, 새 도서가 목록 맨 앞에 추가됩니다. 이미지 URL이 `http`로 시작하지 않으면 기본 이미지가 사용됩니다.

![F904 도서 추가 결과](images/F904.png)

### F905 즐겨찾기 기능
즐겨찾기한 도서가 없을 때의 Favorites 탭입니다.

![F905 즐겨찾기 없음](images/F905_empty.png)

Home에서 즐겨찾기를 누르면 버튼이 `★ 취소`(노란색)로 바뀝니다.

![F905 Home 즐겨찾기 버튼](images/F905_home.png)

Favorites 탭에는 즐겨찾기한 도서만 출력됩니다.

![F905 즐겨찾기 목록](images/F905.png)

---

## 5. 학습 내용

- `document.createElement`, `classList`, `textContent`, `append`로 innerHTML 없이 안전하게 DOM 생성
- form `submit` 이벤트 + `preventDefault()`로 버튼 클릭과 Enter 입력을 한 번에 처리
- `data-*` 속성(`dataset`)을 활용한 탭 전환의 일반화 → Favorites 탭 추가 시 JS 수정 없이 HTML만 추가
- 화면을 상태(`displayedBooks`, `favoriteBooks`, `currentTab`)로부터 다시 그리는 방식의 장점
- `const`/`let`의 TDZ와 함수 선언식 호이스팅의 차이

## 6. 느낀 점

### 최재호

- `innerHTML` 없이 `createElement`와 `append`만으로 카드를 만들면서 처음에는 코드가 길어 번거로웠다. 그래도 요소 하나하나를 직접 만들다 보니 DOM 트리 구조를 확실히 이해하게 되었고, 사용자 입력이 HTML로 해석되지 않아 안전하다는 점도 알게 되었다.
- 검색, 도서 추가, 즐겨찾기가 모두 같은 목록을 다시 그리는 구조여서, 화면을 직접 고치기보다 **상태를 바꾸고 다시 렌더링하는 방식**이 버그를 줄이고 기능을 붙이기 쉽다는 것을 느꼈다.
- 같은 `script.js`를 둘이 함께 수정해야 해서 충돌이 걱정됐다. 작업 전에 섹션 주석으로 **작업 영역을 먼저 나누니** 병합이 충돌 없이 끝났고, 협업에서는 코드보다 규칙을 먼저 정하는 것이 중요하다고 느꼈다.

### 최기영

- 각자 브랜치에서는 잘 동작하던 기능이 합치고 나니 검색어가 남아 있는 버그가 생겼다. 이를 보면서 **병합 직후 통합 테스트**를 꼭 해야 한다는 것을 체감했다.
- 초기 렌더링 위치 때문에 생긴 `ReferenceError`를 해결하면서 `const`의 TDZ와 함수 선언식 호이스팅의 차이를 직접 겪어 보았다. 책으로만 보던 개념을 실제로 이해하게 된 계기였다.
- `data-tab` 속성으로 탭 전환을 일반화해 두니, 나중에 Favorites 탭을 추가할 때 JS를 고치지 않고 HTML만 추가하면 되었다. 처음 설계를 조금 더 일반적으로 해 두면 이후 확장이 훨씬 편하다는 것을 배웠다.
