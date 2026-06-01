// const state = {
//   q: 'women dresses',
//   platform: 'taobao',
//   sort: 'DEFAULT',
//   page: 1,
//   size: 24,
//   loading: false,
//   hasNext: false,
//   hasPrev: false,
//   total: null,
//   lastProducts: []
// };

// const els = {
//   apiStatus: document.getElementById('apiStatus'),
//   searchForm: document.getElementById('searchForm'),
//   searchInput: document.getElementById('searchInput'),
//   platformSelect: document.getElementById('platformSelect'),
//   sortSelect: document.getElementById('sortSelect'),
//   sizeSelect: document.getElementById('sizeSelect'),
//   categoryRow: document.getElementById('categoryRow'),
//   previewCount: document.getElementById('previewCount'),
//   previewKeyword: document.getElementById('previewKeyword'),
//   previewStack: document.getElementById('previewStack'),
//   resultMeta: document.getElementById('resultMeta'),
//   productGrid: document.getElementById('productGrid'),
//   loader: document.getElementById('loader'),
//   errorBox: document.getElementById('errorBox'),
//   prevBtn: document.getElementById('prevBtn'),
//   nextBtn: document.getElementById('nextBtn'),
//   pageNumber: document.getElementById('pageNumber')
// };

// const fallbackImage = '/assets/fallback-fashion.svg';

// function escapeHtml(value = '') {
//   return String(value)
//     .replaceAll('&', '&amp;')
//     .replaceAll('<', '&lt;')
//     .replaceAll('>', '&gt;')
//     .replaceAll('"', '&quot;')
//     .replaceAll("'", '&#039;');
// }

// function safeImage(src) {
//   return src || fallbackImage;
// }

// function getImageCandidates(product) {
//   const candidates = Array.isArray(product.imageCandidates) ? product.imageCandidates : [];
//   const all = [...candidates, product.image].filter(Boolean);
//   return [...new Set(all)];
// }

// function encodeCandidates(candidates) {
//   return encodeURIComponent(JSON.stringify(candidates || []));
// }

// window.handleProductImageError = function handleProductImageError(img) {
//   let candidates = [];

//   try {
//     candidates = JSON.parse(decodeURIComponent(img.dataset.candidates || '[]'));
//   } catch {
//     candidates = [];
//   }

//   const currentIndex = Number(img.dataset.index || 0);
//   const nextIndex = currentIndex + 1;

//   if (candidates[nextIndex]) {
//     img.dataset.index = String(nextIndex);
//     img.src = candidates[nextIndex];
//     return;
//   }

//   img.onerror = null;
//   img.src = img.dataset.fallback || fallbackImage;
// };

// function formatPrice(price) {
//   if (!price) return 'Ask price';
//   const text = String(price).trim();
//   if (text.startsWith('¥') || text.startsWith('$')) return text;
//   return `¥${text}`;
// }

// function setStatus(type, text) {
//   els.apiStatus.classList.remove('ok', 'bad');
//   if (type) els.apiStatus.classList.add(type);
//   els.apiStatus.textContent = text;
// }

// function setLoading(isLoading) {
//   state.loading = isLoading;

//   if (isLoading) {
//     els.loader.innerHTML = Array.from({ length: Math.min(state.size, 12) })
//       .map(() => '<div class="skeleton-card"></div>')
//       .join('');
//     els.loader.classList.remove('hidden');
//     els.productGrid.classList.add('hidden');
//     els.errorBox.classList.add('hidden');
//   } else {
//     els.loader.classList.add('hidden');
//     els.productGrid.classList.remove('hidden');
//   }

//   els.prevBtn.disabled = isLoading || !state.hasPrev;
//   els.nextBtn.disabled = isLoading || !state.hasNext;
// }

// function showError(message, details) {
//   const detailText = details ? `<pre>${escapeHtml(JSON.stringify(details, null, 2))}</pre>` : '';
//   els.errorBox.innerHTML = `<strong>Unable to load products.</strong><br>${escapeHtml(message)}${detailText}`;
//   els.errorBox.classList.remove('hidden');
//   els.productGrid.innerHTML = '';
// }

// function productCard(product) {
//   const title = escapeHtml(product.title || 'Female Fashion Product');
//   const seller = escapeHtml(product.seller || `${product.platform || 'Taobao'} seller`);
//   const price = escapeHtml(formatPrice(product.price));
//   const originalPrice = product.originalPrice && product.originalPrice !== product.price
//     ? `<p class="original-price">${escapeHtml(formatPrice(product.originalPrice))}</p>`
//     : '';
//   const sold = product.sold ? `${escapeHtml(product.sold)} sold` : 'Live API product';
//   const href = product.productUrl || '#';
//   const actionClass = product.productUrl ? 'card-action' : 'card-action disabled';
//   const actionTarget = product.productUrl ? 'target="_blank" rel="noreferrer"' : '';

