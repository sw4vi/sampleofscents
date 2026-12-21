// Catalogue prices supplied by the store owner. Checkout requires a separate integration.
const intro = document.getElementById('intro');
if (document.documentElement.classList.contains('intro-pending')) {
  const logo = document.getElementById('introLogo');
  const skip = document.getElementById('introSkip');
  let finished = false;
  let endTimer;
  let loadTimer;
  const finishIntro = () => {
    if (finished) return;
    finished = true;
    clearTimeout(endTimer);
    clearTimeout(loadTimer);
    document.documentElement.classList.remove('intro-pending');
    intro.classList.add('is-leaving');
    intro.addEventListener('transitionend', () => { intro.hidden = true; }, { once: true });
    setTimeout(() => { intro.hidden = true; }, 850);
  };
  intro.hidden = false;
  skip.addEventListener('click', finishIntro);
  logo.addEventListener('load', () => { if (!finished) { clearTimeout(loadTimer); endTimer = setTimeout(finishIntro, 2500); } }, { once: true });
  logo.addEventListener('error', finishIntro, { once: true });
  loadTimer = setTimeout(finishIntro, 10000);
  logo.src = 'Graphics/LogoWhiteAnimated.webp';
}
const products = [
  { id: 'gissah-imperial-valley', brand: 'Gissah', name: 'Imperial Valley', image: 'Gissah-Imperial-Valley.webp', family: 'fresh', notes: 'Fragrance sample', description: 'Discover Imperial Valley in a sample size that suits you.', prices: { 2: 3.50, 5: 7, 10: 12, 15: 17 }, label: 'New in' },
  { id: 'bleu-chanel', brand: 'Chanel', name: 'Bleu de Chanel EDP', image: 'Bleu-de-Chanel-Eau-de-Parfum.webp', family: 'fresh', notes: 'Fragrance sample', description: 'Explore Bleu de Chanel Eau de Parfum in your chosen sample size.', prices: { 2: 6, 5: 10, 10: 16, 15: 22 }, label: 'Bestseller' },
  { id: 'ysl-y', brand: 'Yves Saint Laurent', name: 'Y EDP', image: 'YSL-Y-Eau-de-Parfum.webp', family: 'fresh', notes: 'Fragrance sample', description: 'Try Y Eau de Parfum before choosing a larger bottle.', prices: { 2: 2.50, 5: 5, 10: 9, 15: 13 } },
  { id: 'horizon', brand: 'Davidoff', name: 'Horizon', image: 'Davidoff-Horizon.webp', family: 'fresh', notes: 'Fragrance sample', description: 'Try Davidoff Horizon in a travel-friendly sample size.', prices: { 2: 3, 5: 6, 10: 9, 15: 14 } },
  { id: 'hawas-black', brand: 'Rasasi', name: 'Hawas Black', image: 'Rasasi-Hawas-Black.webp', family: 'bold', notes: 'Fragrance sample', description: 'Explore Hawas Black in your chosen sample size.', prices: { 2: 2.50, 5: 5, 10: 9, 15: 13 } },
  { id: 'bad-boy', brand: 'Carolina Herrera', name: 'Bad Boy Elixir', image: 'Carolina-Herrera-Bad-Boy.webp', family: 'warm', notes: 'Fragrance sample', description: 'Try Bad Boy Elixir in a small format.', prices: { 2: 3, 5: 6, 10: 11, 15: 16 } },
  { id: 'osmia-ambers', brand: 'Osma', name: 'Amber S', image: 'OSMIA-Ambers.webp', family: 'warm', notes: 'Fragrance sample', description: 'Explore Amber S in your chosen sample size.', prices: { 2: 3, 5: 6, 10: 11, 15: 16 } },
  { id: 'hawas-for-her-rouge', brand: 'Rasasi', name: 'Hawas For Her Rouge', image: 'Rasasi-Hawas-For-Her-Rouge.webp', family: 'warm', notes: 'Fragrance sample', description: 'Try Hawas For Her Rouge in the sample size that suits you.', prices: { 2: 2, 5: 5, 10: 9.50, 15: 15 }, label: 'New in' },
  { id: 'al-majed-oud-mistral', brand: 'Al Majed Oud', name: 'Mistral', image: 'Al-Majed-Oud-Mistral.webp', family: 'fresh', notes: 'Fragrance sample', description: 'Explore Mistral Eau de Toilette in a sample atomiser.', prices: { 2: 3.50, 5: 6.50, 10: 12, 15: 19 }, label: 'New in' },
  { id: 'hawas-ice', brand: 'Rasasi', name: 'Hawas Ice', image: 'Rasasi-Hawas-Ice.webp', family: 'fresh', notes: 'Coming soon', description: 'Hawas Ice is coming soon.', prices: null, label: 'Coming soon' }
];
const $ = selector => document.querySelector(selector);
const money = value => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value);
const image = product => `ProductImages/${product.image}`;
const sampleImage = size => `ProductImages/IndividualBottles/${size}ml.png`;
const sampleImages = new Map([2, 5, 10, 15].map(size => {
  const img = new Image();
  img.src = sampleImage(size);
  return [size, img];
}));
let sampleRequest = 0;
function showSampleImage(size) {
  const request = ++sampleRequest;
  const source = sampleImages.get(Number(size));
  const target = $('#dialogBottle');
  if (!source || !target) return;
  const reveal = () => {
    if (request !== sampleRequest || !$('#productDialog').open) return;
    target.src = source.src;
    target.alt = `${size}ml Sample of Scents atomiser`;
  };
  if (source.complete && source.naturalWidth) reveal();
  else source.decode().then(reveal).catch(() => { /* Keep the retail bottle if a sample asset fails. */ });
}
const grid = $('#productGrid');
const cartKey = 'sample-of-scents-cart';
let cart;
try { cart = JSON.parse(localStorage.getItem(cartKey)) || []; if (!Array.isArray(cart)) cart = []; } catch { cart = []; }
cart = cart.filter(item => products.some(p => p.id === item.id && p.prices?.[item.size]) && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99);
let filter = 'all';
let motionObserver;

