import { categories, getProduct, products } from './data.js';
import { element, productCard } from './components.js';

function normalize(value) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ru').replaceAll('ё', 'е');
}

const sorts = {
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  'title-asc': (a, b) => a.title.localeCompare(b.title, 'ru'),
};

export function initCatalog() {
  const page = document.querySelector('[data-catalog]');
  if (!page) return;

  const controls = page.querySelector('[data-catalog-controls]');
  const search = controls.elements.search;
  const category = controls.elements.category;
  const sort = controls.elements.sort;
  const grid = page.querySelector('[data-catalog-grid]');
  const count = page.querySelector('[data-catalog-count]');
  const empty = page.querySelector('[data-catalog-empty]');

  for (const [key, name] of Object.entries(categories)) {
    const option = element('option', '', name);
    option.value = key;
    category.append(option);
  }
  const initialCategory = location.hash.slice(1);
  if (Object.hasOwn(categories, initialCategory)) category.value = initialCategory;

  function render() {
    const query = normalize(search.value);
    const matches = products.filter((product) => (
      normalize(product.title).includes(query)
      && (!category.value || product.category === category.value)
    ));
    const comparator = sorts[sort.value];
    const visibleProducts = comparator ? [...matches].sort(comparator) : matches;
    grid.replaceChildren();
    grid.append(...visibleProducts.map(productCard));
    count.textContent = 'Найдено ' + visibleProducts.length + ' из ' + products.length;
    empty.hidden = visibleProducts.length > 0;
    grid.hidden = !empty.hidden;
  }

  search.addEventListener('input', render);
  category.addEventListener('change', render);
  sort.addEventListener('change', render);
  controls.addEventListener('submit', (event) => event.preventDefault());
  page.querySelector('[data-catalog-reset]').addEventListener('click', () => {
    controls.reset();
    render();
    search.focus();
  });
  render();
}

export function initFeatured() {
  const grid = document.querySelector('[data-featured]');
  if (grid) {
    grid.append(...['monstera', 'ficus', 'zamioculcas'].map(
      (id) => productCard(getProduct(id)),
    ));
  }
}