//   const candidates = getImageCandidates(product);
//   const firstImage = candidates[0] || product.fallbackImage || fallbackImage;
//   const fallback = product.fallbackImage || fallbackImage;

//   return `
//     <article class="product-card">
//       <div class="product-image">
//         <img
//           src="${escapeHtml(safeImage(firstImage))}"
//           data-candidates="${escapeHtml(encodeCandidates(candidates))}"
//           data-index="0"
//           data-fallback="${escapeHtml(fallback)}"
//           alt="${title}"
//           loading="lazy"
//           onerror="window.handleProductImageError(this)"
//         />
//         <div class="badge-row">
//           <span class="badge">Live API</span>
//           <span class="badge accent">${escapeHtml(product.platform || 'Taobao')}</span>
//         </div>
//       </div>
//       <div class="product-body">
//         <h3 class="product-title" title="${title}">${title}</h3>
//         <p class="seller-text" title="${seller}">Seller: ${seller}</p>
//         <div class="price-row">
//           <div>
//             <p class="price">${price}</p>
//             ${originalPrice}
//           </div>
//           <p class="sold-text">${sold}</p>
//         </div>
//         <a class="${actionClass}" href="${escapeHtml(href)}" ${actionTarget}>Open source product</a>
//       </div>
//     </article>
//   `;
// }

// function renderProducts(products) {
//   state.lastProducts = products;

//   if (!products.length) {
//     els.productGrid.innerHTML = `
//       <div class="error-box" style="grid-column: 1 / -1; display:block;">
//         No products found. Try another category, platform, or search keyword.
//       </div>
//     `;
//     return;
//   }

//   els.productGrid.innerHTML = products.map(productCard).join('');
// }

// function renderPreview(products) {
//   els.previewCount.textContent = String(products.length || 0);
//   els.previewKeyword.textContent = state.q;

//   const previewItems = products.slice(0, 3);

//   if (!previewItems.length) {
//     els.previewStack.innerHTML = '<div class="mini-card skeleton"></div><div class="mini-card skeleton"></div><div class="mini-card skeleton"></div>';
//     return;
//   }

//   els.previewStack.innerHTML = previewItems.map((product) => {
//     const candidates = getImageCandidates(product);
//     const firstImage = candidates[0] || product.fallbackImage || fallbackImage;
//     const fallback = product.fallbackImage || fallbackImage;

//     return `
//       <div class="mini-card">
//         <img
//           src="${escapeHtml(safeImage(firstImage))}"
//           data-candidates="${escapeHtml(encodeCandidates(candidates))}"
//           data-index="0"
//           data-fallback="${escapeHtml(fallback)}"
//           alt="${escapeHtml(product.title)}"
//           onerror="window.handleProductImageError(this)"
//         />
//         <p>${escapeHtml(product.title)}</p>
//       </div>
//     `;
//   }).join('');
// }

// function updateMeta(data) {
//   const totalText = data.total ? ` of about ${data.total}` : '';
//   const translated = data.searchedKeyword && data.searchedKeyword !== data.keyword
//     ? ` · API keyword: ${data.searchedKeyword}`
//     : '';

//   els.resultMeta.textContent = `${data.count} products${totalText} · Page ${data.page} · ${data.platformUsed}${translated}`;
//   els.pageNumber.textContent = String(data.page);
// }

// function updateButtons() {
//   els.prevBtn.disabled = state.loading || !state.hasPrev;
//   els.nextBtn.disabled = state.loading || !state.hasNext;
// }

// function setActiveCategory(q) {
//   document.querySelectorAll('.category-chip').forEach((button) => {
//     button.classList.toggle('active', button.dataset.q === q);
//   });
// }

// async function checkHealth() {
//   try {
//     const res = await fetch('/api/health');
//     const data = await res.json();

//     if (data.success && data.hasElimApiKey) {
//       setStatus('ok', 'API connected');
//     } else if (data.success) {
//       setStatus('bad', 'API key missing');
//     } else {
//       setStatus('bad', 'API error');
//     }
//   } catch {
//     setStatus('bad', 'Server offline');
//   }
// }

// async function loadProducts() {
//   setLoading(true);

//   const params = new URLSearchParams({
//     q: state.q,
//     platform: state.platform,
//     sort: state.sort,
//     page: String(state.page),
//     size: String(state.size)
//   });