function renderProducts() {
  const query = $('#searchInput').value.trim().toLowerCase();
  const visible = products.filter(p => (filter === 'all' || p.family === filter) && `${p.brand} ${p.name} ${p.notes}`.toLowerCase().includes(query));
  grid.innerHTML = visible.map((p,i) => `<article class="product-card" style="--stagger:${i % 4 * 115}ms"><button class="product-image ${p.prices ? 'has-preview' : ''}" data-open="${p.id}" aria-label="View ${p.brand} ${p.name}"><img class="bottle-image" src="${image(p)}" alt="${p.brand} ${p.name} fragrance bottle" loading="lazy">${p.prices ? '<img class="size-preview" src="Graphics/FragranceSizes.webp" alt="Sample sizes: 2ml, 5ml, 10ml, 15ml" loading="lazy">' : ''}${p.label ? `<span class="tag">${p.label}</span>` : ''}</button><div class="product-info"><div><p class="product-brand">${p.brand}</p><h3 class="product-name">${p.name}</h3></div><span class="product-price">${p.prices ? `From ${money(p.prices[2])}` : 'Coming soon'}</span></div><button class="quick-add" data-open="${p.id}">${p.prices ? 'Choose a size' : 'View fragrance'}</button></article>`).join('');
  $('#emptyState').hidden = visible.length !== 0;
  if (motionObserver) observeReveal(grid.querySelectorAll('.product-card'), 'product');
}
function observeReveal(elements, motion) {
  elements.forEach((element, index) => {
    element.classList.add('reveal');
    element.dataset.motion = motion;
    if (motion !== 'product') element.style.setProperty('--stagger', `${Math.min(index, 5) * 75}ms`);
    motionObserver.observe(element);
  });
}
function setupMotion() {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('motion-ready');
  motionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      motionObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
  observeReveal(document.querySelectorAll('.hero-copy > .eyebrow, .hero-copy > h1, .hero-copy > p, .hero-copy > .dark-link, .hero-caption'), 'rise');
  observeReveal(document.querySelectorAll('.hero-visual, .editorial-image'), 'image');
  observeReveal(document.querySelectorAll('.section-heading, .shop-tools, .editorial-copy > *, .discovery-copy > *, .footer > div'), 'rise');
  observeReveal(document.querySelectorAll('.discovery-statement'), 'image');
  observeReveal(grid.querySelectorAll('.product-card'), 'product');
}
function saveCart() { localStorage.setItem(cartKey, JSON.stringify(cart)); renderCart(); }
let previousBagCount = null;
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  $('#bagCount').textContent = count; $('#drawerCount').textContent = `(${count})`;
  if (previousBagCount !== null && count !== previousBagCount && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const badge = $('#bagCount');
    badge.classList.remove('bump');
    void badge.offsetWidth;
    badge.classList.add('bump');
    setTimeout(() => badge.classList.remove('bump'), 320);
  }
  previousBagCount = count;
  $('#subtotal').textContent = money(cart.reduce((sum, item) => { const p = products.find(p => p.id === item.id); return sum + (p?.prices?.[item.size] || 0) * item.quantity; }, 0));
  $('#drawerItems').innerHTML = cart.length ? cart.map((item, index) => { const p = products.find(p => p.id === item.id); return p?.prices?.[item.size] ? `<div class="bag-item" style="--row:${index}"><img src="${image(p)}" alt=""><div class="bag-item-info"><strong>${p.brand} ${p.name}</strong><p>${item.size}ml · ${money(p.prices[item.size])} each</p><div class="bag-item-actions"><div class="quantity-control" role="group" aria-label="Quantity for ${p.brand} ${p.name}, ${item.size}ml"><button type="button" data-quantity="-1" data-index="${index}" aria-label="Decrease quantity" ${item.quantity === 1 ? 'disabled' : ''}>−</button><output aria-live="polite">${item.quantity}</output><button type="button" data-quantity="1" data-index="${index}" aria-label="Increase quantity" ${item.quantity === 99 ? 'disabled' : ''}>+</button></div><button class="remove-item" type="button" data-remove="${index}" aria-label="Remove ${p.name}, ${item.size}ml from bag">Remove</button></div></div><span class="bag-line-price">${money(p.prices[item.size] * item.quantity)}</span></div>` : ''; }).join('') : '<p class="drawer-empty">Your bag is empty.<br><a href="#shop" id="browseFromBag">Browse fragrances</a></p>';
  $('#trashZone').hidden = cart.length === 0;
}
let removingItem = false;
async function removeFromBag(index, row) {
  if (removingItem || !cart[index]) return;
  removingItem = true;
  const bin = $('#trashZone');
  const animate = row && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = animate ? row.getBoundingClientRect() : null;
  const target = animate ? bin.getBoundingClientRect() : null;
  const ghost = animate ? row.cloneNode(true) : null;
  if (ghost) {
    ghost.className = 'cart-paper';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.querySelectorAll('button, output').forEach(control => control.remove());
    ghost.style.cssText = `position:fixed;left:${start.left}px;top:${start.top}px;width:${start.width}px;height:${start.height}px;z-index:100;pointer-events:none`;
  }
  // The real row and totals disappear immediately; the flying paper is separate.
  cart.splice(index, 1);
  saveCart();
  if (ghost) {
    bin.hidden = false;
    document.body.append(ghost);
    bin.classList.add('receiving');
    const dx = target.left + target.width / 2 - (start.left + start.width / 2);
    const dy = target.top + target.height / 2 - (start.top + start.height / 2);
    try {
      await ghost.animate([
        { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1, borderRadius: '8px' },
        { transform: 'translate(0,-10px) rotate(-5deg) scale(.82,.87)', opacity: 1, borderRadius: '22%', offset: .18 },
        { transform: `translate(${dx * .38}px,${dy * .12 - 58}px) rotate(-20deg) scale(.54,.63)`, opacity: 1, borderRadius: '34%', offset: .43 },
        { transform: `translate(${dx * .82}px,${dy * .53 - 70}px) rotate(36deg) scale(.27,.33)`, opacity: 1, borderRadius: '43%', offset: .7 },
        { transform: `translate(${dx}px,${dy}px) rotate(105deg) scale(.06)`, opacity: 0, borderRadius: '50%' }
      ], { duration: 1050, easing: 'cubic-bezier(.25,.65,.2,1)', fill: 'forwards' }).finished;
    } catch { /* The drawer may close while the item is in flight. */ }
    ghost.remove();
    bin.classList.remove('receiving');
    bin.classList.add('caught');
    setTimeout(() => {
      bin.classList.remove('caught');
      if (!cart.length) bin.hidden = true;
    }, 500);
  }
  removingItem = false;
}

