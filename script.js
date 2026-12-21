// Catalogue details and preview prices can be replaced when the store is connected.
const products = [
  { id: 'ysl-y', brand: 'Yves Saint Laurent', name: 'Y Eau de Parfum', image: 'YSL-Y-Eau-de-Parfum.webp', family: 'fresh', notes: 'Fresh • aromatic • woody', description: 'A crisp, contemporary scent with a smooth woody finish.', prices: { 2: 5.50, 5: 10.50, 10: 18.50 }, label: 'Bestseller' },
  { id: 'bleu-chanel', brand: 'Chanel', name: 'Bleu de Chanel', image: 'Bleu-de-Chanel-Eau-de-Parfum.webp', family: 'fresh', notes: 'Citrus • aromatic • woods', description: 'Clean citrus and aromatic woods in a quietly confident fragrance.', prices: { 2: 6.50, 5: 12.50, 10: 22.50 }, label: 'The classics' },
  { id: 'hawas-black', brand: 'Rasasi', name: 'Hawas Black', image: 'Rasasi-Hawas-Black.webp', family: 'bold', notes: 'Fruity • woody • amber', description: 'A darker take on a modern favourite, made to stand out.', prices: { 2: 4.50, 5: 8.50, 10: 15.50 }, label: 'New in' },
  { id: 'bad-boy', brand: 'Carolina Herrera', name: 'Bad Boy', image: 'Carolina-Herrera-Bad-Boy.webp', family: 'warm', notes: 'Spicy • warm • amber', description: 'Warm, vivid and a little unexpected.', prices: { 2: 5.00, 5: 9.50, 10: 17.00 } },
  { id: 'osmia-ambers', brand: 'OSMIA', name: "Amber’s", image: 'OSMIA-Ambers.webp', family: 'warm', notes: 'Amber • soft • floral', description: 'A soft amber mood with an easy, comforting warmth.', prices: { 2: 5.00, 5: 9.50, 10: 17.00 } },
  { id: 'horizon', brand: 'Davidoff', name: 'Horizon', image: 'Davidoff-Horizon.webp', family: 'fresh', notes: 'Ginger • woods • aromatic', description: 'Fresh ginger and woods with an outdoorsy feel.', prices: { 2: 4.00, 5: 7.50, 10: 13.50 } }
];
const $ = selector => document.querySelector(selector);
const money = value => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value);
const image = product => `ProductImages/${product.image}`;
const grid = $('#productGrid');
const cartKey = 'sample-of-scents-cart';
let cart;
try { cart = JSON.parse(localStorage.getItem(cartKey)) || []; if (!Array.isArray(cart)) cart = []; } catch { cart = []; }
let filter = 'all';

