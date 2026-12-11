'use strict';

const products = [
  { id: 'apex', name: 'Apex Track Trainer', category: 'trainers', audience: ['women', 'men'], price: 11500, orbit: 'apex-orbit', colour: 'Graphite / Chalk', description: 'A graphite mesh concept with a white segmented sole and a flash of lemon at the heel.', views: [{file:'shoe', label:'Side profile', alt:'Graphite Apex trainer in side profile'}, {file:'macro', label:'Material detail', alt:'Close-up of graphite mesh, the lemon heel tab and the white sole'}] },
  { id: 'flux', name: 'Flux Road Trainer', category: 'trainers', audience: ['women', 'men'], price: 10500, orbit: 'flux', colour: 'Chalk / Cobalt', description: 'A chalk mesh trainer concept with a cobalt sole and a small citron heel tab.', views: [{ file: 'flux', label: 'Side profile', alt: 'Chalk and cobalt Flux Road Trainer concept' }] },
  { id: 'ridge', name: 'Ridge Trail Trainer', category: 'trainers', audience: ['women', 'men'], price: 12500, orbit: 'ridge', colour: 'Olive / Clay', description: 'An olive trainer concept with a clay-coloured lugged outsole.', views: [{ file: 'ridge', label: 'Side profile', alt: 'Olive and clay Ridge Trail Trainer concept' }] },
  { id: 'pace-top', name: 'Pace Long Sleeve', category: 'sportswear', audience: ['women'], price: 4200, colour: 'Cobalt', description: 'A cobalt long-sleeve training top concept.', views: [{ file: 'top', label: 'Front view', alt: 'Cobalt long-sleeve training top concept' }] },
  { id: 'turn-vest', name: 'Turn Running Vest', category: 'sportswear', audience: ['men'], price: 3200, colour: 'Slate', description: 'A slate running vest concept with an open armhole.', views: [{ file: 'vest', label: 'Front view', alt: 'Slate running vest concept' }] },
  { id: 'relay-short', name: 'Relay Short', category: 'sportswear', audience: ['women','men'], price: 3800, colour: 'Black', description: 'A black running short concept with a clean hem.', views: [{ file: 'short', label: 'Front view', alt: 'Black running short concept' }] },
];

const byId = new Map(products.map(product => [product.id, product]));
const sizeOptions = { trainers: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11', 'UK 12'], sportswear: ['XS', 'S', 'M', 'L', 'XL'] };
const priceFormat = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const money = pence => priceFormat.format(pence / 100);
const get = id => document.getElementById(id);
const art = name => './assets/' + name + '.webp';
const productDialog = get('product-dialog');
const bagDialog = get('bag-dialog');
const sizeSelect = get('size');
const storage = 'wolfcore13-track-bag-v1';
const maxQuantity = 20;
const categoryNames = {all: 'All', trainers: 'Trainers', sportswear: 'Sportswear'};
let activeCategory = 'all';
let activeProduct = null;
let returnFocus = null;
let bag = [];

try {
  const saved = JSON.parse(localStorage.getItem(storage));
  if (Array.isArray(saved)) {
    for (const item of saved) {
      const product = item && byId.get(item.id);
      if (!product || !sizeOptions[product.category].includes(item.size) || !Number.isInteger(item.quantity) || item.quantity < 1) continue;
      const existing = bag.find(line => line.id === item.id && line.size === item.size);
      if (existing) existing.quantity = Math.min(maxQuantity, existing.quantity + item.quantity);
      else bag.push({id: item.id, size: item.size, quantity: Math.min(maxQuantity, item.quantity)});
    }
  }
} catch {}

function renderProducts() {
  const audience = get('audience').value;
  const matches = products.filter(product =>
    (activeCategory === 'all' || product.category === activeCategory) &&
    (audience === 'all' || product.audience.includes(audience))
  );
  const count = matches.length;
  get('results-count').textContent = count === 1 ? '1 product' : count + ' products';
  get('products').innerHTML = matches.map(product => `
    <li class="product-row${product.id === 'apex' ? ' featured' : ''}">
      <div class="product-art"><img src="${art(product.views[0].file)}" width="720" height="480" loading="lazy" alt="${product.views[0].alt}"></div>
      <div class="product-meta"><h3>${product.name}</h3><p>${product.colour}</p><p class="price">${money(product.price)}</p></div>
      <button class="view" type="button" aria-haspopup="dialog" data-product="${product.id}" aria-label="View ${product.name}">${product.id === 'apex' ? 'View trainer' : 'View'}</button>
    </li>`).join('') || '<li>No products match these filters.</li>';
}

function showView(index) {
  const view = activeProduct.views[index];
  const image = get('product-image');
  image.src = art(view.file);
  image.alt = view.alt;
  for (const button of get('gallery-controls').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.view) === index));
  }
}

