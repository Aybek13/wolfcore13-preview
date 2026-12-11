const catalog = [
  { name: 'Pace Koşu Ayakkabısı', audience: 'Kadın', category: 'Ayakkabı', price: 2499, photo: 'pace.jpg' },
  { name: 'Stride Antrenman Ayakkabısı', audience: 'Erkek', category: 'Ayakkabı', price: 2799, photo: 'stride.jpg' },
  { name: 'Flex Antrenman Taytı', audience: 'Kadın', category: 'Giyim', price: 1199, photo: 'flex.jpg' },
  { name: 'Core Antrenman Tişörtü', audience: 'Erkek', category: 'Giyim', price: 899, photo: 'core.jpg' },
];
const priceLabel = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });
const products = document.querySelector('#products');
const dialog = document.querySelector('#cart');
const status = document.querySelector('#status');
let cart = {};
try {
  const savedCart = JSON.parse(localStorage.getItem('wolfcore13-cart'));
  if (savedCart && typeof savedCart === 'object') {
    for (const id of catalog.keys()) {
      if (Number.isSafeInteger(savedCart[id]) && savedCart[id] > 0) cart[id] = savedCart[id];
    }
  }
} catch {}
function renderProducts(filter) {
  products.replaceChildren();
  for (const [id, product] of catalog.entries()) {
    if (filter !== 'Tümü' && filter !== product.audience && filter !== product.category) continue;
    const article = document.createElement('article');
    article.className = 'product';
    article.innerHTML = '<img alt="" loading="lazy"><div class="details"><small></small><h3></h3><p></p><button type="button">Sepete ekle</button></div>';
    article.querySelector('img').src = 'assets/' + product.photo;
    article.querySelector('small').textContent = product.audience + ' · ' + product.category;
    article.querySelector('h3').textContent = product.name;
    article.querySelector('p').textContent = priceLabel.format(product.price);
    const add = article.querySelector('button');
    add.setAttribute('aria-label', product.name + ' sepete ekle');
    add.addEventListener('click', () => changeQuantity(id, 1));
    products.append(article);
  }
}
function renderCart() {
  const lines = document.querySelector('#lines');
  lines.replaceChildren();
  let count = 0;
  let total = 0;
  for (const [id, quantity] of Object.entries(cart)) {
    const product = catalog[id];
    const line = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = quantity + ' × ' + product.name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Çıkar';
    remove.setAttribute('aria-label', product.name + ' ürünü bir adet çıkar');
    remove.addEventListener('click', () => {
      changeQuantity(id, -1);
      const remaining = lines.querySelectorAll('button');
      (Array.from(remaining).find(button => button.getAttribute('aria-label') === remove.getAttribute('aria-label')) ||
        remaining[0] || dialog.querySelector('.close')).focus();
    });
    line.append(label, remove);
    lines.append(line);
    count += quantity;
    total += product.price * quantity;
  }
  document.querySelector('#count').textContent = count;
  document.querySelector('#total').textContent = count ? 'Toplam ' + priceLabel.format(total) : 'Sepetin boş.';
}
function changeQuantity(id, delta) {
  const quantity = (cart[id] || 0) + delta;
  if (quantity) cart[id] = quantity;
  else delete cart[id];
  try {
    localStorage.setItem('wolfcore13-cart', JSON.stringify(cart));
  } catch {}
  renderCart();
  status.textContent = catalog[id].name + (delta > 0 ? ' sepete eklendi.' : ' sepetten çıkarıldı.');
}
document.querySelectorAll('[data-filter]').forEach(control => {
  control.addEventListener('click', () => {
    const filter = control.dataset.filter;
    document.querySelectorAll('#filters button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });
    renderProducts(filter);
    status.textContent = products.childElementCount + ' ürün gösteriliyor.';
  });
});
document.querySelector('#basket').addEventListener('click', () => dialog.showModal());
renderProducts('Tümü');
renderCart();
