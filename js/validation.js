import { cartSnapshot, clearCart, subscribeToCart } from './cart-store.js';
import { renderTotals } from './cart.js';
import { element, rubles } from './components.js';
import { getProduct, products } from './data.js';

function validateField(field) {
  const value = field.value.trim();
  switch (field.name) {
    case 'name':
      if (value.length < 2) return 'Укажите имя длиной от двух символов.';
      if (value.length > 100) return 'Сократите имя до 100 символов.';
      break;
    case 'email':
      if (!value) return 'Укажите электронную почту.';
      if (value.length > 150 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value)) {
        return 'Введите адрес в формате name@example.com.';
      }
      break;
    case 'phone':
      if (!value) return 'Укажите номер телефона.';
      if (!/^\+?[\d(][\d ().-]*$/.test(value) || !/^\d{10,15}$/.test(value.replace(/\D/g, ''))) {
        return 'Введите от 10 до 15 цифр. Можно использовать +, пробелы, скобки и дефис.';
      }
      break;
    case 'comment':
      if (value.length > 1000) return 'Сократите комментарий до 1000 символов.';
      break;
    case 'consent':
      if (!field.checked) return 'Подтвердите, что ознакомились с условиями учебной формы.';
      break;
    default:
      break;
  }
  return '';
}

export function initOrder() {
  const form = document.querySelector('[data-order-form]');
  if (!form) return;

  const fields = [...form.querySelectorAll('[data-validate]')];
  const summary = document.querySelector('[data-order-summary]');
  const orderLines = summary.querySelector('[data-order-lines]');
  const orderTotals = summary.querySelector('[data-order-totals]');
  const empty = summary.querySelector('[data-order-empty]');
  const productField = form.querySelector('[data-single-product]');
  const productSelect = form.elements.product;
  const feedback = form.querySelector('[data-order-feedback]');
  const success = document.querySelector('[data-order-success]');
  let submitted = false;

  for (const product of products.filter(({ isAvailable }) => isAvailable)) {
    const option = element('option', '', product.title + ' · ' + rubles(product.price));
    option.value = product.id;
    productSelect.append(option);
  }
  const requestedProduct = new URLSearchParams(location.search).get('product');
  if (getProduct(requestedProduct)?.isAvailable) productSelect.value = requestedProduct;

  subscribeToCart((cart) => {
    const hasItems = cart.lines.length > 0;
    orderLines.replaceChildren(...cart.lines.map(({ product, quantity }) => (
      element('li', '', product.title + ' × ' + quantity)
    )));
    orderLines.hidden = !hasItems;
    orderTotals.hidden = !hasItems;
    empty.hidden = hasItems;
    productField.hidden = hasItems;
    productSelect.disabled = hasItems;
    renderTotals(orderTotals, cart);
  });

  function showError(field) {
    const message = validateField(field);
    form.querySelector('[data-error-for="' + field.name + '"]').textContent = message;
    if (message) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
    return Boolean(message);
  }

  form.addEventListener('input', (event) => {
    if (!fields.includes(event.target)) return;
    if (submitted) showError(event.target);
    success.hidden = true;
    if (submitted && !fields.some((field) => field.hasAttribute('aria-invalid'))) {
      feedback.textContent = '';
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitted = true;
    success.hidden = true;
    const invalid = fields.filter(showError);
    if (invalid.length) {
      feedback.textContent = 'Исправьте отмеченные поля.';
      invalid[0].focus();
      return;
    }

    const cart = cartSnapshot();
    const selected = getProduct(productSelect.value);
    const detail = cart.count > 0
      ? ' Позиций в заявке — ' + cart.count + ' шт. Сумма ' + rubles(cart.total) + '.'
      : selected ? ' Выбрано растение «' + selected.title + '».' : '';

    success.querySelector('[data-order-message]').textContent =
      form.elements.name.value.trim() + ', заявка подготовлена.' + detail;
    form.reset();
    if (cart.count) clearCart();
    feedback.textContent = '';
    submitted = false;
    success.hidden = false;
    success.focus();
  });

  // Preserve native, local-only form behavior if this module is absent.
  form.noValidate = true;
}