function clearSizeError() {
  sizeSelect.removeAttribute('aria-invalid');
  sizeSelect.removeAttribute('aria-describedby');
  sizeSelect.setCustomValidity('');
  get('size-error').hidden = true;
}

function showProduct(product, trigger) {
  activeProduct = product;
  returnFocus = trigger;
  get('product-category').textContent = categoryNames[product.category];
  get('product-title').textContent = product.name;
  get('product-price').textContent = money(product.price);
  get('product-description').textContent = product.description;
  get('gallery-controls').innerHTML = product.views.length > 1
    ? product.views.map((view, index) => `<button type="button" data-view="${index}" aria-pressed="false">${view.label}</button>`).join('')
    : '';
  get('gallery-controls').hidden = product.views.length <= 1;
  showView(0);
  get('size-label').textContent = product.category === 'trainers' ? 'UK shoe size' : 'Clothing size';
  sizeSelect.replaceChildren(new Option('Select a size', ''), ...sizeOptions[product.category].map(size => new Option(size, size)));
  clearSizeError();
  productDialog.showModal();
}

function renderBag() {
  get('bag-count').textContent = bag.reduce((sum, line) => sum + line.quantity, 0);
  get('bag-total').textContent = money(bag.reduce((sum, line) => sum + line.quantity * byId.get(line.id).price, 0));
  get('bag-empty').hidden = bag.length > 0;
  get('bag-lines').innerHTML = bag.map((line, index) => {
    const product = byId.get(line.id);
    return `<li class="bag-row">
      <span><strong>${product.name}</strong><small>${line.size} · ${money(product.price)} each</small></span>
      <strong class="price">${money(product.price * line.quantity)}</strong>
      <div class="quantity">
        <button type="button" data-line="${index}" data-step="-1" aria-label="Decrease ${product.name} ${line.size} quantity">−</button>
        <span aria-label="Quantity ${line.quantity}">${line.quantity}</span>
        <button type="button" data-line="${index}" data-step="1" aria-label="Increase ${product.name} ${line.size} quantity" ${line.quantity >= maxQuantity ? 'disabled' : ''}>+</button>
        <button class="remove" type="button" data-line="${index}" data-step="0" aria-label="Remove ${product.name} ${line.size}">Remove</button>
      </div>
    </li>`;
  }).join('');
}

function saveBag() {
  try { localStorage.setItem(storage, JSON.stringify(bag)); } catch {}
  renderBag();
}

document.addEventListener('click', event => {
  const filter = event.target.closest('[data-category]');
  if (filter && Object.hasOwn(categoryNames, filter.dataset.category)) {
    activeCategory = filter.dataset.category;
    for (const control of get('categories').querySelectorAll('button')) {
      control.setAttribute('aria-pressed', String(control.dataset.category === activeCategory));
    }
    if (filter.matches('a')) get('audience').value = 'all';
    renderProducts();
    if (filter.matches('a')) {
      event.preventDefault();
      try { history.replaceState(null, '', '#collection'); } catch {}
      get('collection').focus({ preventScroll: true });
      get('collection').scrollIntoView();
    }
  }
  const productButton = event.target.closest('button[data-product]');
  if (productButton) showProduct(byId.get(productButton.dataset.product), productButton);
});

