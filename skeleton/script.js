/**
 * 제공 코드
 */
// 기본 작가, 분류, 도서 데이터 (JavaScript Array)
const categories = categoryRawData
const authors = authorRawData
const books = bookRawData
// 데이터 확인
console.log(categories.length)
console.log(categories[0])
console.log(authors.length)
console.log(authors[0])
console.log(books.length)
console.log(books[0])

/**
 * 대부분의 작업은 script.js에서 진행해도 무방하나 원한다면 js 파일 추가 가능
 * HTML 요소 추가를 위한 `.innerHTML` 사용 금지, 요소의 내용을 비우는 용도로는 사용 가능 (`.innerHTML = ```)
 */

/* ==========================================================================
 * F901 도서 목록 출력 (팀원 A)
 * ========================================================================== */
const DEFAULT_COVER = 'stack-of-books.png'
const bookListRow = document.querySelector('#book-list-row')

// id로 작가 / 분류 이름 찾기
const getAuthorName = (authorId) => {
  const author = authors.find((item) => item.id === authorId)
  return author ? author.name : '작가 미상'
}
const getCategoryName = (categoryId) => {
  const category = categories.find((item) => item.id === categoryId)
  return category ? category.name : '미분류'
}

// 도서 한 권을 Bootstrap Card Component(그리드 col 포함)로 생성
const createBookCard = (book) => {
  const col = document.createElement('div')
  col.classList.add('col-12', 'col-sm-6', 'col-md-4', 'col-lg-3')

  const card = document.createElement('div')
  card.classList.add('card', 'h-100')

  // 커버 이미지가 없거나 빈 문자열이면 기본 이미지 출력
  const img = document.createElement('img')
  img.classList.add('card-img-top', 'object-fit-cover')
  img.style.height = '300px'
  img.src = book.cover ? book.cover : DEFAULT_COVER
  img.alt = book.title
  img.addEventListener('error', () => {
    if (!img.src.endsWith(DEFAULT_COVER)) img.src = DEFAULT_COVER
  })

  const cardBody = document.createElement('div')
  cardBody.classList.add('card-body', 'd-flex', 'flex-column')

  const title = document.createElement('h6')
  title.classList.add('card-title')
  title.textContent = book.title

  const meta = document.createElement('p')
  meta.classList.add('card-subtitle', 'small', 'text-body-secondary', 'mb-2')
  meta.textContent = `${getAuthorName(book.authorId)} · ${getCategoryName(book.categoryId)}`

  const desc = document.createElement('p')
  desc.classList.add('card-text', 'small')
  desc.textContent = book.description.length > 60
    ? `${book.description.slice(0, 60)}...`
    : book.description

  cardBody.append(title, meta, desc, createFavoriteButton(book))
  card.append(img, cardBody)
  col.appendChild(card)
  return col
}

// 도서 배열을 container 내부에 그리드로 출력
const renderBooks = (container, bookList, emptyMessage = '출력할 도서가 없습니다.') => {
  container.innerHTML = '' // 내용 제거 용도로만 사용
  if (bookList.length === 0) {
    const empty = document.createElement('p')
    empty.classList.add('text-body-secondary')
    empty.textContent = emptyMessage
    container.appendChild(empty)
    return
  }
  bookList.forEach((book) => container.appendChild(createBookCard(book)))
}

// Home 탭에 현재 출력 중인 도서 목록 (검색 시 변경됨)
let displayedBooks = books
const renderHome = (emptyMessage) => renderBooks(bookListRow, displayedBooks, emptyMessage)


/* ==========================================================================
 * F902 검색 기능 (팀원 A)
 * ========================================================================== */
const searchForm = document.querySelector('#search-form')
const searchInput = document.querySelector('#search-input')
const searchResetBtn = document.querySelector('#search-reset')

// 검색 기준별로 비교할 문자열 추출
const searchTargets = {
  title: (book) => book.title,
  author: (book) => getAuthorName(book.authorId),
  category: (book) => getCategoryName(book.categoryId),
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault()
  const keyword = searchInput.value.trim()
  if (!keyword) {
    alert('검색어를 입력하세요.')
    return
  }
  const type = searchForm.querySelector('input[name="search-type"]:checked').value
  const lowerKeyword = keyword.toLowerCase()
  displayedBooks = books.filter((book) =>
    searchTargets[type](book).toLowerCase().includes(lowerKeyword)
  )
  renderHome(`'${keyword}'에 대한 검색 결과가 없습니다.`)
})

// 검색 초기화: 입력값을 비우고 전체 목록 다시 출력
const resetSearch = () => {
  searchForm.reset()
  displayedBooks = books
  renderHome()
}
searchResetBtn.addEventListener('click', resetSearch)


/* ==========================================================================
 * F903 도서 데이터 입력 탭 (팀원 B)
 * ========================================================================== */
