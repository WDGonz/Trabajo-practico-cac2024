const PRODUCT_PRICES = {
  'Notebook Gamer ASUS TUF Gaming F15': 1250000,
  'Notebook Msi Modern': 980000,
  'Notebook Gamer Bangho': 1150000,
  'Notebook Asus X515EA': 720000,
  'Notebook Samsung Galaxy Np750 Book3': 1350000,
  'Notebook Gigabyte G5': 1490000,
  'Notebook Hp 255 G9': 690000,
  'Notebook Lenovo Lenovo V15': 850000,
  'Apple Macbook Pro A1990': 1680000
};

function formatARS(value) {
  return `$${Number(value || 0).toLocaleString('es-AR')}`;
}

document.addEventListener('DOMContentLoaded', () => {
  const modalCompra = document.getElementById('formulario-compra');
  const pedidoForm = document.getElementById('pedidoForm');
  const cerrarBtn = document.getElementById('cerrar-formulario-compra');
  const productoSelect = document.getElementById('producto');
  const cantidadInput = document.getElementById('cantidad');
  const otroProductoSelect = document.getElementById('otro-producto');
  const otraCantidadInput = document.getElementById('otra-cantidad');
  const totalEstimadoEl = document.getElementById('total-estimado');

  if (!modalCompra || !pedidoForm) {
    return;
  }

  function actualizarTotal() {
    const prod1 = productoSelect.value;
    const cant1 = Math.max(1, Number.parseInt(cantidadInput.value, 10) || 1);
    const prod2 = otroProductoSelect.value;
    const cant2 = prod2 !== 'Ninguno' ? Math.max(0, Number.parseInt(otraCantidadInput.value, 10) || 0) : 0;

    const total = (PRODUCT_PRICES[prod1] || 0) * cant1 + (PRODUCT_PRICES[prod2] || 0) * cant2;
    totalEstimadoEl.textContent = `Total estimado: ${formatARS(total)}`;
  }

  document.querySelectorAll('.btn-comprar').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      const producto = btn.getAttribute('data-producto');
      if (producto && PRODUCT_PRICES[producto]) {
        productoSelect.value = producto;
      }
      cantidadInput.value = '1';
      otroProductoSelect.value = 'Ninguno';
      otraCantidadInput.value = '0';
      actualizarTotal();
      modalCompra.style.display = 'flex';
    });
  });

  if (cerrarBtn) {
    cerrarBtn.addEventListener('click', () => {
      modalCompra.style.display = 'none';
    });
  }

  [productoSelect, cantidadInput, otroProductoSelect, otraCantidadInput].forEach((el) => {
    el.addEventListener('change', actualizarTotal);
    el.addEventListener('input', actualizarTotal);
  });

  otroProductoSelect.addEventListener('change', () => {
    if (otroProductoSelect.value === 'Ninguno') {
      otraCantidadInput.value = '0';
    } else if (Number.parseInt(otraCantidadInput.value, 10) < 1) {
      otraCantidadInput.value = '1';
    }
    actualizarTotal();
  });

  pedidoForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const auth = window.PortatilProAuth;
    const token = auth ? auth.getToken() : '';
    const apiBase = auth ? auth.getApiBase() : 'http://localhost:3000';

    if (!token) {
      alert('Para finalizar una compra primero debés ingresar o crear una cuenta.');
      modalCompra.style.display = 'none';
      const loginModal = document.getElementById('loginForm');
      if (loginModal) loginModal.style.display = 'block';
      return;
    }

    const formData = new FormData(pedidoForm);
    const data = Object.fromEntries(formData.entries());
    let result;

    try {
      const response = await fetch(`${apiBase}/enviar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });

      result = await response.json().catch(() => ({}));

      if (response.status === 401) {
        if (auth) auth.clearSession();
        alert(result.error || 'Tu sesión expiró. Por favor ingresá nuevamente.');
        modalCompra.style.display = 'none';
        const loginModal = document.getElementById('loginForm');
        if (loginModal) loginModal.style.display = 'block';
        return;
      }

      if (!response.ok) {
        alert(result.error || 'Error al enviar el pedido.');
        return;
      }
    } catch (error) {
      console.error('Error:', error);
      alert('No se pudo conectar con el servidor para registrar la compra.');
      return;
    }

    const confirmationModalElement = document.getElementById('confirmationModal');
    const confirmationModalTitle = document.getElementById('confirmationModalLabel');
    const confirmationModalMessage = document.getElementById('confirmationModalMessage');

    if (!confirmationModalElement || !confirmationModalTitle || !confirmationModalMessage || !window.bootstrap || !window.bootstrap.Modal) {
      throw new Error('No se pudo mostrar la confirmación del pedido.');
    }

    confirmationModalTitle.textContent = 'Pedido enviado';
    confirmationModalMessage.textContent = `${result.message} Pedido #${result.orderId}. Total: ${formatARS(result.total)}.`;
    pedidoForm.reset();
    modalCompra.style.display = 'none';
    window.bootstrap.Modal.getOrCreateInstance(confirmationModalElement).show();
  });
});
