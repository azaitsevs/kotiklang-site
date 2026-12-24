'use strict'

// All three short previews use the app's Slovak content. Nothing leaves the page.
{
  const stage = document.querySelector('#stage')
  const board = document.querySelector('#board')
  const mode = document.querySelector('#mode')
  const covers = document.querySelectorAll('.cartridge')
  const pictures = document.querySelector('[data-game=pictures]')
  const quiz = document.querySelector('#quiz')
  const closeButton = document.querySelector('#close-game')
  let active = null
  let state
  const t = (ru, en) => document.documentElement.lang === 'ru' ? ru : en
  function node(parent, tag, content, className) {
    const el = document.createElement(tag)
    if (content) el.textContent = content
    if (className) el.className = className
    parent.append(el)
    return el
  }
  function button(parent, text, click, className) {
    const b = node(parent, 'button', text, className)
    b.type = 'button'
    b.addEventListener('click', click)
    return b
  }
  function photo(parent, name) {
    const img = node(parent, 'img')
    img.alt = ''
    img.src = 'assets/' + name
    return img
  }
  const story = [
    {
      picture:'choose_descent',
      text:'Martin a Zora sú na túre v Nízkych Tatrách. Nad hrebeňom tmavnú mraky a na rázcestí si musia vybrať cestu späť.',
      ru:'Мартин и Зора идут в поход в Низких Татрах. Над хребтом сгущаются тучи. На развилке нужно выбрать путь обратно.',
      en:'Martin and Zora are hiking in the Low Tatras. Clouds are gathering over the ridge. At a fork in the trail they have to choose a way back.'
    },
    {
      picture:'dry_ending',
      choice:'Vrátime sa známou cestou priamo k autu.',
      text:'Prvé kvapky dopadnú na sklo, keď už obaja sedia v aute. Martin sa na chvíľu pozrie na mraky nad hrebeňom. Potom naštartuje. Ešte stihnú obed doma.',
      ru:'Первые капли падают на стекло, когда оба уже сидят в машине. Мартин на мгновение смотрит на тучи над хребтом и заводит машину. Они ещё успеют пообедать дома.',
      en:'They’re both in the car when the first drops hit the windscreen. Martin takes one last look at the clouds over the ridge and starts the car. They’ll be home in time for lunch.'
    },
    {
      picture:'map_ending',
      choice:'Zídeme k informačnému centru a tam počkáme na autobus.',
      text:'Kým vonku prší, na mape si naplánujú kratšiu túru na deň s lepším počasím. Keď príde autobus, nastúpia a odvezú sa k autu.',
      ru:'Пока на улице идёт дождь, они намечают по карте более короткий поход на день с хорошей погодой. Когда приходит автобус, они садятся и едут к машине.',
      en:'While it rains outside, they use the map to plan a shorter hike for a sunny day. When the bus arrives, they get on and ride back to the car.'
    }
  ]
  function showStory() {
    const page = story[state.page]
    photo(board, 'visual_novel_mountain_' + page.picture + '.webp')
    const pageBody = node(board, 'div')
    node(pageBody, 'h4', 'Mraky nad hrebeňom').lang = 'sk'
    node(pageBody, 'p', state.translated ? t(page.ru,page.en) : page.text).lang =
      state.translated ? document.documentElement.lang : 'sk'
    button(pageBody, state.translated ? t('Показать оригинал','Show original') : t('Показать перевод','Show translation'), () => {
      state.translated = !state.translated
      renderBoard()
    }, 'translate')
    if (state.page) return restartButton(pageBody)
    story.slice(1).forEach((option,i) => {
      button(pageBody, option.choice, () => {
        state.page = i + 1
        state.translated = false
        renderBoard()
      }, 'choice').lang = 'sk'
    })
  }
  function restartButton(parent) {
    button(parent, t('Ещё раз ↻','Play again ↻'), start, 'button')
  }
  function showPairs() {
    const matched = state.matched
    if (matched.size === words.length) {
      node(board, 'h4', t('Все пары собраны!','All pairs matched!'))
      node(board, 'p', t('Попыток — ','Attempts — ') + state.attempts)
      return restartButton(board)
    }
    node(board,'h4', t('Соедини слово и перевод','Match each word to its translation'))
    const grid = node(board,'div',null,'pair-grid')
    for (const [col,order] of [state.left,state.right].entries()) {
      const column = node(grid, 'div')
      for (const item of order) {
        const label = col ? t(item.ru,item.en) : item.sk
        const b = button(column, label, event => {
          state.miss = false
          state.chosen[col] = state.chosen[col] === item ? null : item
          const [a,b] = state.chosen
          if (a && b) {
            state.attempts++
            if (a === b) matched.add(a)
            else state.miss = true
            state.chosen = [null,null]
          }
          renderBoard()
          if (event.detail === 0) {
            const columns = board.querySelectorAll('.pair-grid > div')
            const other = state.chosen[col] ? 1 - col : 0
            columns[other]?.querySelector('button:enabled')?.focus({preventScroll:true})
          }
        }, 'choice')
        if (!col) b.lang = 'sk'
        b.setAttribute('aria-pressed',String(state.chosen[col] === item))
        b.disabled = matched.has(item)
      }
    }
    node(board,'p',state.miss ? t('Попробуй другую пару','Try another pair') :
      t('Найдено пар — ','Pairs found — ') + matched.size + ' / 3').role = 'status'
  }
  function showSpace() {
    const win = state.wave === words.length
    if (win || !state.lives) {
      node(board, 'h4', win ? t('Все волны пройдены!','All waves cleared!') : t('Жизни закончились','Out of lives'))
      node(board, 'p', t('Сбито кораблей — ','Ships hit — ') + state.wave + ' / 3')
      return restartButton(board)
    }
    const target = state.targets[state.wave]
    node(board,'h4', t('Найди перевод слова «','Find the translation of “') + t(target.ru,target.en) + t('»','”'))
    const score = node(board, 'p', '♥ '.repeat(state.lives) + ' · ' + (state.wave + 1) + ' / 3')
    const fleet = node(board, 'div',null,'fleet')
    const gun = photo(board,'word_war_turret_base.png')
    gun.className = 'gun'
    state.fleet.forEach((item,i) => {
      const ship = button(fleet, '', () => {
        if (state.firing) return
        const hit = target === item
        state.firing = true
        ship.classList.add(hit ? 'hit' : 'miss')
        score.textContent = hit ? t('Попадание!','Direct hit!') : t('Промах!','Miss!')
        const a = gun.getBoundingClientRect()
        const b = ship.getBoundingClientRect()
        const bolt = node(board,'i',null,'bolt')
        const dx = b.x + b.width / 2 - a.x - a.width / 2
        const dy = b.y + b.height / 3 - a.y - 20
        bolt.style.setProperty('--dx',dx+'px')
        bolt.style.setProperty('--dy',dy+'px')
        state.timer = setTimeout(() => {
          if (hit) {
            state.wave++
            state.fleet = shuffled(words)
          } else state.lives--
          state.firing = false
          renderBoard()
        }, 660)
      })
      ship.lang = 'sk'
      photo(ship,'word_war_ship_' + ['violet','blue','pink'][i] + '.png')
      node(ship,'span',item.sk)
    })
  }
  function start() {
    clearTimeout(state?.timer)
    state = {
      page:0, translated:false,
      matched:new Set(), chosen:[null,null], left:shuffled(words),right:shuffled(words), attempts:0,
      targets:shuffled(words),fleet:shuffled(words),wave:0,lives:3
    }
    if (state.left.every((word,i) => word === state.right[i])) state.right.push(state.right.shift())
    renderBoard()
  }
  function renderBoard(focus = true) {
    const game = active.dataset.game
    mode.textContent = active.querySelector('.game-name').innerText
    board.replaceChildren()
    board.className = game
    if (game === 'story') showStory()
    if (game === 'pairs') showPairs()
    if (game === 'space') showSpace()
    const complete = (game === 'space' && state.wave === words.length) ||
      (game === 'pairs' && state.matched.size === words.length) ||
      (game === 'story' && state.page > 0)
    document.dispatchEvent(new CustomEvent('game-progress', {detail:{ game, complete }}))
    if (focus) stage.focus({preventScroll:true})
  }
  function closeStage(returnToMap = true) {
    clearTimeout(state?.timer)
    stage.hidden = true
    quiz.hidden = false
    pictures.setAttribute('aria-pressed','true')
    board.replaceChildren()
    active?.setAttribute('aria-expanded','false')
    if (returnToMap) {
      active.focus({preventScroll:true})
      document.querySelector('.atlas').scrollIntoView({block:'center'})
    }
    active = null
    document.dispatchEvent(new CustomEvent('game-progress', {detail:{ game:'pictures', complete:finished }}))
  }
  pictures.addEventListener('click', () => {
    closeStage(false)
    question.focus({preventScroll:true})
    quiz.scrollIntoView({block:'center'})
  })
  for (const cover of covers) {
    cover.addEventListener('click', () => {
      if (cover === active) return closeStage()
      active?.setAttribute('aria-expanded','false')
      active = cover
      quiz.hidden = true
      pictures.setAttribute('aria-pressed','false')
      cover.setAttribute('aria-expanded','true')
      stage.hidden = false
      start()
      stage.scrollIntoView({block:'center'})
    })
  }
  stage.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeStage()
  })
  closeButton.addEventListener('click', closeStage)
  new MutationObserver(() => {
    if (active && !state.firing) renderBoard(false)
  }).observe(document.documentElement, { attributeFilter:['lang'] })
}
