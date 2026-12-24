'use strict'

// A stamp belongs to a stop, regardless of the order of play. No account or browser storage.
{
  const stops = Array.from(document.querySelectorAll('.stop'))
  const collected = new Set()
  const prize = document.querySelector('#prize')
  const status = prize.querySelector('.stamp-status')
  const nextStop = document.querySelector('#onward')
  const souvenir = document.querySelector('#souvenir')
  const card = document.querySelector('.post')
  const preview = document.querySelector('.mini-post')
  const translate = (ru, en) => document.documentElement.lang === 'ru' ? ru : en
  let destination
  let current = 'pictures'

  function refresh() {
    const total = stops.length
    const count = collected.size
    const all = count === total
    const currentIndex = stops.findIndex(s => s.dataset.game === current)
    destination = [...stops.slice(currentIndex + 1), ...stops.slice(0, currentIndex)].find(
      stop => !collected.has(stop.dataset.game)
    )
    document.querySelector('[data-count]').textContent = count + ' / ' + total
    document.querySelector('.progress').classList.toggle('earned', all)
    for (const [i,stop] of stops.entries()) {
      const key = stop.dataset.game
      const done = collected.has(key)
      stop.classList.toggle('collected',done)
      stop.querySelector('.badge b').textContent = done ? '✓' : i+1
      const name = stop.querySelector('.game-name').innerText
      stop.setAttribute('aria-label', name + (done ? translate(', пройдено', ', completed') : ''))
      card.querySelector('[data-piece="' + key + '"]').classList.toggle('revealed', done)
      preview.children[i].classList.toggle('revealed', done)
    }
    card.setAttribute('aria-label',translate('Перевернуть открытку', 'Flip the postcard'))
    card.classList.toggle('earned',all)
    souvenir.hidden = !all
    if (prize.hidden) return
    status.textContent = all ? translate('Открытка собрана!', 'Postcard complete!') :
      translate('Открыто фрагментов — ', 'Pieces collected — ') + count + ' / ' + total
    nextStop.textContent = destination ?
      translate('Дальше · ', 'Next · ') + destination.querySelector('.game-name').innerText + ' →' :
      translate('Забрать открытку ↑','Get postcard ↑')
  }

  document.addEventListener('game-progress', event => {
    const { game, complete } = event.detail
    current = game
    const isNew = complete && !collected.has(game)
    if (isNew) collected.add(game)
    prize.hidden = !complete
    refresh()
    if (isNew) {
      sparkleAt(preview)
      // Keep the result and the way forward on screen, even on smaller phones.
      requestAnimationFrame(() => {
        if (prize.getBoundingClientRect().bottom > innerHeight && prize.getBoundingClientRect().top < innerHeight + 260)
          prize.scrollIntoView({block:'nearest'})
      })
    }
  })
  function flip(showBack) {
    card.setAttribute('aria-pressed',String(showBack))
    card.querySelector('.front').setAttribute('aria-hidden',String(showBack))
    card.querySelector('.back').setAttribute('aria-hidden',String(!showBack))
  }
  function celebrate() {
    if (reducedMotion.matches || !card.animate) return
    // Keep the burst inside the screen and leave the download control uncovered.
    const burst = document.createElement('span')
    burst.setAttribute('aria-hidden','true')
    burst.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:5'
    document.body.append(burst)
    const colors = ['#ffb941','#ee6436','#46c092','#8b86df']
    for (let i=0; i<36; i++) {
      const piece = document.createElement('i')
      const side = i%2 ? 1 : -1
      piece.style.cssText = 'position:absolute;bottom:15%;width:8px;height:13px;border-radius:3px'
      piece.style.left = side === 1 ? '3%' : '97%'
      piece.style.background = colors[i%colors.length]
      burst.append(piece)
      const x = side * (6 + Math.random()*29)
      piece.animate([
        { transform:'translate(0,0)', opacity:0 },
        { transform:'translate(' + x + 'vw,-' + (32 + 33*Math.random()) + 'vh) rotate(260deg)', opacity:1, offset:.44 },
        { transform:'translate(' + x*1.35 + 'vw,0) rotate(580deg)', opacity:0 }
      ], {duration:1250,delay:Math.random()*180,easing:'ease-out'})
    }
    setTimeout(() => burst.remove(),1500)
  }
  card.addEventListener('click', () => flip(card.getAttribute('aria-pressed') !== 'true'))
  document.querySelector('.progress').addEventListener('click', () => flip(false))
  nextStop.addEventListener('click', () => {
    if (destination) {
      destination.click()
    } else {
      flip(false)
      souvenir.focus({preventScroll:true})
      card.scrollIntoView({block:'center'})
      celebrate()
    }
  })
  new MutationObserver(refresh).observe(document.documentElement, { attributeFilter:['lang'] })
  refresh()
}