function openDrawer() { $('#overlay').hidden = false; $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#closeDrawer').focus(); document.body.style.overflow = 'hidden'; }
function closeDrawer() { $('#overlay').hidden = true; $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; $('#bagToggle').focus(); }
function openProduct(id) {
  const p = products.find(p => p.id === id); if (!p) return;
  $('#dialogContent').innerHTML = `<div class="dialog-grid"><img id="dialogBottle" src="${image(p)}" alt="${p.brand} ${p.name} fragrance bottle"><div class="dialog-details"><span class="eyebrow">${p.brand.toUpperCase()}</span><h2>${p.name}</h2><p>${p.description}</p><p class="notes">${p.notes}</p><span class="size-label">${p.prices ? 'CHOOSE YOUR SIZE' : 'ALL SIZES'}</span><div class="sizes" role="group" aria-label="Sample size"><span class="size-indicator" aria-hidden="true"></span>${[2,5,10,15].map((size,i) => `<button class="size-option ${i===0?'active':''}" data-size="${size}" aria-pressed="${i===0}" ${p.prices ? '' : 'disabled'}>${size}<span>ml</span></button>`).join('')}</div><span class="dialog-price" id="dialogPrice">${p.prices ? money(p.prices[2]) : 'Coming soon'}</span>${p.prices ? '<button class="dark-link" id="addToBag">Add to bag <span aria-hidden="true">↗</span></button>' : ''}<small>${p.prices ? 'Your fragrance is supplied in the sample atomiser shown.' : 'Samples will be supplied in separate atomisers; the retail bottle pictured is for identification.'}</small></div></div>`;
  $('#productDialog').style.setProperty('--size-index', '0');
  document.body.classList.add('product-open');
  $('#productDialog').showModal(); $('#productDialog').dataset.product = id;
  if (p.prices) showSampleImage(2);
}
$('#productGrid').addEventListener('click', e => { const button = e.target.closest('[data-open]'); if (button) openProduct(button.dataset.open); });
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; document.querySelectorAll('.filter').forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', b === button); }); renderProducts(); }));
$('#searchInput').addEventListener('input', renderProducts);
$('#searchToggle').addEventListener('click', () => { $('#shop').scrollIntoView({ behavior: 'smooth' }); $('#searchInput').focus({ preventScroll: true }); });
function updateSizeIndicator() {
  const active = $('#productDialog').querySelector('.size-option.active');
  if (!active) return;
  $('#productDialog').style.setProperty('--size-index', [...active.parentElement.querySelectorAll('.size-option')].indexOf(active));
}
$('#productDialog').addEventListener('close', () => document.body.classList.remove('product-open'));
$('#productDialog').addEventListener('click', e => {
  if (e.target === $('#productDialog')) $('#productDialog').close();
  const button = e.target.closest('[data-size]'); if (button && !button.disabled) { document.querySelectorAll('.size-option').forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', b === button); }); $('#dialogPrice').textContent = money(products.find(p => p.id === $('#productDialog').dataset.product).prices[button.dataset.size]); updateSizeIndicator(); showSampleImage(button.dataset.size); }
  if (e.target.closest('#addToBag')) { const addButton = $('#addToBag'); if (addButton.disabled) return; const id = $('#productDialog').dataset.product; const size = Number($('.size-option.active').dataset.size); const p = products.find(p => p.id === id); if (!p?.prices?.[size]) return; const existing = cart.find(item => item.id === id && item.size === size); if (existing) existing.quantity = Math.min(existing.quantity + 1, 99); else cart.push({ id, size, quantity: 1 }); saveCart(); addButton.disabled = true; addButton.innerHTML = 'Added to bag <span aria-hidden="true">✓</span>'; addButton.classList.add('added'); setTimeout(() => { $('#productDialog').close(); openDrawer(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 430); }
});
$('#closeDialog').addEventListener('click', () => $('#productDialog').close());
$('#bagToggle').addEventListener('click', openDrawer); $('#closeDrawer').addEventListener('click', closeDrawer); $('#overlay').addEventListener('click', closeDrawer);
$('#drawerItems').addEventListener('click', e => {
  const browse = e.target.closest('#browseFromBag');
  if (browse) { closeDrawer(); return; }
  const quantity = e.target.closest('[data-quantity]');
  if (quantity && !quantity.disabled) {
    const index = Number(quantity.dataset.index);
    const next = cart[index]?.quantity + Number(quantity.dataset.quantity);
    if (Number.isInteger(next) && next >= 1 && next <= 99) {
      cart[index].quantity = next;
      saveCart();
      $('#drawerItems').querySelector(`[data-index="${index}"][data-quantity="${quantity.dataset.quantity}"]`)?.focus();
    }
    return;
  }
  const remove = e.target.closest('[data-remove]');
  if (remove) removeFromBag(Number(remove.dataset.remove), remove.closest('.bag-item'));
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#drawer').classList.contains('open')) closeDrawer(); });
$('#year').textContent = new Date().getFullYear();
const topBar = $('.site-top');
let scrollQueued = false;
window.addEventListener('scroll', () => {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(() => { topBar.classList.toggle('scrolled', window.scrollY > 70); scrollQueued = false; });
}, { passive: true });
const heroVisual = $('.hero-visual');
if (heroVisual && matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  heroVisual.addEventListener('pointermove', e => {
    const rect = heroVisual.getBoundingClientRect();
    heroVisual.style.setProperty('--pointer-x', `${((e.clientX - rect.left) / rect.width - .5) * 18}px`);
    heroVisual.style.setProperty('--pointer-y', `${((e.clientY - rect.top) / rect.height - .5) * 18}px`);
  });
  heroVisual.addEventListener('pointerleave', () => { heroVisual.style.setProperty('--pointer-x', '0px'); heroVisual.style.setProperty('--pointer-y', '0px'); });
}
renderProducts(); renderCart(); setupMotion();
