/* Manejo del menu hamburguesa y carrito (localStorage) */
document.addEventListener('DOMContentLoaded', function () {
  // menu hamburguesa
  const hamb = document.getElementById('hamburger');
  const nav = document.getElementById('mainNav');
  if (hamb && nav) {
    hamb.addEventListener('click', () => nav.classList.toggle('show'));
  }

  // Carrito: leer del storage o inicializar
  const CART_KEY = 'tetra_cart_v1';
  const cartCountEl = document.getElementById('cartCount');
  const cartItemsContainer = document.getElementById('cartItems');
  const cartSummary = document.getElementById('cartSummary');
  const cartTotalEl = document.getElementById('cartTotal');
  const emptyMsg = document.getElementById('emptyMsg');

  function readCart() {
    const raw = localStorage.getItem(CART_KEY);
    try { return raw ? JSON.parse(raw) : []; }
    catch { return []; }
  }

  function writeCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartUI();
  }

  function updateCartUI() {
    const cart = readCart();
    // actualizar contador
    const count = cart.reduce((s,i) => s + (i.qty||1), 0);
    if (cartCountEl) cartCountEl.textContent = count;
    // Si estamos en carrito.html, renderizar
    if (cartItemsContainer) {
      cartItemsContainer.innerHTML = '';
      if (cart.length === 0) {
        if (emptyMsg) emptyMsg.style.display = 'block';
        if (cartSummary) cartSummary.style.display = 'none';
        return;
      }
      if (emptyMsg) emptyMsg.style.display = 'none';
      cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'cart-row';
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'center';
        row.style.padding = '.6rem';
        row.style.background = '#fff';
        row.style.borderRadius = '8px';
        row.style.boxShadow = '0 3px 8px rgba(9,41,43,.04)';

        row.innerHTML = `
          <div style="display:flex;gap:.8rem;align-items:center">
            <img src="/mnt/data/c35cea4b-2084-4b1a-95bb-b09f5e85a818.png" alt="${item.name}" style="width:64px;height:48px;object-fit:cover;border-radius:6px">
            <div>
              <div style="font-weight:700">${item.name}</div>
              <div class="muted">Precio: $${item.price}</div>
            </div>
          </div>
          <div style="display:flex;gap:.6rem;align-items:center">
            <div>Qty: <strong>${item.qty||1}</strong></div>
            <button class="btn ghost remove-item" data-id="${item.id}">Eliminar</button>
          </div>
        `;
        cartItemsContainer.appendChild(row);
      });
      // resumen
      const total = cart.reduce((s,i) => s + (Number(i.price) * (i.qty||1)), 0);
      if (cartTotalEl) cartTotalEl.textContent = total.toFixed(2);
      if (cartSummary) cartSummary.style.display = 'flex';
    }
  }

  // click en botones agregar al carrito
  document.body.addEventListener('click', function (e) {
    const t = e.target;
    // agregar
    if (t.matches('.add-to-cart')) {
      const id = t.dataset.id || ('p_' + Math.random().toString(36).slice(2,9));
      const name = t.dataset.name || t.closest('.product')?.querySelector('h4,h3')?.textContent || 'Producto';
      const price = parseFloat(t.dataset.price || 0);
      const cart = readCart();
      const existing = cart.find(i => i.id === id);
      if (existing) existing.qty = (existing.qty||1) + 1;
      else cart.push({id,name,price,qty:1});
      writeCart(cart);
      alert(`Agregaste "${name}" al carrito`);
    }
    // eliminar
    if (t.matches('.remove-item')) {
      const id = t.dataset.id;
      let cart = readCart();
      cart = cart.filter(i => i.id !== id);
      writeCart(cart);
    }
    // checkout
    if (t.id === 'checkoutBtn') {
      alert('Gracias por tu compra (simulación). Se vaciará el carrito.');
      localStorage.removeItem(CART_KEY);
      updateCartUI();
    }
    if (t.id === 'clearCart') {
      if (confirm('¿Vaciar carrito?')) {
        localStorage.removeItem(CART_KEY);
        updateCartUI();
      }
    }
  });

  // perfil: guardar datos simples
  const profileForm = document.getElementById('profileForm');
  if (profileForm) {
    const nameInput = document.getElementById('name');
    const addressInput = document.getElementById('address');
    const favFish = document.getElementById('favFish');
    // cargar
    const saved = localStorage.getItem('tetra_profile');
    if (saved) {
      try {
        const p = JSON.parse(saved);
        nameInput.value = p.name||'';
        addressInput.value = p.address||'';
        favFish.value = p.favFish||'';
      } catch (e) {}
    }
    profileForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const p = {name: nameInput.value, address: addressInput.value, favFish: favFish.value};
      localStorage.setItem('tetra_profile', JSON.stringify(p));
      const msg = document.getElementById('profileMsg');
      if (msg) { msg.textContent = 'Perfil guardado.'; setTimeout(()=>msg.textContent='', 2400); }
    });
  }


  // inicializar UI
  updateCartUI();
});
