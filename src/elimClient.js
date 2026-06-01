const ELIM_API_BASE_URL = process.env.ELIM_API_BASE_URL || 'https://openapi.elim.asia/v1';
const DEFAULT_FALLBACK_IMAGE = '/assets/fallback-fashion.svg';

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '') || null;
}

function toPositiveNumber(value, fallback, max = 80) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return fallback;
  return Math.min(Math.floor(number), max);
}

function cleanString(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function normalizeSort(sort) {
  const value = cleanString(sort).toUpperCase();
  const allowed = new Set(['', 'DEFAULT', 'PRICE_ASC', 'PRICE_DESC', 'SALE_QTY_DESC']);
  return allowed.has(value) ? value : '';
}

function mapEnglishToChineseKeyword(keyword) {
  const original = cleanString(keyword);
  if (!original) return '女装 连衣裙';

  const value = original.toLowerCase();

  const map = {
    'women fashion': '女装',
    'female fashion': '女装',
    'women clothing': '女装',
    'women clothes': '女装',
    'ladies fashion': '女装',
    'ladies clothing': '女装',

    dresses: '女装 连衣裙',
    dress: '女装 连衣裙',
    'women dresses': '女装 连衣裙',
    'female dresses': '女装 连衣裙',
    'ladies dresses': '女装 连衣裙',
    'summer dresses': '女装 夏季 连衣裙',
    'party dresses': '女装 派对 连衣裙',
    'floral dress': '女装 碎花 连衣裙',
    'maxi dress': '女装 长款 连衣裙',

    tops: '女装 上衣',
    top: '女装 上衣',
    'women tops': '女装 上衣',
    'ladies tops': '女装 上衣',
    tshirt: '女装 T恤',
    't shirt': '女装 T恤',
    't-shirt': '女装 T恤',
    blouse: '女装 衬衫',
    blouses: '女装 衬衫',
    shirts: '女装 衬衫',

    pants: '女装 裤子',
    trousers: '女装 裤子',
    jeans: '女装 牛仔裤',
    skirts: '女装 半身裙',
    skirt: '女装 半身裙',
    shorts: '女装 短裤',

    outerwear: '女装 外套',
    jacket: '女装 外套',
    jackets: '女装 外套',
    blazer: '女装 西装外套',
    sweaters: '女装 毛衣',
    sweater: '女装 毛衣',
    cardigan: '女装 开衫',

    shoes: '女鞋',
    shoe: '女鞋',
    'women shoes': '女鞋',
    'ladies shoes': '女鞋',
    heels: '女鞋 高跟鞋',
    sneakers: '女鞋 运动鞋',
    sandals: '女鞋 凉鞋',
    boots: '女鞋 靴子',

    bags: '女包',
    bag: '女包',
    'women bags': '女包',
    'ladies bags': '女包',
    handbag: '女包 手提包',
    handbags: '女包 手提包',
    purse: '女包 手提包',
    backpack: '女包 双肩包',

    accessories: '女装 配饰',
    accessory: '女装 配饰',
    jewellery: '女装 首饰',
    jewelry: '女装 首饰',
    earrings: '女装 耳环',
    necklace: '女装 项链',
    scarf: '女装 围巾',
    sunglasses: '女装 太阳镜'
  };

  return map[value] || original;
}

function normalizePlatform(platform) {
  const requested = cleanString(platform).toLowerCase();
  const aliases = {
    taobao: 'taobao',
    tb: 'taobao',
    '1688': '1688',
    alibaba: '1688',
    tmall: 'tmall'
  };

  return aliases[requested] || 'taobao';
}

function isPossibleImageUrl(value) {
  if (typeof value !== 'string') return false;
  const clean = value.trim();
  if (!clean) return false;

  const normalized = clean.startsWith('//') ? `https:${clean}` : clean;
  if (!/^https?:\/\//i.test(normalized)) return false;

  const lower = normalized.toLowerCase();
  const imageHints = [
    '.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif',
    'alicdn', 'tbcdn', 'taobaocdn', 'cbu01', 'cbu02', 'cbu03',
    'imgextra', 'img.alicdn', 'gd.alicdn', 'gw.alicdn', 'image', 'pic'
  ];

  return imageHints.some((hint) => lower.includes(hint));
}

function cleanUrl(value) {
  if (!value || typeof value !== 'string') return null;
  let url = value.trim();
  if (url.startsWith('//')) url = `https:${url}`;
  if (!/^https?:\/\//i.test(url)) return null;
  return url;
}

function findImageDeep(value, depth = 0) {
  if (!value || depth > 8) return null;

  if (typeof value === 'string') {
    const cleaned = cleanUrl(value);
    return cleaned && isPossibleImageUrl(cleaned) ? cleaned : null;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findImageDeep(item, depth + 1);
      if (found) return found;
    }
    return null;
  }

  if (typeof value === 'object') {
    const priorityKeys = [
      'image', 'img', 'pic', 'picture', 'thumbnail', 'thumb', 'cover',
      'mainImage', 'main_image', 'imageUrl', 'image_url', 'imgUrl', 'img_url',
      'picUrl', 'pic_url', 'mainPic', 'main_pic', 'productImage', 'product_image',
      'itemImage', 'item_image', 'product_img', 'productImg', 'avatar', 'images',
      'imageUrls', 'image_urls', 'pictures', 'pics', 'gallery', 'picList', 'pic_list'
    ];

    for (const key of priorityKeys) {
      if (value[key]) {
        const found = findImageDeep(value[key], depth + 1);
        if (found) return found;
      }
    }

    for (const key of Object.keys(value)) {
      const found = findImageDeep(value[key], depth + 1);
      if (found) return found;
    }
  }

  return null;
}

function makePublicImageProxyUrl(originalUrl, host = 'images.weserv.nl') {
  const cleaned = cleanUrl(originalUrl);
  if (!cleaned) return null;

  try {
    const withoutProtocol = cleaned.replace(/^https?:\/\//i, '');
    // images.weserv.nl accepts URLs without the protocol.
    return `https://${host}/?url=${encodeURIComponent(withoutProtocol)}&w=700&h=900&fit=cover&output=webp`;
  } catch {
    return null;
  }
}

function makeLocalImageProxyUrl(originalUrl) {
  const cleaned = cleanUrl(originalUrl);
  if (!cleaned) return null;
  return `/api/image?url=${encodeURIComponent(cleaned)}`;
}

function makeProductPlaceholderDataUri(title = 'Fashion Product', platform = 'Taobao', id = '') {
  const seed = String(id || title || platform);
  let hash = 0;

  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  const palettes = [
    ['#fff1f2', '#fecdd3', '#e11d48', '#881337'],
    ['#fff7ed', '#fed7aa', '#f97316', '#7c2d12'],
    ['#fdf2f8', '#fbcfe8', '#db2777', '#831843'],
    ['#f5f3ff', '#ddd6fe', '#7c3aed', '#3b0764'],
    ['#ecfeff', '#a5f3fc', '#0891b2', '#164e63'],
    ['#f0fdf4', '#bbf7d0', '#16a34a', '#14532d']
  ];

  const [bg1, bg2, accent, dark] = palettes[hash % palettes.length];
  const shortTitle = String(title || 'Fashion Product')
    .replace(/[<>&]/g, '')
    .slice(0, 42);
  const safePlatform = String(platform || 'Live API').replace(/[<>&]/g, '').slice(0, 16);

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="900" height="1150" viewBox="0 0 900 1150">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${bg1}"/>
          <stop offset="1" stop-color="${bg2}"/>
        </linearGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="24" stdDeviation="22" flood-color="#111827" flood-opacity="0.18"/>
        </filter>
      </defs>
      <rect width="900" height="1150" fill="url(#g)"/>
      <circle cx="730" cy="160" r="118" fill="#ffffff" opacity="0.45"/>
      <circle cx="155" cy="810" r="145" fill="#ffffff" opacity="0.38"/>
      <circle cx="90" cy="160" r="72" fill="#ffffff" opacity="0.34"/>
      <g filter="url(#shadow)">
        <path d="M290 330 C350 250,550 250,610 330 L680 870 C690 948,630 1010,550 1010 H350 C270 1010,210 948,220 870 Z" fill="#fff" opacity="0.95"/>
        <path d="M360 340 C405 305,495 305,540 340 L612 870 C618 916,582 950,535 950 H365 C318 950,282 916,288 870 Z" fill="${accent}"/>
        <path d="M392 342 H508 L530 520 C485 548,415 548,370 520 Z" fill="${dark}" opacity="0.68"/>
        <path d="M290 340 C345 275,390 255,450 255 C510 255,555 275,610 340" fill="none" stroke="${accent}" stroke-width="22" stroke-linecap="round"/>
        <path d="M340 948 C405 970,495 970,560 948 L540 1010 H360 Z" fill="#111827" opacity="0.9"/>
      </g>
      <rect x="90" y="85" width="178" height="70" rx="35" fill="#ffffff" opacity="0.92"/>
      <text x="179" y="130" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="800" fill="#111827">Live API</text>
      <rect x="640" y="85" width="170" height="70" rx="35" fill="${accent}" opacity="0.96"/>
      <text x="725" y="130" text-anchor="middle" font-family="Arial, sans-serif" font-size="29" font-weight="800" fill="#ffffff">${safePlatform}</text>
      <text x="450" y="1070" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="800" fill="#64748b">Image fallback preview</text>
      <text x="450" y="1115" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#64748b">${shortTitle}</text>
    </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getImageCandidates(originalUrl) {
  const cleaned = cleanUrl(originalUrl);
  if (!cleaned) return [];

  const candidates = [];
  const localProxy = makeLocalImageProxyUrl(cleaned);
  const publicProxy1 = makePublicImageProxyUrl(cleaned, 'images.weserv.nl');
  const publicProxy2 = makePublicImageProxyUrl(cleaned, 'wsrv.nl');

  if (localProxy) candidates.push(localProxy);
  if (publicProxy1) candidates.push(publicProxy1);
  if (publicProxy2) candidates.push(publicProxy2);
  candidates.push(cleaned);

  return [...new Set(candidates.filter(Boolean))];
}

function makeDemoSafeImageUrl(originalUrl) {
  return getImageCandidates(originalUrl)[0] || DEFAULT_FALLBACK_IMAGE;
}
function valueToText(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(valueToText).filter(Boolean).join(' - ');
  if (typeof value === 'object') {
    return firstValue(
      value.value,
      value.amount,
      value.price,
      value.min,
      value.max,
      value.text,
      value.display,
      value.name
    );
  }
  return String(value);
}

function findProductList(raw) {
  const possibleLists = [
    raw?.data?.items,
    raw?.data?.products,
    raw?.data?.list,
    raw?.data?.result,
    raw?.data?.results,
    raw?.data?.data,
    raw?.data?.rows,
    raw?.data?.records,
    raw?.items,
    raw?.products,
    raw?.list,
    raw?.result,
    raw?.results,
    raw?.rows,
    raw?.records,
    Array.isArray(raw?.data) ? raw.data : null,
    Array.isArray(raw) ? raw : null
  ];

  return possibleLists.find(Array.isArray) || [];
}

function findTotal(raw) {
  const value = firstValue(
    raw?.data?.total,
    raw?.data?.totalItems,
    raw?.data?.total_items,
    raw?.data?.count,
    raw?.total,
    raw?.totalItems,
    raw?.total_items,
    raw?.count
  );

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

// function buildProductUrl(product, platform, id) {
//   const existing = firstValue(
//     product.url,
//     product.productUrl,
//     product.product_url,
//     product.detailUrl,
//     product.detail_url,
//     product.link,
//     product.itemUrl,
//     product.item_url
//   );

//   if (existing) return existing;

//   if (!id) return null;

//   if (platform === '1688') {
//     return `https://detail.1688.com/offer/${encodeURIComponent(id)}.html`;
//   }

//   return `https://item.taobao.com/item.htm?id=${encodeURIComponent(id)}`;
// }

function buildProductUrl(product, platform, id) {
  const directUrl = firstValue(
    product.url,
    product.productUrl,
    product.product_url,
    product.detailUrl,
    product.detail_url,
    product.itemUrl,
    product.item_url,
    product.link,
    product.sourceUrl,
    product.source_url
  );

  if (directUrl && typeof directUrl === 'string') {
    if (directUrl.startsWith('//')) {
      return `https:${directUrl}`;
    }

    if (directUrl.startsWith('http://') || directUrl.startsWith('https://')) {
      return directUrl;
    }
  }

  if (!id) return null;

  const cleanPlatform = String(platform || '').toLowerCase();

  if (cleanPlatform.includes('1688')) {
    return `https://detail.1688.com/offer/${id}.html`;
  }

  if (cleanPlatform.includes('tmall')) {
    return `https://detail.tmall.com/item.htm?id=${id}`;
  }

  return `https://item.taobao.com/item.htm?id=${id}`;
}
function normalizeUrl(value) {
  if (!value || typeof value !== 'string') return null;

  let url = value.trim();

  if (url.startsWith('//')) {
    url = `https:${url}`;
  }

  if (!/^https?:\/\//i.test(url)) {
    return null;
  }

  return url;
}

function getProductId(product) {
  return firstValue(
    product.itemId,
    product.item_id,
    product.offerId,
    product.offer_id,
    product.productId,
    product.product_id,
    product.goodsId,
    product.goods_id,
    product.numIid,
    product.num_iid,
    product.item_id_str,
    product.id
  );
}

function buildSourceProductUrl(product, platformUsed) {
  const directUrl = normalizeUrl(
    firstValue(
      product.url,
      product.productUrl,
      product.product_url,
      product.detailUrl,
      product.detail_url,
      product.itemUrl,
      product.item_url,
      product.link,
      product.sourceUrl,
      product.source_url
    )
  );

  if (directUrl) return directUrl;

  const productId = getProductId(product);

  if (!productId) return null;

  const platform = String(
    firstValue(product.platform, product.source, product.site, platformUsed, '')
  ).toLowerCase();

  if (platform.includes('1688') || platformUsed === '1688') {
    return `https://detail.1688.com/offer/${productId}.html`;
  }

  if (platform.includes('tmall') || platformUsed === 'tmall') {
    return `https://detail.tmall.com/item.htm?id=${productId}`;
  }

  return `https://item.taobao.com/item.htm?id=${productId}`;
}

// function normalizeProducts(raw, requestPlatform = 'taobao') {
//   const list = findProductList(raw);

//   return list.map((item, index) => {
//     const product = item?.product || item?.item || item?.data || item;

//     const productId = getProductId(product);
// const sourceProductUrl = buildSourceProductUrl(product, platformUsed);

//     const id = firstValue(
//       product.itemId,
//       product.item_id,
//       product.offerId,
//       product.offer_id,
//       product.productId,
//       product.product_id,
//       product.goodsId,
//       product.goods_id,
//       product.id,
//       index
//     );

//     const title = firstValue(
//       product.titleEn,
//       product.title_en,
//       product.translatedTitle,
//       product.translated_title,
//       product.title,
//       product.name,
//       product.productName,
//       product.product_name,
//       product.subject,
//       product.itemName,
//       product.item_name,
//       product.offerTitle,
//       product.offer_title,
//       'Female Fashion Product'
//     );

//     const price = valueToText(firstValue(
//       product.promotion_price,
//       product.promotionPrice,
//       product.price,
//       product.retail_price,
//       product.retailPrice,
//       product.dropship_price,
//       product.dropshipPrice,
//       product.minPrice,
//       product.min_price,
//       product.salePrice,
//       product.sale_price,
//       product.finalPrice,
//       product.final_price
//     ));

//     const originalPrice = valueToText(firstValue(
//       product.original_price,
//       product.originalPrice,
//       product.market_price,
//       product.marketPrice,
//       product.price
//     ));

//     const sourceImage = findImageDeep(product);
//     const platform = firstValue(product.platform, product.source, product.site, product.provider, product.marketplace, requestPlatform);

//     return {
//       id: String(id),
//       title: String(title),
//       image: makeDemoSafeImageUrl(sourceImage),
//       imageCandidates: getImageCandidates(sourceImage),
//       fallbackImage: makeProductPlaceholderDataUri(title, platform, id),
//       sourceImage,
//       price,
//       originalPrice,
//       sold: valueToText(firstValue(
//         product.sales,
//         product.sold,
//         product.soldCount,
//         product.sold_count,
//         product.sale_qty,
//         product.saleQty,
//         product.monthly_sales,
//         product.monthlySales,
//         product.totalSold,
//         product.total_sold
//       )),
//       platform,
//       seller: valueToText(firstValue(
//         product.sellerName,
//         product.seller_name,
//         product.shopName,
//         product.shop_name,
//         product.storeName,
//         product.store_name,
//         product.vendorName,
//         product.vendor_name
//       )),
//       productUrl: buildProductUrl(product, String(platform).toLowerCase(), id)
//     };
//   });
// }

function normalizeProducts(raw, requestPlatform = 'taobao') {
  const list = findProductList(raw);

  return list.map((item, index) => {
    const product = item?.product || item?.item || item?.data || item;

    const platform = firstValue(
      product.platform,
      product.source,
      product.site,
      product.provider,
      product.marketplace,
      requestPlatform
    );

    const productId = getProductId(product);
    const id = productId || index;

    const title = firstValue(
      product.titleEn,
      product.title_en,
      product.translatedTitle,
      product.translated_title,
      product.title,
      product.name,
      product.productName,
      product.product_name,
      product.subject,
      product.itemName,
      product.item_name,
      product.offerTitle,
      product.offer_title,
      'Female Fashion Product'
    );

    const price = valueToText(
      firstValue(
        product.promotion_price,
        product.promotionPrice,
        product.price,
        product.retail_price,
        product.retailPrice,
        product.dropship_price,
        product.dropshipPrice,
        product.minPrice,
        product.min_price,
        product.salePrice,
        product.sale_price,
        product.finalPrice,
        product.final_price
      )
    );

    const originalPrice = valueToText(
      firstValue(
        product.original_price,
        product.originalPrice,
        product.market_price,
        product.marketPrice,
        product.price
      )
    );

    const sourceImage = findImageDeep(product);

    const productUrl =
      buildProductUrl(product, String(platform || requestPlatform).toLowerCase(), id) ||
      buildProductUrl(product, String(requestPlatform || 'taobao').toLowerCase(), id);

    return {
      id: String(id),
      title: String(title),

      image: makeDemoSafeImageUrl(sourceImage),
      imageCandidates: getImageCandidates(sourceImage),
      fallbackImage: makeProductPlaceholderDataUri(title, platform, id),
      sourceImage,

      price,
      originalPrice,

      sold: valueToText(
        firstValue(
          product.sales,
          product.sold,
          product.soldCount,
          product.sold_count,
          product.sale_qty,
          product.saleQty,
          product.monthly_sales,
          product.monthlySales,
          product.totalSold,
          product.total_sold
        )
      ),

      platform,

      seller: valueToText(
        firstValue(
          product.sellerName,
          product.seller_name,
          product.shopName,
          product.shop_name,
          product.storeName,
          product.store_name,
          product.vendorName,
          product.vendor_name
        )
      ),

      productUrl,
    };
  });
}
function buildSearchPayload(query = {}) {
  const userKeyword = query.q || 'women dresses';
  const searchedKeyword = mapEnglishToChineseKeyword(userKeyword);
  const platformRequested = query.platform || 'taobao';
  const platform = normalizePlatform(platformRequested);
  const page = toPositiveNumber(query.page, 1, 9999);
  const size = toPositiveNumber(query.size, 24, 80);
  const sort = normalizeSort(query.sort);

  const payload = {
    platform,
    q: searchedKeyword,
    page,
    size,
    lang: 'en'
  };

  if (sort && sort !== 'DEFAULT') payload.sort = sort;

  return {
    payload,
    meta: {
      keyword: cleanString(userKeyword) || 'women dresses',
      searchedKeyword,
      platformRequested: cleanString(platformRequested) || 'taobao',
      platformUsed: platform,
      page,
      size,
      sort: sort || 'DEFAULT'
    }
  };
}


async function fetchElimSearchPage(apiKey, basePayload, apiPage, apiSize) {
  const calledUrl = `${ELIM_API_BASE_URL}/products/search`;

  const payload = {
    ...basePayload,
    page: apiPage,
    size: apiSize,
  };

  const response = await fetch(calledUrl, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const raw = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(raw?.message || `ElimAPI error: ${response.status}`);
    error.statusCode = response.status;
    error.source = 'ELIM_API';
    error.details = {
      calledUrl,
      method: 'POST',
      payload,
      raw,
    };
    throw error;
  }

  return {
    calledUrl,
    payload,
    raw,
  };
}

async function searchElimProducts(query = {}) {
  const apiKey = process.env.ELIM_API_KEY;

  if (!apiKey) {
    const error = new Error(
      'Missing ELIM_API_KEY. Add it in .env locally or in Vercel Environment Variables.'
    );
    error.statusCode = 500;
    error.source = 'LOCAL_SERVER';
    throw error;
  }

  const { payload, meta } = buildSearchPayload(query);

  /*
    ElimAPI seems to return max around 20 products per API call.
    So if UI asks for 36 products, backend internally calls:
    ElimAPI page 1 + page 2, then combines the products.
  */

  const API_PAGE_SIZE = 20;
  const MAX_INTERNAL_API_PAGES = 6;

  const uiPage = meta.page;
  const uiSize = meta.size;

  const startIndex = (uiPage - 1) * uiSize;

  const firstApiPage = Math.floor(startIndex / API_PAGE_SIZE) + 1;
  let skipFromFirstPage = startIndex % API_PAGE_SIZE;

  // Fetch one extra product so we can know if Next button should be enabled.
  const targetCount = uiSize + 1;

  const productsBuffer = [];
  const debugPages = [];

  let total = null;
  let currentApiPage = firstApiPage;
  let reachedEnd = false;

  for (
    let i = 0;
    i < MAX_INTERNAL_API_PAGES && productsBuffer.length < targetCount;
    i += 1
  ) {
    const pageResult = await fetchElimSearchPage(
      apiKey,
      payload,
      currentApiPage,
      API_PAGE_SIZE
    );

    const pageProducts = normalizeProducts(pageResult.raw, meta.platformUsed);

    if (total === null) {
      total = findTotal(pageResult.raw);
    }

    debugPages.push({
      apiPage: currentApiPage,
      apiSize: API_PAGE_SIZE,
      received: pageProducts.length,
    });

    if (!pageProducts.length) {
      reachedEnd = true;
      break;
    }

    let usableProducts = pageProducts;

    if (skipFromFirstPage > 0) {
      usableProducts = usableProducts.slice(skipFromFirstPage);
      skipFromFirstPage = 0;
    }

    productsBuffer.push(...usableProducts);

    if (pageProducts.length < API_PAGE_SIZE) {
      reachedEnd = true;
      break;
    }

    currentApiPage += 1;
  }

  const products = productsBuffer.slice(0, uiSize);

  let hasNext;

  if (total) {
    hasNext = startIndex + products.length < total;
  } else {
    hasNext = productsBuffer.length > uiSize;
  }

  if (!products.length) {
    hasNext = false;
  }

  return {
    success: true,
    source: 'ELIM_API',
    ...meta,
    count: products.length,
    total,
    hasNext,
    hasPrev: uiPage > 1,
    products,
    pagination: {
      uiPage,
      uiSize,
      apiPageSize: API_PAGE_SIZE,
      internalPagesFetched: debugPages,
      reachedEnd,
    },
  };
}

// async function searchElimProducts(query = {}) {
//   const apiKey = process.env.ELIM_API_KEY;

//   if (!apiKey) {
//     const error = new Error('Missing ELIM_API_KEY. Add it in .env locally or in Vercel Environment Variables.');
//     error.statusCode = 500;
//     error.source = 'LOCAL_SERVER';
//     throw error;
//   }

//   const { payload, meta } = buildSearchPayload(query);
//   const calledUrl = `${ELIM_API_BASE_URL}/products/search`;

//   const response = await fetch(calledUrl, {
//     method: 'POST',
//     headers: {
//       'x-api-key': apiKey,
//       'Content-Type': 'application/json'
//     },
//     body: JSON.stringify(payload)
//   });

//   const raw = await response.json().catch(() => ({}));

//   if (!response.ok) {
//     const error = new Error(raw?.message || `ElimAPI error: ${response.status}`);
//     error.statusCode = response.status;
//     error.source = 'ELIM_API';
//     error.details = {
//       calledUrl,
//       method: 'POST',
//       payload,
//       raw
//     };
//     throw error;
//   }

//   const products = normalizeProducts(raw, meta.platformUsed);
//   const total = findTotal(raw);
//   const hasNext = total ? meta.page * meta.size < total : products.length >= meta.size;

//   return {
//     success: true,
//     source: 'ELIM_API',
//     ...meta,
//     count: products.length,
//     total,
//     hasNext,
//     hasPrev: meta.page > 1,
//     products,
//     raw
//   };
// }

function sendJson(res, statusCode, data) {
  if (typeof res.status === 'function') {
    return res.status(statusCode).json(data);
  }

  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  return res.end(JSON.stringify(data));
}

async function productsHandler(req, res) {
  try {
    const result = await searchElimProducts(req.query || {});
    return sendJson(res, 200, result);
  } catch (error) {
    return sendJson(res, error.statusCode || 500, {
      success: false,
      source: error.source || 'LOCAL_SERVER',
      message: error.message || 'Unable to load products.',
      details: error.details || null
    });
  }
}

module.exports = {
  DEFAULT_FALLBACK_IMAGE,
  firstValue,
  mapEnglishToChineseKeyword,
  normalizePlatform,
  normalizeProducts,
  buildSearchPayload,
  searchElimProducts,
  productsHandler,
  sendJson
};
