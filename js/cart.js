import { productHref } from './data.js';
import { element, productGallery, rubles } from './components.js';
import {
  applyPromo, cartSnapshot, MAX_QUANTITY, removePromo, setQuantity, subscribeToCart,
} from './cart-store.js';

export function renderTotals(box, cart) {
  box.querySelector('[data-subtotal]').textContent = rubles(cart.subtotal);
  box.querySelector('[data-discount-row]').hidden = cart.discount === 0;
  box.querySelector('[data-discount]').textContent = '−' + rubles(cart.discount);
  box.querySelector('[data-total]').textContent = rubles(cart.total);
}

function quantityButton(action, product, label, title) {
  const button = element('button', 'shop-stepper__button', label);
  button.type = 'button';
  button.dataset.cartAction = action;
  button.dataset.productId = product.id;
  button.setAttribute('aria-label', title + ' — ' + product.title);
  return button;
}

function cartRow(line) {
  const { product, quantity, amount } = line;
  const row = element('li', 'shop-cart-row');
  const media = element('a', 'shop-cart-row__image');
  media.href = productHref(product);
  media.setAttribute('aria-label', product.title);
  media.append(productGallery(product, '88px', '44px', true, true));

  const body = element('div', 'shop-cart-row__body');
  const link = element('a', 'shop-cart-row__title', product.title);
  link.href = productHref(product);
  const remove = quantityButton('remove', product, 'Удалить', 'Удалить');
  remove.classList.add('shop-cart-row__remove');
  body.append(link, element('p', 'muted', rubles(product.price) + ' за шт.'), remove);

  const controls = element('div', 'shop-cart-row__controls');
  const quantityControl = element('div', 'shop-stepper');
  const minus = quantityButton('minus', product, '−', 'Уменьшить количество');
  const plus = quantityButton('plus', product, '+', 'Увеличить количество');
  minus.disabled = quantity <= 1;
  plus.disabled = quantity >= MAX_QUANTITY;
  const quantityValue = element('span', 'shop-stepper__number', String(quantity));
  quantityValue.setAttribute('aria-label', 'Количество ' + quantity);
  quantityControl.append(minus, quantityValue, plus);
  controls.append(quantityControl, element('strong', 'shop-cart-row__price', rubles(amount)));
  row.append(media, body, controls);
  return row;
}

export function initCart() {
  const page = document.querySelector('[data-cart]');
  if (!page) return;

  const list = page.querySelector('[data-cart-list]');
  const empty = page.querySelector('[data-cart-empty]');
  const layout = page.querySelector('[data-cart-layout]');
  const totals = page.querySelector('[data-cart-totals]');
  const feedback = page.querySelector('[data-cart-feedback]');
  const promoForm = page.querySelector('[data-promo-form]');
  const promoFeedback = page.querySelector('[data-promo-feedback]');
  const clearPromo = page.querySelector('[data-promo-remove]');

  subscribeToCart((cart) => {
    empty.hidden = cart.count > 0;
    layout.hidden = !empty.hidden;
    list.replaceChildren(...cart.lines.map(cartRow));
    renderTotals(totals, cart);
    clearPromo.hidden = !cart.promo;
    promoFeedback.textContent = cart.promo ? 'Применён ' + cart.promo + ' · скидка 10%' : '';
    promoFeedback.classList.remove('shop-message--error');
  });

  list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-cart-action]');
    if (!button || button.disabled) return;
    const line = cartSnapshot().lines.find(({ product }) => product.id === button.dataset.productId);
    if (!line) return;

    const { product, quantity } = line;
    const action = button.dataset.cartAction;
    const next = action === 'remove' ? 0 : quantity + (action === 'plus' ? 1 : -1);
    setQuantity(product.id, next);
    feedback.textContent = next === 0
      ? 'Удалено из корзины — ' + product.title
      : product.title + ' · ' + next + ' шт.';

    const options = [...list.querySelectorAll('button:not(:disabled)')];
    const currentRow = options.filter((option) => option.dataset.productId === product.id);
    const focusTarget = currentRow.find((option) => option.dataset.cartAction === action)
      ?? currentRow.find((option) => option.dataset.cartAction !== 'remove')
      ?? options[0]
      ?? empty.querySelector('a');
    focusTarget?.focus({ preventScroll: true });
  });

  promoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (applyPromo(promoForm.elements.code.value)) {
      promoForm.reset();
    } else {
      promoFeedback.textContent = 'Промокод не найден. Проверьте код.';
      promoFeedback.classList.add('shop-message--error');
      promoForm.elements.code.focus();
    }
  });

  clearPromo.addEventListener('click', () => {
    removePromo();
    promoFeedback.textContent = 'Промокод снят.';
    promoForm.elements.code.focus();
  });
}
