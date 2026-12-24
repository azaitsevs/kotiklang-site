'use strict'

const words = [
  { sk: 'jablko', ru: 'яблоко', en: 'apple' },
  { sk: 'chlieb', ru: 'хлеб', en: 'bread' },
  { sk: 'hruška', ru: 'груша', en: 'pear' }
]
const question = document.querySelector('#question')
const hint = document.querySelector('#hint')
const next = document.querySelector('#next')
const options = document.querySelector('#options')
const steps = document.querySelectorAll('.steps i')
const languages = document.querySelectorAll('.languages a')

let lang = document.documentElement.lang
let round = words.slice()
let choices = [words[2], words[0], words[1]]
let index = 0
let answers = []
let finished = false

function shuffled(items) {
  const copy = items.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const item = copy[j]
    copy[j] = copy[i]
    copy[i] = item
  }
  return copy
}

function render() {
  const ru = lang === 'ru'
  const target = round[index]
  const picked = answers[index]
  const correct = picked === target
  const score = answers.filter((answer, i) => answer === round[i]).length
  document.querySelector('#counter').textContent = (index + 1) + ' / ' + round.length
  steps.forEach((step, i) => {
    step.className = i > index ? '' : answers[i] && answers[i] !== round[i] ? 'miss' : 'current'
  })
  const word = document.createElement('span')
  word.lang = 'sk'
  word.textContent = target.sk
  question.replaceChildren(ru ? 'Где здесь ' : 'Which is ', word, '?')
  hint.classList.toggle('bad', !!picked && !correct && !finished)
  if (finished) {
    question.textContent = ru ? 'Итог игры' : 'Your score'
    hint.textContent = ru ? 'Верных ответов — ' + score + ' из 3' : score + ' out of 3 correct'
    next.textContent = ru ? 'Ещё раз ↻' : 'Play again ↻'
  } else {
    const label = correct ? (ru ? 'Верно! ' : 'Correct! ') : (ru ? 'Мимо! ' : 'Not quite! ')
    hint.textContent = picked ? label + target.sk + ' — ' + target[lang] + '.' :
      (ru ? 'Выбери одну из трёх картинок.' : 'Choose one of the three pictures.')
    next.textContent = index === round.length - 1 ? (ru ? 'Мой результат →' : 'See score →') :
      (ru ? 'Дальше →' : 'Next →')
  }
  next.hidden = !picked
  options.replaceChildren(...choices.map(item => {
    const tile = document.createElement('button')
    tile.type = 'button'
    const image = new Image()
    image.alt = item[lang]
    image.src = 'assets/word_' + item.en + '_cutout.png'
    tile.append(image)
    if (finished) {
      const caption = document.createElement('span')
      caption.lang = 'sk'
      caption.textContent = item.sk
      tile.append(caption)
    } else if (picked) {
      if (item === target) tile.className = 'correct'
      else if (item === picked) tile.className = 'wrong'
    }
    tile.disabled = !!picked
    tile.addEventListener('click', () => {
      if (answers[index]) return
      answers.push(item)
      render()
      next.focus({ preventScroll: true })
    })
    return tile
  }))
}

next.addEventListener('click', () => {
  if (finished) {
    round = shuffled(words)
    answers = []
    index = 0
    finished = false
  } else if (index === round.length - 1) {
    finished = true
  } else {
    index++
  }
  if (!finished) choices = shuffled(words)
  render()
  document.dispatchEvent(new CustomEvent('game-progress', {detail:{ game:'pictures', complete:finished }}))
  if (finished) next.focus({ preventScroll: true })
  else question.focus({ preventScroll: true })
})

function switchLanguage(value) {
  lang = value
  document.documentElement.lang = lang
  document.title = lang === 'en' ? 'KotikLang · Learn Slovak with Kitty' : 'KotikLang · Словацкий с котиком'
  for (const link of languages) {
    if (link.lang === lang) link.setAttribute('aria-current', 'true')
    else link.removeAttribute('aria-current')
  }
  render()
}
function setLanguageUrl(value) {
  const url = new URL(location.href)
  if (url.hash === '#english') url.hash = ''
  if (value === 'en') url.searchParams.set('lang', 'en')
  else url.searchParams.delete('lang')
  history.replaceState(null, '', url)
  switchLanguage(value)
}
for (const link of languages) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setLanguageUrl(link.lang)
  })
}
function readLocation() {
  if (location.hash === '#english') setLanguageUrl('en')
  else {
    const value = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ru'
    if (lang !== value || !options.childElementCount) switchLanguage(value)
  }
}
window.addEventListener('hashchange', readLocation)
readLocation()
