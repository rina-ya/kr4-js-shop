import { categories, getProduct } from './data.js';
import { addButton, element, imageSizes, productGallery, productPrice } from './components.js';

export function initProduct() {
  const host = document.querySelector('[data-product]');
  if (!host) return;

  const id = new URLSearchParams(location.search).get('id') ?? 'monstera';
  const product = getProduct(id);
  const title = product ? product.title : 'Товар не найден';
  document.title = title + ' — Листва';
  document.querySelector('[data-product-breadcrumb]').textContent = title;
  host.replaceChildren();

  if (!product) {
    const link = element('a', 'button', 'В каталог');
    link.href = 'catalog.html';
    host.classList.add('shop-empty');
    host.append(
      element('h1', 'page-title', title),
      element('p', '', 'Вернитесь в каталог, чтобы выбрать растение или набор.'),
      link,
    );
    return;
  }

  const article = element('article', 'product-detail');
  const image = element('div', 'product-detail__image');
  image.append(productGallery(product, imageSizes.detail, imageSizes.detailPair, false));
  if (product.badge) image.append(element('span', 'product-detail__badge', product.badge));

  const content = element('div', 'product-detail__content');
  const facts = element('div', 'plant-facts');
  facts.append(element('span', '', product.size), element('span', '', product.care));

  const actions = element('div', 'hero__actions');
  const help = element('button', 'text-link', 'Как заказать?');
  help.type = 'button';
  help.dataset.openModal = 'delivery-dialog';
  actions.append(addButton(product), help);

  const details = element('aside', 'product-detail__note');
  details.append(
    element('strong', '', 'Условия ухода'),
    element('p', '', product.light + '. ' + product.watering + '.'),
  );

  content.append(
    element('p', 'eyebrow', categories[product.category]),
    element('h1', 'page-title', title),
    element('p', 'product-detail__lead', product.description),
    facts,
    productPrice(product, 'product-detail__price'),
    element('p', 'shop-stock', product.isAvailable ? 'В наличии' : 'Нет в наличии'),
    actions,
    details,
  );
  article.append(image, content);
  host.append(article);
}
