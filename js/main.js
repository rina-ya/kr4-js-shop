import { initCatalog, initFeatured } from './catalog.js';
import { addToCart, MAX_QUANTITY, subscribeToCart } from './cart-store.js';
import { initCart } from './cart.js';
import { getProduct } from './data.js';
import { initModal } from './modal.js';
import { initProduct } from './product.js';
import { initOrder } from './validation.js';

const cartLink = document.querySelector('[data-cart-link]');
if (cartLink) {
  const counter = cartLink.querySelector('[data-cart-count]');
  subscribeToCart(({ count }) => {
    counter.textContent = count;
    cartLink.setAttribute('aria-label', 'Корзина, товаров ' + count);
    cartLink.classList.toggle('shop-cart-link--filled', count > 0);
  });
}

const notice = document.querySelector('[data-shop-notice]');
let noticeTimeout;
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add-product]');
  if (!button || button.disabled || !notice) return;
  const id = button.dataset.addProduct;
  const result = addToCart(id);
  const messages = {
    added: 'В корзине — ' + getProduct(id)?.title,
    unavailable: 'Этого товара сейчас нет в наличии.',
    limit: 'В корзине может быть до ' + MAX_QUANTITY + ' штук одной позиции.',
  };
  notice.textContent = messages[result];
  notice.classList.add('shop-notice--visible');
  clearTimeout(noticeTimeout);
  noticeTimeout = setTimeout(() => {
    notice.classList.remove('shop-notice--visible');
    notice.textContent = '';
  }, 4200);
});

initCatalog();
initFeatured();
initProduct();
initCart();
initOrder();
initModal();
