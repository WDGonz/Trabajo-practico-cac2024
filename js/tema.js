// Aplicar la preferencia antes de pintar la página.
(() => {
  const root = document.documentElement
  const key = 'portatilpro_tema'
  try {
    if (localStorage.getItem(key) === 'oscuro') root.dataset.theme = 'dark'
  } catch { /* El almacenamiento puede estar deshabilitado. */ }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme')
    function update(dark) {
      root.dataset.theme = dark ? 'dark' : 'light'
      button.setAttribute('aria-pressed', String(dark))
      button.title = dark ? 'Activar modo claro' : 'Activar modo oscuro'
    }
    let dark = root.dataset.theme === 'dark'
    let active
    update(dark)
    button.addEventListener('click', () => {
      dark = !dark
      active?.skipTransition()
      const animate = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
      if (animate && document.startViewTransition) {
        const rect = button.getBoundingClientRect()
        const x = rect.left + rect.width / 2
        const y = rect.top + rect.height / 2
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
        root.style.setProperty('--theme-origin', x + 'px ' + y + 'px')
        root.style.setProperty('--theme-radius', Math.ceil(radius) + 'px')
        // Leer la última selección incluso si se pulsa dos veces seguidas.
        const transition = document.startViewTransition(() => update(dark))
        active = transition
        transition.finished.finally(() => {
          if (active === transition) active = null
        })
      } else {
        root.dataset.fade = String(animate)
        update(dark)
      }
      try {
        localStorage.setItem(key, dark ? 'oscuro' : 'claro')
      } catch { /* El tema sigue activo durante la visita. */ }
    })
  })
})()