//   try {
//     const response = await fetch(`/api/products?${params.toString()}`);
//     const data = await response.json();

//     if (!response.ok || !data.success) {
//       state.hasPrev = state.page > 1;
//       state.hasNext = false;
//       throw data;
//     }

//     state.hasNext = Boolean(data.hasNext);
//     state.hasPrev = Boolean(data.hasPrev);
//     state.total = data.total || null;

//     renderProducts(data.products || []);
//     renderPreview(data.products || []);
//     updateMeta(data);
//     updateButtons();
//     setStatus('ok', 'API connected');
//   } catch (error) {
//     console.error(error);
//     setStatus('bad', 'API issue');
//     showError(error.message || 'Something went wrong while fetching products.', error.details || null);
//     updateButtons();
//   } finally {
//     setLoading(false);
//   }
// }

// els.searchForm.addEventListener('submit', (event) => {
//   event.preventDefault();
//   state.q = els.searchInput.value.trim() || 'women dresses';
//   state.platform = els.platformSelect.value;
//   state.sort = els.sortSelect.value;
//   state.page = 1;
//   setActiveCategory(state.q);
//   loadProducts();
// });

// els.categoryRow.addEventListener('click', (event) => {
//   const button = event.target.closest('button[data-q]');
//   if (!button) return;

//   state.q = button.dataset.q;
//   state.page = 1;
//   els.searchInput.value = state.q;
//   setActiveCategory(state.q);
//   loadProducts();
// });

// els.platformSelect.addEventListener('change', () => {
//   state.platform = els.platformSelect.value;
//   state.page = 1;
//   loadProducts();
// });

// els.sortSelect.addEventListener('change', () => {
//   state.sort = els.sortSelect.value;
//   state.page = 1;
//   loadProducts();
// });

// els.sizeSelect.addEventListener('change', () => {
//   state.size = Number(els.sizeSelect.value) || 24;
//   state.page = 1;
//   loadProducts();
// });

// els.prevBtn.addEventListener('click', () => {
//   if (state.page <= 1 || state.loading) return;
//   state.page -= 1;
//   loadProducts();
//   document.getElementById('products').scrollIntoView({ behavior: 'smooth', block: 'start' });
// });

// els.nextBtn.addEventListener('click', () => {
//   if (!state.hasNext || state.loading) return;
//   state.page += 1;
//   loadProducts();
//   document.getElementById('products').scrollIntoView({ behavior: 'smooth', block: 'start' });
// });

// checkHealth();
// loadProducts();

const state = {
  q: 'women dresses',
  platform: 'taobao',
  sort: 'DEFAULT',
  page: 1,
  size: 24,
  loading: false,
  hasNext: false,
  hasPrev: false,
  total: null,
  lastProducts: []
};

const els = {
  apiStatus: document.getElementById('apiStatus'),
  searchForm: document.getElementById('searchForm'),
  searchInput: document.getElementById('searchInput'),
  platformSelect: document.getElementById('platformSelect'),
  sortSelect: document.getElementById('sortSelect'),
  sizeSelect: document.getElementById('sizeSelect'),
  categoryRow: document.getElementById('categoryRow'),
  previewCount: document.getElementById('previewCount'),
  previewKeyword: document.getElementById('previewKeyword'),
  previewStack: document.getElementById('previewStack'),
  resultMeta: document.getElementById('resultMeta'),
  productGrid: document.getElementById('productGrid'),
  loader: document.getElementById('loader'),
  errorBox: document.getElementById('errorBox'),
  prevBtn: document.getElementById('prevBtn'),
  nextBtn: document.getElementById('nextBtn'),
  pageNumber: document.getElementById('pageNumber')
};

const fallbackImage = '/assets/fallback-fashion.svg';

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function safeImage(src) {
  return src || fallbackImage;
}

function normalizeProductUrl(value) {
  if (!value || typeof value !== 'string') return '';

  let url = value.trim();

  if (!url) return '';

  if (url.startsWith('//')) {
    url = `https:${url}`;
  }

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return '';
  }

  return url;
}

function getImageCandidates(product) {
  const candidates = Array.isArray(product.imageCandidates) ? product.imageCandidates : [];
  const all = [...candidates, product.image].filter(Boolean);
  return [...new Set(all)];
}

function encodeCandidates(candidates) {
  return encodeURIComponent(JSON.stringify(candidates || []));
}

