// Efectos de interfaz: aparición del contenido al desplazarse, luz que sigue al puntero,
// ondas en los botones, encabezado activo, avisos y botón para volver arriba.
// Se carga después de tienda.js y no modifica la lógica de la tienda.
(() => {
  const main = document.querySelector('main')
  const header = document.querySelector('header')
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)')

  /* Avisos accesibles: window.toast(mensaje, 'warn') */
  const stack = document.createElement('div')
  stack.className = 'toasts'
  stack.setAttribute('role', 'status')
  stack.setAttribute('aria-live', 'polite')
  document.body.append(stack)
  window.toast = (message, kind = '') => {
    const item = document.createElement('div')
    item.className = 'toast ' + kind
    item.textContent = message
    stack.append(item)
    while (stack.children.length > 3) stack.firstChild.remove()
    setTimeout(() => {
      if (!motion.matches) return item.remove()
      item.classList.add('out')
      item.addEventListener('animationend', () => item.remove(), { once: true })
    }, 3600)
  }

  /* Aparición escalonada: se animan solo los elementos "hoja" de cada vista. */
  const targets = ':scope > *, :scope > div > *, :scope > div > section > *, .grid > *, .benefits > *, .team-grid > *, .compare > *'
  let observer
  let lastHash = location.hash
  function reveal() {
    observer?.disconnect()
    if (!motion.matches || !('IntersectionObserver' in window)) return
    const found = [...main.querySelectorAll(targets)].filter(el => !el.closest('.hero') && !el.matches('template, noscript, script'))
    const leaves = found.filter(el => !found.some(other => other !== el && el.contains(other)))
    // El margen superior enorme cuenta como "visto" todo lo que quedó arriba, así un salto
    // de desplazamiento largo no deja elementos ocultos.
    observer = new IntersectionObserver(entries => {
      let step = 0
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        if (entry.boundingClientRect.bottom < 0) {
          entry.target.removeAttribute('data-reveal')
          continue
        }
        entry.target.style.setProperty('--d', Math.min(step++, 7) * 70 + 'ms')
        entry.target.classList.add('is-in')
      }
    }, { rootMargin: '100000px 0px -6% 0px', threshold: 0.08 })
    for (const el of leaves) {
      el.dataset.reveal = ''
      observer.observe(el)
    }
  }
  main.addEventListener('animationend', e => {
    if (e.animationName !== 'reveal-up') return
    e.target.classList.remove('is-in')
    e.target.removeAttribute('data-reveal')
    e.target.style.removeProperty('--d')
  })

  /* Enlace de la sección actual en la navegación. */
  const links = [...document.querySelectorAll('nav a')]
  function markNav() {
    const [route, query] = location.hash.split('?')
    let current
    if (route === '#catalogo') {
      const use = new URLSearchParams(query).get('uso')
      current = use ? links.find(a => a.getAttribute('href') === '#catalogo?uso=' + use) : links[0]
    } else {
      current = links.find(a => a.getAttribute('href') === route)
    }
    for (const a of links) {
      if (a === current) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    }
  }

  // tienda.js reemplaza el contenido de <main> en cada vista. Solo se anima cuando cambia la dirección,
  // no al sumar unidades al carrito ni al actualizar precios.
  new MutationObserver(() => {
    if (location.hash === lastHash) return
    lastHash = location.hash
    markNav()
    reveal()
  }).observe(main, { childList: true })
  markNav()
  reveal()

  /* Contador del carrito con rebote. */
  const count = document.getElementById('count')
  let previous = count.textContent
  new MutationObserver(() => {
    if (count.textContent === previous) return
    previous = count.textContent
    count.classList.remove('bump')
    void count.offsetWidth
    count.classList.add('bump')
  }).observe(count, { childList: true, characterData: true, subtree: true })
  count.addEventListener('animationend', () => count.classList.remove('bump'))

  /* Luz que sigue al puntero en las tarjetas e inclinación de la notebook de portada. */
  let tilted
  function resetTilt() {
    tilted?.style.removeProperty('--rx')
    tilted?.style.removeProperty('--ry')
    tilted = null
  }
  main.addEventListener('pointermove', e => {
    if (!finePointer.matches) return
    const card = e.target.closest('article, .benefits a')
    if (card) {
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', e.clientX - r.left + 'px')
      card.style.setProperty('--my', e.clientY - r.top + 'px')
    }
    const showcase = e.target.closest('.showcase')
    const device = showcase?.querySelector('.featured-device')
    if (!device || !motion.matches || showcase.classList.contains('paused')) return resetTilt()
    const r = showcase.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    device.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg')
    device.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg')
    tilted = device
  })
  main.addEventListener('pointerleave', resetTilt)

  /* Onda al pulsar botones. */
  document.addEventListener('pointerdown', e => {
    const button = e.target.closest('button, .btn, .secondary')
    if (!button || button.matches('#theme, #motion, :disabled') || !motion.matches) return
    const r = button.getBoundingClientRect()
    const size = Math.max(r.width, r.height) * 2.2
    const wave = document.createElement('span')
    wave.className = 'ripple'
    wave.setAttribute('aria-hidden', 'true')
    wave.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`
    button.append(wave)
    wave.addEventListener('animationend', () => wave.remove())
  })

  /* Encabezado con sombra al desplazarse y botón para volver arriba. */
  const toTop = document.createElement('button')
  toTop.type = 'button'
  toTop.className = 'to-top'
  toTop.setAttribute('aria-label', 'Volver arriba')
  toTop.title = 'Volver arriba'
  toTop.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>'
  toTop.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: motion.matches ? 'smooth' : 'auto' })
    main.focus({ preventScroll: true })
  })
  document.body.append(toTop)
  let ticking = false
  function onScroll() {
    ticking = false
    header.classList.toggle('scrolled', scrollY > 8)
    toTop.classList.toggle('show', scrollY > 640)
  }
  addEventListener('scroll', () => {
    if (!ticking) requestAnimationFrame(onScroll)
    ticking = true
  }, { passive: true })
  onScroll()
})()