// nav-link의 data-tab 값과 `${tab}-container` id를 매칭하여 화면 전환
const navLinks = document.querySelectorAll('.navbar .nav-link[data-tab]')
let currentTab = 'home'

const showTab = (tabName) => {
  navLinks.forEach((link) => {
    const tab = link.dataset.tab
    const container = document.querySelector(`#${tab}-container`)
    const isTarget = tab === tabName
    container.classList.toggle('d-none', !isTarget)
    link.classList.toggle('active', isTarget)
  })
  currentTab = tabName
}

navLinks.forEach((link) => {
  link.addEventListener('click', () => showTab(link.dataset.tab))
})


/* ==========================================================================
 * F904 도서 데이터 추가 (팀원 B)
 * ========================================================================== */
const createForm = document.querySelector('#create-form')
const createErrors = document.querySelector('#create-book-errors')

// 에러 메시지 목록 출력
const showCreateErrors = (messages) => {
  createErrors.innerHTML = '' // 내용 제거 용도로만 사용
  messages.forEach((message) => {
    const li = document.createElement('li')
    li.classList.add('text-danger')
    li.textContent = message
    createErrors.appendChild(li)
  })
}

// 이름으로 데이터를 찾고, 없으면 새 id를 부여하여 배열에 추가한 뒤 id 반환
const findOrCreateId = (list, name) => {
  const found = list.find((item) => item.name === name)
  if (found) return found.id
  const newId = list.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1
  list.push({ id: newId, name })
  return newId
}

createForm.addEventListener('submit', (event) => {
  event.preventDefault()
  const title = document.querySelector('#title-input').value.trim()
  const authorName = document.querySelector('#author-input').value.trim()
  const imgUrl = document.querySelector('#img-input').value.trim()
  const description = document.querySelector('#desc-input').value.trim()
  const categoryName = document.querySelector('#category-input').value.trim()

  // 필수 입력 검증
  const errors = []
  if (!title) errors.push('제목을 입력하세요.')
  if (!authorName) errors.push('작가를 입력하세요.')
  if (!description) errors.push('소개를 입력하세요.')
  if (!categoryName) errors.push('분류를 입력하세요.')
  if (errors.length > 0) {
    showCreateErrors(errors)
    return
  }

  // 이미지는 http로 시작하는 URL만 허용, 아니면 빈 문자열
  const newBook = {
    title,
    description,
    cover: imgUrl.startsWith('http') ? imgUrl : '',
    authorId: findOrCreateId(authors, authorName),
    categoryId: findOrCreateId(categories, categoryName),
  }
  books.unshift(newBook) // 전체 도서 목록 제일 앞에 추가

  createForm.reset()
  showCreateErrors([])
  resetSearch() // 검색 상태를 초기화해야 새 도서가 목록에 바로 보임
  showTab('home') // 추가 후 도서 목록 탭으로 이동
})


/* ==========================================================================
 * F905 즐겨찾기 기능 (팀원 A)
 * ========================================================================== */
const favoriteListRow = document.querySelector('#favorite-list-row')
// 도서 데이터에 고유 id가 없으므로 도서 객체 참조 자체를 저장
const favoriteBooks = new Set()

const renderFavorites = () => {
  // 즐겨찾기 탭에서는 목록 순서(전체 도서 순서)를 유지하여 출력
  const favoriteList = books.filter((book) => favoriteBooks.has(book))
  renderBooks(favoriteListRow, favoriteList, '즐겨찾기에 추가한 도서가 나열됩니다.')
}

const toggleFavorite = (book) => {
  if (favoriteBooks.has(book)) {
    favoriteBooks.delete(book)
  } else {
    favoriteBooks.add(book)
  }
  renderHome()
  renderFavorites()
  // 즐겨찾기 탭에서 모든 도서를 제거하면 Home 탭으로 이동
  if (currentTab === 'favorites' && favoriteBooks.size === 0) {
    showTab('home')
  }
}

// 즐겨찾기 여부에 따라 모양이 달라지는 카드용 버튼 생성
function createFavoriteButton(book) {
  const isFavorite = favoriteBooks.has(book)
  const button = document.createElement('button')
  button.type = 'button'
  button.classList.add('btn', 'btn-sm', 'mt-auto', 'align-self-start')
  button.classList.add(isFavorite ? 'btn-warning' : 'btn-outline-primary')
  button.textContent = isFavorite ? '★ 취소' : '☆ 즐겨찾기'
  button.addEventListener('click', () => toggleFavorite(book))
  return button
}


/* ==========================================================================
 * 초기 화면 출력
 * - 모든 섹션의 상수/함수가 선언된 뒤에 실행해야 함
 *   (favoriteBooks 선언 전에 카드를 그리면 ReferenceError 발생)
 * ========================================================================== */
renderHome()
renderFavorites()

