const API_BASE =
  window.location.protocol === 'file:' || window.location.port !== '3000'
    ? 'http://localhost:3000'
    : '';

const TOKEN_KEY = 'portatilpro_token';
const USER_KEY = 'portatilpro_user';

window.PortatilProAuth = {
  getApiBase() {
    return API_BASE;
  },
  getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  },
  getUser() {
    return localStorage.getItem(USER_KEY) || '';
  },
  setSession(token, username) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, username);
  },
  clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const loginFormLink = document.getElementById('loginFormLink');
  const loginFormModal = document.getElementById('loginForm');
  const loginFormContent = document.getElementById('loginFormContent');
  const closeLoginFormButton = document.getElementById('closeLoginForm');

  if (!loginFormLink || !loginFormModal || !loginFormContent || !closeLoginFormButton) {
    return;
  }

  let isRegisterMode = false;

  const titleEl = loginFormContent.querySelector('h2');
  const submitBtn = loginFormContent.querySelector('button[type="submit"]');

  const statusMsg = document.createElement('p');
  statusMsg.id = 'authStatusMessage';
  statusMsg.style.margin = '8px 0';
  statusMsg.style.fontSize = '0.9rem';
  statusMsg.style.fontWeight = '600';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.id = 'toggleAuthMode';
  toggleBtn.style.marginTop = '8px';

  loginFormContent.insertBefore(statusMsg, closeLoginFormButton);
  loginFormContent.insertBefore(toggleBtn, closeLoginFormButton);

  function syncModeUI() {
    statusMsg.textContent = '';
    if (isRegisterMode) {
      if (titleEl) titleEl.textContent = 'Registrarse';
      if (submitBtn) submitBtn.textContent = 'Crear cuenta';
      toggleBtn.textContent = '¿Ya tenés cuenta? Ingresar';
    } else {
      if (titleEl) titleEl.textContent = 'Ingresar';
      if (submitBtn) submitBtn.textContent = 'Ingresar';
      toggleBtn.textContent = '¿No tenés cuenta? Registrarse';
    }
  }

  function updateNavLink() {
    const user = window.PortatilProAuth.getUser();
    const token = window.PortatilProAuth.getToken();
    if (token && user) {
      loginFormLink.textContent = `${user} (Salir)`;
    } else {
      loginFormLink.textContent = 'Ingresar';
    }
  }

  toggleBtn.addEventListener('click', () => {
    isRegisterMode = !isRegisterMode;
    syncModeUI();
  });

  loginFormLink.addEventListener('click', (event) => {
    event.preventDefault();
    if (window.PortatilProAuth.getToken()) {
      if (confirm('¿Querés cerrar tu sesión actual?')) {
        window.PortatilProAuth.clearSession();
        updateNavLink();
      }
      return;
    }
    isRegisterMode = false;
    syncModeUI();
    loginFormModal.style.display = 'block';
  });

  closeLoginFormButton.addEventListener('click', () => {
    loginFormModal.style.display = 'none';
  });

  window.addEventListener('click', (event) => {
    if (event.target === loginFormModal) {
      loginFormModal.style.display = 'none';
    }
  });

  loginFormContent.addEventListener('submit', async (event) => {
    event.preventDefault();
    const usernameInput = loginFormContent.querySelector('#username');
    const passwordInput = loginFormContent.querySelector('#password');
    const username = usernameInput ? usernameInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';

    const endpoint = isRegisterMode ? '/register' : '/login';
    statusMsg.style.color = '#111827';
    statusMsg.textContent = 'Procesando...';

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        statusMsg.style.color = '#991b1b';
        statusMsg.textContent = data.error || 'No se pudo completar la operación.';
        return;
      }

      window.PortatilProAuth.setSession(data.token, data.username || username);
      updateNavLink();
      loginFormContent.reset();
      loginFormModal.style.display = 'none';
      alert(isRegisterMode ? 'Cuenta creada e inicio de sesión exitoso.' : `¡Bienvenido, ${data.username || username}!`);
    } catch (error) {
      console.error('Error de autenticación:', error);
      statusMsg.style.color = '#991b1b';
      statusMsg.textContent = 'No se pudo conectar con el servidor (http://localhost:3000).';
    }
  });

  syncModeUI();
  updateNavLink();
});