window.handleProductImageError = function handleProductImageError(img) {
  let candidates = [];

  try {
    candidates = JSON.parse(decodeURIComponent(img.dataset.candidates || '[]'));
  } catch {
    candidates = [];
  }

  const currentIndex = Number(img.dataset.index || 0);
  const nextIndex = currentIndex + 1;

  if (candidates[nextIndex]) {
    img.dataset.index = String(nextIndex);
    img.src = candidates[nextIndex];
    return;
  }

  img.onerror = null;
  img.src = img.dataset.fallback || fallbackImage;
};

function formatPrice(price) {
  if (!price) return 'Ask price';

  const text = String(price).trim();

  if (text.startsWith('¥') || text.startsWith('$')) {
    return text;
  }

  return `¥${text}`;
}

function setStatus(type, text) {
  els.apiStatus.classList.remove('ok', 'bad');

  if (type) {
    els.apiStatus.classList.add(type);
  }

  els.apiStatus.textContent = text;
}

function setLoading(isLoading) {
  state.loading = isLoading;

  if (isLoading) {
    els.loader.innerHTML = Array.from({ length: Math.min(state.size, 12) })
      .map(() => '<div class="skeleton-card"></div>')
      .join('');

    els.loader.classList.remove('hidden');
    els.productGrid.classList.add('hidden');
    els.errorBox.classList.add('hidden');
  } else {
    els.loader.classList.add('hidden');
    els.productGrid.classList.remove('hidden');
  }

  els.prevBtn.disabled = isLoading || !state.hasPrev;
  els.nextBtn.disabled = isLoading || !state.hasNext;
}

function showError(message, details) {
  const detailText = details
    ? `<pre>${escapeHtml(JSON.stringify(details, null, 2))}</pre>`
    : '';

  els.errorBox.innerHTML = `
    <strong>Unable to load products.</strong><br>
    ${escapeHtml(message)}
    ${detailText}
  `;

  els.errorBox.classList.remove('hidden');
  els.productGrid.innerHTML = '';
}

function productCard(product) {
  const title = escapeHtml(product.title || 'Female Fashion Product');
  const seller = escapeHtml(product.seller || `${product.platform || 'Taobao'} seller`);
  const price = escapeHtml(formatPrice(product.price));

  const originalPrice =
    product.originalPrice && product.originalPrice !== product.price
      ? `<p class="original-price">${escapeHtml(formatPrice(product.originalPrice))}</p>`
      : '';

  const sold = product.sold
    ? `${escapeHtml(product.sold)} sold`
    : 'Live API product';

  /*
    Important fix:
    product.productUrl must be a real http/https URL.
    If backend sends null, empty, or invalid value, we disable the button.
  */
  const productUrl = normalizeProductUrl(product.productUrl);
  const hasProductUrl = Boolean(productUrl);

  const href = hasProductUrl ? productUrl : '#';

  const actionClass = hasProductUrl
    ? 'card-action'
    : 'card-action disabled';

  const actionTarget = hasProductUrl
    ? 'target="_blank" rel="noopener noreferrer"'
    : 'aria-disabled="true" onclick="return false;"';

  const actionText = hasProductUrl
    ? 'Open source product'
    : 'Source link unavailable';

  const candidates = getImageCandidates(product);
  const firstImage = candidates[0] || product.fallbackImage || fallbackImage;
  const fallback = product.fallbackImage || fallbackImage;

  return `
    <article class="product-card">
      <div class="product-image">
        <img
          src="${escapeHtml(safeImage(firstImage))}"
          data-candidates="${escapeHtml(encodeCandidates(candidates))}"
          data-index="0"
          data-fallback="${escapeHtml(fallback)}"
          alt="${title}"
          loading="lazy"
          onerror="window.handleProductImageError(this)"
        />
        <div class="badge-row">
          <span class="badge">Live API</span>
          <span class="badge accent">${escapeHtml(product.platform || 'Taobao')}</span>
        </div>
      </div>

      <div class="product-body">
        <h3 class="product-title" title="${title}">${title}</h3>
        <p class="seller-text" title="${seller}">Seller: ${seller}</p>

        <div class="price-row">
          <div>
            <p class="price">${price}</p>
            ${originalPrice}
          </div>
          <p class="sold-text">${sold}</p>
        </div>

        <a class="${actionClass}" href="${escapeHtml(href)}" ${actionTarget}>
          ${actionText}
        </a>
      </div>
    </article>
  `;
}

function renderProducts(products) {
  state.lastProducts = products;

  if (!products.length) {
    els.productGrid.innerHTML = `
      <div class="error-box" style="grid-column: 1 / -1; display:block;">
        No products found. Try another category, platform, or search keyword.
      </div>
    `;
    return;
  }

  els.productGrid.innerHTML = products.map(productCard).join('');
}

