import { getProduct } from './data.js';

export const STORAGE_KEY = 'listva.kr4.cart.v1';
export const PROMO_CODE = 'LISTVA10';
export const MAX_QUANTITY = 99;
const DISCOUNT_RATE = 0.1;
const listeners = new Set();

function decodeCart(raw) {
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return { items: [], promo: '' };
  }
  if (!Array.isArray(saved?.items)) return { items: [], promo: '' };

  const quantities = new Map();
  for (const item of saved.items) {
    if (!getProduct(item?.id)?.isAvailable
        || !Number.isSafeInteger(item.quantity) || item.quantity < 1) continue;
    const previous = quantities.get(item.id) ?? 0;
    quantities.set(item.id, Math.min(previous + item.quantity, MAX_QUANTITY));
  }

  return {
    items: Array.from(quantities, ([id, quantity]) => ({ id, quantity })),
    promo: quantities.size && saved.promo === PROMO_CODE ? PROMO_CODE : '',
  };
}

function loadCart() {
  try {
    return decodeCart(localStorage.getItem(STORAGE_KEY));
  } catch {
    return { items: [], promo: '' };
  }
}

let state = loadCart();

export function cartSnapshot() {
  const lines = state.items.map(({ id, quantity }) => {
    const product = getProduct(id);
    return { product, quantity, amount: product.price * quantity };
  });
  const { count, subtotal } = lines.reduce(
    (total, line) => ({
      count: total.count + line.quantity,
      subtotal: total.subtotal + line.amount,
    }),
    { count: 0, subtotal: 0 },
  );
  const discount = state.promo ? Math.round(subtotal * DISCOUNT_RATE) : 0;
  return { lines, count, subtotal, discount, total: subtotal - discount, promo: state.promo };
}

function broadcast() {
  const cart = cartSnapshot();
  listeners.forEach((listener) => listener(cart));
}

function save(items, promo) {
  state = { items, promo: items.length ? promo : '' };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // When storage is unavailable, the open page still updates its basket.
  }
  broadcast();
}

export function subscribeToCart(listener) {
  listeners.add(listener);
  listener(cartSnapshot());
}

export function setQuantity(id, quantity) {
  if (!getProduct(id)?.isAvailable || !Number.isInteger(quantity)
      || quantity < 0 || quantity > MAX_QUANTITY) return;

  const items = state.items.filter((item) => item.id !== id);
  if (quantity > 0) {
    const index = state.items.findIndex((item) => item.id === id);
    items.splice(index < 0 ? items.length : index, 0, { id, quantity });
  }
  save(items, state.promo);
}

export function addToCart(id) {
  if (!getProduct(id)?.isAvailable) return 'unavailable';
  const quantity = state.items.find((item) => item.id === id)?.quantity ?? 0;
  if (quantity >= MAX_QUANTITY) return 'limit';

  setQuantity(id, quantity + 1);
  return 'added';
}

export function applyPromo(value) {
  if (!state.items.length || value.trim().toUpperCase() !== PROMO_CODE) return false;
  save(state.items, PROMO_CODE);
  return true;
}

export function removePromo() {
  save(state.items, '');
}

export function clearCart() {
  save([], '');
}

window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  state = decodeCart(event.newValue);
  broadcast();
});