get('audience').addEventListener('change', renderProducts);
get('gallery-controls').addEventListener('click', event => {
  const button = event.target.closest('button[data-view]');
  if (button) showView(Number(button.dataset.view));
});
sizeSelect.addEventListener('change', clearSizeError);
get('purchase-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!sizeOptions[activeProduct.category].includes(sizeSelect.value)) return;
  const existing = bag.find(line => line.id === activeProduct.id && line.size === sizeSelect.value);
  if (existing?.quantity >= maxQuantity) {
    const error = get('size-error');
    error.textContent = 'You can add up to ' + maxQuantity + ' of each size.';
    error.hidden = false;
    sizeSelect.setAttribute('aria-invalid', 'true');
    sizeSelect.setAttribute('aria-describedby', 'size-error');
    sizeSelect.focus();
    return;
  }
  if (existing) existing.quantity += 1;
  else bag.push({ id: activeProduct.id, size: sizeSelect.value, quantity: 1 });
  saveBag();
  productDialog.close();
  bagDialog.showModal();
  get('bag-notice').textContent = activeProduct.name + ' added to your bag.';
});
get('bag-toggle').addEventListener('click', event => {
  returnFocus = event.currentTarget;
  get('bag-notice').textContent = '';
  bagDialog.showModal();
});
get('bag-lines').addEventListener('click', event => {
  const button = event.target.closest('button[data-line]');
  if (!button) return;
  const index = Number(button.dataset.line);
  const step = Number(button.dataset.step);
  const line = bag[index];
  if (!line) return;
  const removed = step === 0 || line.quantity + step < 1;
  if (removed) bag.splice(index, 1);
  else line.quantity = Math.min(maxQuantity, line.quantity + step);
  saveBag();
  const newIndex = Math.min(index, bag.length - 1);
  const controls = [...get('bag-lines').querySelectorAll(`button[data-line="${newIndex}"]:not(:disabled)`)];
  (controls.find(control => control.dataset.step === button.dataset.step) || controls[0] || bagDialog.querySelector('.close')).focus();
});
bagDialog.addEventListener('close', () => {
  if (returnFocus?.isConnected) returnFocus.focus();
});

renderProducts();
renderBag();
const orbitModels = products.filter(product => product.orbit);
const orbitStage = get('orbit-stage');
const orbitImages = orbitModels.map((product, index) => {
  const image = new Image(840, 510);
  image.className = 'orbit-item';
  image.alt = '';
  image.draggable = false;
  image.fetchPriority = index === 0 ? 'high' : 'auto';
  image.src = art(product.orbit);
  get('orbit-items').append(image);
  return image;
});
let orbitIndex = 0;
let dragStart = null;

function selectOrbit(index) {
  orbitIndex = (index + orbitModels.length) % orbitModels.length;
  const selected = orbitModels[orbitIndex];
  get('orbit-name').textContent = selected.name;
  get('orbit-price').textContent = money(selected.price);
  get('orbit-view').dataset.product = selected.id;
  get('orbit-count').textContent = (orbitIndex + 1) + ' / ' + orbitModels.length;
  orbitImages.forEach((image, i) => {
    const offset = (i - orbitIndex + orbitModels.length) % orbitModels.length;
    image.dataset.position = ['active', 'next', 'previous'][offset];
  });
}

get('orbit-prev').addEventListener('click', () => selectOrbit(orbitIndex - 1));
get('orbit-next').addEventListener('click', () => selectOrbit(orbitIndex + 1));
orbitStage.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  selectOrbit(orbitIndex + (event.key === 'ArrowRight' ? 1 : -1));
});
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
orbitStage.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  dragStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  orbitStage.setPointerCapture(event.pointerId);
});
orbitStage.addEventListener('pointermove', event => {
  if (dragStart?.id !== event.pointerId || reducedMotion.matches) return;
  const dx = event.clientX - dragStart.x;
  const dy = event.clientY - dragStart.y;
  if (Math.abs(dx) <= Math.max(6, Math.abs(dy))) return;
  orbitStage.classList.add('is-dragging');
  orbitStage.style.setProperty('--drag-x', Math.max(-65, Math.min(65, dx * .35)) + 'px');
});

function finishOrbitGesture(event) {
  if (dragStart?.id !== event.pointerId) return;
  const dx = event.clientX - dragStart.x;
  const dy = event.clientY - dragStart.y;
  dragStart = null;
  orbitStage.classList.remove('is-dragging');
  orbitStage.style.removeProperty('--drag-x');
  if (event.type === 'pointerup' && Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy)) {
    selectOrbit(orbitIndex + (dx < 0 ? 1 : -1));
  }
}
orbitStage.addEventListener('pointerup', finishOrbitGesture);
orbitStage.addEventListener('pointercancel', finishOrbitGesture);
orbitStage.addEventListener('lostpointercapture', finishOrbitGesture);
selectOrbit(0);