function renderProducts() {
  const query = $('#searchInput').value.trim().toLowerCase();
  const visible = products.filter(p => (filter === 'all' || p.family === filter) && `${p.brand} ${p.name} ${p.notes}`.toLowerCase().includes(query));
  grid.innerHTML = visible.map(p => `<article class="product-card"><button class="product-image" data-open="${p.id}" aria-label="View ${p.brand} ${p.name}"><img src="${image(p)}" alt="${p.brand} ${p.name} fragrance bottle" loading="lazy">${p.label ? `<span class="tag">${p.label}</span>` : ''}</button><div class="product-info"><div><p class="product-brand">${p.brand}</p><h3 class="product-name">${p.name}</h3><p class="product-sub">${p.notes}</p></div><span class="product-price">From ${money(p.prices[2])}</span></div><button class="quick-add" data-open="${p.id}">Choose size ↗</button></article>`).join('');
  $('#emptyState').hidden = visible.length !== 0;
}
function saveCart() { localStorage.setItem(cartKey, JSON.stringify(cart)); renderCart(); }
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  $('#bagCount').textContent = count; $('#drawerCount').textContent = `(${count})`;
  $('#subtotal').textContent = money(cart.reduce((sum, item) => { const p = products.find(p => p.id === item.id); return sum + (p ? p.prices[item.size] * item.quantity : 0); }, 0));
  $('#drawerItems').innerHTML = cart.length ? cart.map((item, index) => { const p = products.find(p => p.id === item.id); return p ? `<div class="bag-item"><img src="${image(p)}" alt=""><div><strong>${p.brand} ${p.name}</strong><p>${item.size}ml · Qty ${item.quantity}</p><button data-remove="${index}" aria-label="Remove ${p.name} from bag">Remove</button></div><span>${money(p.prices[item.size] * item.quantity)}</span></div>` : ''; }).join('') : '<p class="drawer-empty">Your bag is empty. Your next favourite is waiting in the collection.</p>';
}
function openDrawer() { $('#overlay').hidden = false; $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#closeDrawer').focus(); document.body.style.overflow = 'hidden'; }
function closeDrawer() { $('#overlay').hidden = true; $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; $('#bagToggle').focus(); }
function openProduct(id) {
  const p = products.find(p => p.id === id); if (!p) return;
  $('#dialogContent').innerHTML = `<div class="dialog-grid"><img src="${image(p)}" alt="${p.brand} ${p.name} fragrance bottle"><div class="dialog-details"><span class="eyebrow">${p.brand.toUpperCase()}</span><h2>${p.name}</h2><p>${p.description}</p><p class="notes">${p.notes}</p><span class="size-label">CHOOSE YOUR SIZE</span><div class="sizes" role="group" aria-label="Sample size">${[2,5,10].map((size,i) => `<button class="size-option ${i===0?'active':''}" data-size="${size}" aria-pressed="${i===0}">${size}ml</button>`).join('')}</div><span class="dialog-price" id="dialogPrice">${money(p.prices[2])}</span><button class="dark-link" id="addToBag">Add to bag <span aria-hidden="true">↗</span></button><small>Preview pricing. Samples are supplied in separate atomisers; the retail bottle pictured is for identification.</small></div></div>`;
  $('#productDialog').showModal(); $('#productDialog').dataset.product = id;
}
$('#productGrid').addEventListener('click', e => { const button = e.target.closest('[data-open]'); if (button) openProduct(button.dataset.open); });
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; document.querySelectorAll('.filter').forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', b === button); }); renderProducts(); }));
$('#searchInput').addEventListener('input', renderProducts);
$('#searchToggle').addEventListener('click', () => { $('#shop').scrollIntoView({ behavior: 'smooth' }); $('#searchInput').focus({ preventScroll: true }); });
$('#productDialog').addEventListener('click', e => {
  if (e.target === $('#productDialog')) $('#productDialog').close();
  const button = e.target.closest('[data-size]'); if (button) { document.querySelectorAll('.size-option').forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', b === button); }); $('#dialogPrice').textContent = money(products.find(p => p.id === $('#productDialog').dataset.product).prices[button.dataset.size]); }
  if (e.target.closest('#addToBag')) { const id = $('#productDialog').dataset.product; const size = Number($('.size-option.active').dataset.size); const existing = cart.find(item => item.id === id && item.size === size); if (existing) existing.quantity++; else cart.push({ id, size, quantity: 1 }); saveCart(); $('#productDialog').close(); openDrawer(); }
});
$('#closeDialog').addEventListener('click', () => $('#productDialog').close());
$('#bagToggle').addEventListener('click', openDrawer); $('#closeDrawer').addEventListener('click', closeDrawer); $('#overlay').addEventListener('click', closeDrawer);
$('#drawerItems').addEventListener('click', e => { const button = e.target.closest('[data-remove]'); if (button) { cart.splice(Number(button.dataset.remove), 1); saveCart(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#drawer').classList.contains('open')) closeDrawer(); });
$('#year').textContent = new Date().getFullYear();
renderProducts(); renderCart();
