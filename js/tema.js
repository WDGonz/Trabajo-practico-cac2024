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
    update(root.dataset.theme === 'dark')
    button.addEventListener('click', () => {
      const dark = root.dataset.theme !== 'dark'
      update(dark)
      try {
        localStorage.setItem(key, dark ? 'oscuro' : 'claro')
      } catch { /* El tema sigue activo durante la visita. */ }
    })
  })
})()
