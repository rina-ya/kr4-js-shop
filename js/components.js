import { categories, photos, productHref } from './data.js';

const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

export const imageSizes = {
  catalog: '(min-width: 1280px) 320px, (min-width: 640px) 42vw, calc(100vw - 34px)',
  pair: '(min-width: 1280px) 160px, (min-width: 640px) 21vw, calc((100vw - 34px) / 2)',
  detail: '(min-width: 1280px) 550px, (min-width: 1024px) 44vw, calc(100vw - 66px)',
  detailPair: '(min-width: 1024px) 24vw, calc((100vw - 66px) / 2)',
};

export function rubles(amount) {
  return currency.format(amount);
}

export function element(tag, className = '', text) {
  const node = document.createElement(tag);
  if (className) node.classList.add(className);
  if (text !== undefined) node.textContent = text;
  return node;
}

export function productPicture(id, sizes, lazy = true, decorative = false) {
  const { alt, width, height } = photos[id];
  const srcset = (extension) => [360, 640, width]
    .map((size) => 'images/' + id + '-' + size + '.' + extension + ' ' + size + 'w')
    .join(', ');
  const picture = element('picture', 'plant-picture');
  const source = element('source');
  source.type = 'image/avif';
  source.srcset = srcset('avif');
  source.sizes = sizes;

  const image = element('img', 'plant-photo');
  image.alt = decorative ? '' : alt;
  image.width = width;
  image.height = height;
  image.decoding = 'async';
  image.loading = lazy ? 'lazy' : 'eager';
  image.dataset.plantPhoto = id;
  image.sizes = sizes;
  image.srcset = srcset('webp');
  image.src = 'images/' + id + '-640.webp';
  picture.append(source, image);
  return picture;
}

export function productGallery(product, sizes, pairSizes, lazy = true, decorative = false) {
  if (product.images.length === 1) {
    return productPicture(product.images[0], sizes, lazy, decorative);
  }
  const gallery = element('div', 'plant-pair');
  gallery.append(...product.images.map(
    (id) => productPicture(id, pairSizes, lazy, decorative),
  ));
  return gallery;
}

export function productPrice(product, className) {
  const price = element('p', className, rubles(product.price));
  if (product.oldPrice) price.append(element('del', '', rubles(product.oldPrice)));
  return price;
}

export function addButton(product, small = false) {
  const button = element('button', 'button', product.isAvailable ? 'В корзину' : 'Нет в наличии');
  button.type = 'button';
  if (small) button.classList.add('button--small');
  button.dataset.addProduct = product.id;
  button.disabled = !product.isAvailable;
  button.setAttribute('aria-label', button.textContent + ' — ' + product.title);
  return button;
}

export function productCard(product) {
  const card = element('article', 'product-card');
  card.dataset.productId = product.id;

  const imageLink = element('a', 'product-card__image-link');
  imageLink.href = productHref(product);
  imageLink.setAttribute('aria-label', product.title);
  imageLink.append(productGallery(product, imageSizes.catalog, imageSizes.pair, true, true));
  if (product.badge) imageLink.append(element('span', 'product-card__badge', product.badge));

  const body = element('div', 'product-card__body');
  const heading = element('h3', 'product-card__title');
  const productLink = element('a', '', product.title);
  productLink.href = productHref(product);
  heading.append(productLink);

  const bottom = element('div', 'product-card__bottom');
  bottom.append(productPrice(product, 'product-card__price'), addButton(product, true));
  body.append(
    element('p', 'product-card__category', categories[product.category]),
    heading,
    element('p', 'product-card__description', product.description),
    element('p', 'product-card__meta', product.care),
    bottom,
  );
  card.append(imageLink, body);
  return card;
}