function renderPreview(products) {
  els.previewCount.textContent = String(products.length || 0);
  els.previewKeyword.textContent = state.q;

  const previewItems = products.slice(0, 3);

  if (!previewItems.length) {
    els.previewStack.innerHTML = `
      <div class="mini-card skeleton"></div>
      <div class="mini-card skeleton"></div>
      <div class="mini-card skeleton"></div>
    `;
    return;
  }

  els.previewStack.innerHTML = previewItems
    .map((product) => {
      const candidates = getImageCandidates(product);
      const firstImage = candidates[0] || product.fallbackImage || fallbackImage;
      const fallback = product.fallbackImage || fallbackImage;

      return `
        <div class="mini-card">
          <img
            src="${escapeHtml(safeImage(firstImage))}"
            data-candidates="${escapeHtml(encodeCandidates(candidates))}"
            data-index="0"
            data-fallback="${escapeHtml(fallback)}"
            alt="${escapeHtml(product.title)}"
            onerror="window.handleProductImageError(this)"
          />
          <p>${escapeHtml(product.title)}</p>
        </div>
      `;
    })
    .join('');
}

function updateMeta(data) {
  const totalText = data.total ? ` of about ${data.total}` : '';

  const translated =
    data.searchedKeyword && data.searchedKeyword !== data.keyword
      ? ` · API keyword: ${data.searchedKeyword}`
      : '';

  els.resultMeta.textContent = `${data.count} products${totalText} · Page ${data.page} · ${data.platformUsed}${translated}`;
  els.pageNumber.textContent = String(data.page);
}

function updateButtons() {
  els.prevBtn.disabled = state.loading || !state.hasPrev;
  els.nextBtn.disabled = state.loading || !state.hasNext;
}

function setActiveCategory(q) {
  document.querySelectorAll('.category-chip').forEach((button) => {
    button.classList.toggle('active', button.dataset.q === q);
  });
}

async function checkHealth() {
  try {
    const res = await fetch('/api/health');
    const data = await res.json();

    if (data.success && data.hasElimApiKey) {
      setStatus('ok', 'API connected');
    } else if (data.success) {
      setStatus('bad', 'API key missing');
    } else {
      setStatus('bad', 'API error');
    }
  } catch {
    setStatus('bad', 'Server offline');
  }
}

async function loadProducts() {
  setLoading(true);

  const params = new URLSearchParams({
    q: state.q,
    platform: state.platform,
    sort: state.sort,
    page: String(state.page),
    size: String(state.size)
  });

  try {
    const response = await fetch(`/api/products?${params.toString()}`);
    const data = await response.json();

    if (!response.ok || !data.success) {
      state.hasPrev = state.page > 1;
      state.hasNext = false;
      throw data;
    }

    state.hasNext = Boolean(data.hasNext);
    state.hasPrev = Boolean(data.hasPrev);
    state.total = data.total || null;

    renderProducts(data.products || []);
    renderPreview(data.products || []);
    updateMeta(data);
    updateButtons();
    setStatus('ok', 'API connected');
  } catch (error) {
    console.error(error);
    setStatus('bad', 'API issue');

    showError(
      error.message || 'Something went wrong while fetching products.',
      error.details || null
    );

    updateButtons();
  } finally {
    setLoading(false);
  }
}

els.searchForm.addEventListener('submit', (event) => {
  event.preventDefault();

  state.q = els.searchInput.value.trim() || 'women dresses';
  state.platform = els.platformSelect.value;
  state.sort = els.sortSelect.value;
  state.page = 1;

  setActiveCategory(state.q);
  loadProducts();
});

els.categoryRow.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-q]');

  if (!button) return;

  state.q = button.dataset.q;
  state.page = 1;

  els.searchInput.value = state.q;

  setActiveCategory(state.q);
  loadProducts();
});

els.platformSelect.addEventListener('change', () => {
  state.platform = els.platformSelect.value;
  state.page = 1;
  loadProducts();
});

els.sortSelect.addEventListener('change', () => {
  state.sort = els.sortSelect.value;
  state.page = 1;
  loadProducts();
});

els.sizeSelect.addEventListener('change', () => {
  state.size = Number(els.sizeSelect.value) || 24;
  state.page = 1;
  loadProducts();
});

els.prevBtn.addEventListener('click', () => {
  if (state.page <= 1 || state.loading) return;

  state.page -= 1;
  loadProducts();

  document.getElementById('products').scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
});

els.nextBtn.addEventListener('click', () => {
  if (!state.hasNext || state.loading) return;

  state.page += 1;
  loadProducts();

  document.getElementById('products').scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
});

checkHealth();
loadProducts();