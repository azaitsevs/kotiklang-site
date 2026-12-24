'use strict'
const nightSwitch = document.querySelector('.time')
const buddy = document.querySelector('.talk')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const phrases = [
  ['Ahoj!', 'Привет!', 'Hello!'],
  ['Ďakujem!', 'Спасибо!', 'Thank you!'],
  ['Prosím.', 'Пожалуйста.', 'Please.'],
  ['Čau!', 'Пока!', 'Bye!']
]
let phrase = 0

function labelScene() {
  const ru = document.documentElement.lang === 'ru'
  nightSwitch.setAttribute('aria-label', ru ? 'Ночной режим' : 'Night mode')
  buddy.querySelector('strong').textContent = phrases[phrase][0]
  document.querySelector('#meaning').textContent = phrases[phrase][ru ? 1 : 2]
  buddy.setAttribute('aria-label', phrases[phrase][0] + ' ' + phrases[phrase][ru ? 1 : 2] +
    (ru ? ' Следующая фраза' : ' Next phrase'))
}
labelScene()
new MutationObserver(labelScene).observe(document.documentElement, { attributeFilter:['lang'] })
function toggleNight() {
  const night = document.documentElement.classList.toggle('night')
  nightSwitch.setAttribute('aria-pressed', String(night))
  document.querySelector('meta[name=theme-color]').content = night ? '#131e42' : '#fffaf0'
}
nightSwitch.addEventListener('click', () => {
  if (reducedMotion.matches || !document.startViewTransition) return toggleNight()
  const box = nightSwitch.getBoundingClientRect()
  document.documentElement.style.setProperty('--origin', (box.left + box.width/2) + 'px ' + (box.top + box.height/2) + 'px')
  document.startViewTransition(toggleNight)
})

function sparkleAt(element) {
  if (reducedMotion.matches || !element.animate) return
  for (let i=0; i<10; i++) {
    const angle = 2 * Math.PI * i / 10
    const spark = document.createElement('span')
    spark.className = 'confetti'
    spark.setAttribute('aria-hidden','true')
    spark.textContent = i%2 ? '✦' : '●'
    const r = element.offsetWidth * .6 + 14
    const dr = element.offsetHeight * .58 + 12
    element.append(spark)
    const anim = spark.animate([
      { transform:'scale(.25)', opacity:0 },
      { opacity:1, offset:.24 },
      { transform:'translate(' + Math.cos(angle)*r + 'px,' + Math.sin(angle)*dr + 'px) rotate(90deg) scale(1.3)',opacity:0 }
    ], { duration:570, easing:'ease-out' })
    anim.onfinish = () => spark.remove()
  }
}
buddy.addEventListener('click', () => {
  phrase = (phrase + 1) % phrases.length
  labelScene()
  sparkleAt(buddy.querySelector('.bubble'))
})
options.addEventListener('click', () => {
  const tile = options.querySelector('.correct')
  if (tile && !options.querySelector('.wrong')) sparkleAt(tile)
})
const hero = document.querySelector('.hero')
hero.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType !== 'mouse') return
  const box = buddy.getBoundingClientRect()
  const x = event.clientX - box.left - box.width * .5
  const y = event.clientY - box.top - box.height * .4
  const scale = 6 / Math.max(100, Math.hypot(x, y))
  buddy.style.setProperty('--look-x', x * scale + 'px')
  buddy.style.setProperty('--look-y', y * scale + 'px')
})
hero.addEventListener('pointerleave', () => {
  buddy.style.removeProperty('--look-x')
  buddy.style.removeProperty('--look-y')
})
