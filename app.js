const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxoVLY0RjX1wWIHpUtt2W8pQPEBl2QFsOVviDc3nqnAsavveYv2RkQHKwrfUkPtkP9Khg/exec';

const fallbackMenuCategories = ['怪奇生日蛋糕', '外星甜點', '迷你怪蛋糕'];

const fallbackMenuItems = [
  {
    id: 'eyeball-strawberry-cake',
    category: '怪奇生日蛋糕',
    name: '眼球草莓奶油蛋糕',
    price: 880,
    description: '草莓奶油蛋糕，上面有可愛眼球造型糖霜。',
    image: 'images/cakes/eyeball-strawberry-cake.svg',
    alt: '粉紅草莓奶油蛋糕，上方有可愛眼球糖霜裝飾'
  },
  {
    id: 'octopus-chocolate-cake',
    category: '怪奇生日蛋糕',
    name: '章魚觸手巧克力蛋糕',
    price: 980,
    description: '濃厚巧克力蛋糕，搭配 Q 版章魚觸手裝飾。',
    image: 'images/cakes/octopus-chocolate-cake.svg',
    alt: '巧克力蛋糕周圍有可愛章魚觸手造型裝飾'
  },
  {
    id: 'alien-matcha-cake',
    category: '外星甜點',
    name: '外星隕石抹茶蛋糕',
    price: 760,
    description: '抹茶蛋糕加上隕石糖片與外星小怪物裝飾。',
    image: 'images/cakes/alien-matcha-cake.svg',
    alt: '綠色抹茶蛋糕，有隕石糖片和外星小怪物裝飾'
  },
  {
    id: 'ufo-pudding-cake',
    category: '外星甜點',
    name: '幽浮布丁蛋糕',
    price: 690,
    description: '布丁蛋糕搭配幽浮造型糖片，口感滑順。',
    image: 'images/cakes/ufo-pudding-cake.svg',
    alt: '黃色布丁蛋糕，上方有幽浮造型糖片'
  },
  {
    id: 'monster-mouth-rainbow-cake',
    category: '迷你怪蛋糕',
    name: '怪獸嘴巴彩虹蛋糕',
    price: 320,
    description: '彩虹蛋糕做成怪獸嘴巴造型，小巧但吸睛。',
    image: 'images/cakes/monster-mouth-rainbow-cake.svg',
    alt: '彩虹迷你蛋糕做成可愛怪獸嘴巴造型'
  },
  {
    id: 'skull-lemon-tart-cake',
    category: '迷你怪蛋糕',
    name: '骷髏檸檬塔蛋糕',
    price: 280,
    description: '酸甜檸檬塔，上面有可愛骷髏糖霜。',
    image: 'images/cakes/skull-lemon-tart-cake.svg',
    alt: '黃色檸檬塔，上方有可愛骷髏糖霜裝飾'
  }
];

let menuCategories = [...fallbackMenuCategories];
let menuItems = [...fallbackMenuItems];
let menuLoadState = 'idle';
let menuLoadMessage = '目前顯示內建示範菜單';

const sizeOptions = [
  { label: '4吋', add: 0 },
  { label: '6吋', add: 300 },
  { label: '8吋', add: 600 }
];

const weirdOptions = [
  { label: '微怪', add: 0 },
  { label: '普通怪', add: 0 },
  { label: '超怪', add: 100 }
];

const app = document.querySelector('#app');
const modalRoot = document.querySelector('#modal-root');
const cartCount = document.querySelector('#cart-count');

let cart = readJson('oddCakeLabCart', []);
let orderType = localStorage.getItem('oddCakeLabOrderType') || '';
let currentCategory = menuCategories[0];
let currentView = 'home';
let modalState = null;
let lastOrder = readJson('oddCakeLabLastOrder', null);

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn(`Cannot read ${key}`, error);
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatPrice(value) {
  return `NT$${Number(value || 0).toLocaleString('zh-TW')}`;
}

function getOptionAdd(options, label) {
  return options.find((option) => option.label === label)?.add || 0;
}

function getUnitPrice(product, size, weirdLevel) {
  return product.price + getOptionAdd(sizeOptions, size) + getOptionAdd(weirdOptions, weirdLevel);
}

function updateCartCount() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = String(totalQuantity);
}

function saveCart() {
  writeJson('oddCakeLabCart', cart);
  updateCartCount();
}

function setOrderType(value) {
  orderType = value;
  localStorage.setItem('oddCakeLabOrderType', value);
}

function getOrderTypeLabel(value) {
  if (value === 'dine_in') return '內用';
  if (value === 'takeout') return '外帶';
  return '未選擇';
}

function render() {
  updateCartCount();
  closeModal();

  if (currentView === 'start') {
    renderStart();
    return;
  }

  if (currentView === 'menu') {
    renderMenu();
    return;
  }

  if (currentView === 'cart') {
    renderCart();
    return;
  }

  if (currentView === 'complete') {
    renderComplete();
    return;
  }

  renderHome();
}

function renderHome() {
  app.innerHTML = `
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-copy">
        <h1 id="home-title">怪蛋糕研究所</h1>
        <p>奇怪但好吃的造型蛋糕。今日現做、怪奇造型，這裡是測試用點餐網站。</p>
        <div class="hero-actions">
          <button class="button button-primary" type="button" data-action="start-order">開始點餐</button>
          <button class="button button-secondary" type="button" data-action="go-menu">先看菜單</button>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="hero-cake"></div>
        <div class="hero-note">此網站為測試用途，請勿真的付款</div>
      </div>
    </section>
    <ul class="feature-list" aria-label="網站特色">
      <li>今日現做</li>
      <li>怪奇造型</li>
      <li>測試用點餐網站</li>
    </ul>
  `;
}

function renderStart() {
  app.innerHTML = `
    <section aria-labelledby="start-title">
      <h1 class="page-title" id="start-title">請選擇取餐方式</h1>
      <p class="lead">選完後就可以進入菜單，商品會先加入本機購物車。</p>
      <div class="choice-grid">
        <button class="choice-button" type="button" data-action="choose-order-type" data-order-type="dine_in">
          <strong>內用</strong>
          <span>測試訂單會標記為內用，付款仍請至櫃檯。</span>
        </button>
        <button class="choice-button" type="button" data-action="choose-order-type" data-order-type="takeout">
          <strong>外帶</strong>
          <span>測試訂單會標記為外帶，可填寫預計取餐時間。</span>
        </button>
      </div>
      <div class="view-actions">
        <button class="button" type="button" data-action="go-home">返回首頁</button>
      </div>
    </section>
  `;
}

function renderMenu() {
  const products = menuItems.filter((item) => item.category === currentCategory);
  const menuStatusClass = menuLoadState === 'error' ? 'menu-source menu-source-error' : 'menu-source';
  app.innerHTML = `
    <section aria-labelledby="menu-title">
      <div class="menu-header">
        <h1 class="page-title" id="menu-title">怪奇蛋糕菜單</h1>
        <p class="lead">取餐方式：${escapeHtml(getOrderTypeLabel(orderType))}。點商品可選尺寸、怪異程度與備註。</p>
        <div class="${menuStatusClass}">
          <span>${escapeHtml(menuLoadMessage)}</span>
          <button class="button button-small" type="button" data-action="reload-menu">
            ${menuLoadState === 'loading' ? '讀取中...' : '重新整理菜單'}
          </button>
        </div>
      </div>

      <div class="tabs" role="tablist" aria-label="商品分類">
        ${menuCategories
          .map(
            (category) => `
              <button
                class="tab-button"
                type="button"
                role="tab"
                aria-selected="${category === currentCategory ? 'true' : 'false'}"
                data-action="switch-category"
                data-category="${escapeHtml(category)}"
              >${escapeHtml(category)}</button>
            `
          )
          .join('')}
      </div>

      <div class="product-grid">
        ${
          products.length
            ? products.map(renderProductCard).join('')
            : `
              <div class="empty-state">
                <h2>這個分類目前沒有上架商品</h2>
                <p>請到 Google Sheet 的 MenuItems 工作表新增商品，或切換其他分類。</p>
              </div>
            `
        }
      </div>

      <div class="view-actions">
        <button class="button" type="button" data-action="go-start">重選取餐方式</button>
        <button class="button button-primary" type="button" data-action="go-cart">查看購物車</button>
      </div>
    </section>
  `;
}

function renderProductCard(product) {
  return `
    <article class="product-card">
      <img class="product-card-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.alt)}" />
      <div class="product-card-body">
        <h2>${escapeHtml(product.name)}</h2>
        <p>${escapeHtml(product.description)}</p>
        <div class="price-row">
          <span class="price">${formatPrice(product.price)}</span>
          <button
            class="button button-small button-primary"
            type="button"
            data-action="open-product"
            data-product-id="${escapeHtml(product.id)}"
          >加入購物車</button>
        </div>
      </div>
    </article>
  `;
}

function renderCart(errorMessage = '') {
  const total = getCartTotal();
  app.innerHTML = `
    <section aria-labelledby="cart-title">
      <div class="cart-header">
        <h1 class="page-title" id="cart-title">購物車</h1>
        <p class="lead">請確認商品與取餐資料。這是測試網站，目前未串接金流。</p>
      </div>

      <div class="cart-layout">
        <div class="cart-list">
          ${
            cart.length
              ? cart.map(renderCartItem).join('')
              : `
                <div class="empty-state">
                  <h2>購物車目前是空的</h2>
                  <p>回到菜單挑一顆可愛又怪的蛋糕。</p>
                  <div class="view-actions">
                    <button class="button button-primary" type="button" data-action="go-menu">返回菜單</button>
                  </div>
                </div>
              `
          }
        </div>

        <form class="checkout-panel" id="checkout-form" novalidate>
          <h2>訂單資料</h2>
          <div class="form-grid">
            <label class="field">
              <span>取餐方式</span>
              <select name="orderType" required>
                <option value="">請選擇</option>
                <option value="dine_in" ${orderType === 'dine_in' ? 'selected' : ''}>內用</option>
                <option value="takeout" ${orderType === 'takeout' ? 'selected' : ''}>外帶</option>
              </select>
            </label>
            <label class="field">
              <span>姓名</span>
              <input name="customerName" autocomplete="name" required placeholder="王小明" />
            </label>
            <label class="field">
              <span>電話</span>
              <input name="customerPhone" inputmode="tel" autocomplete="tel" required placeholder="0912345678" />
            </label>
            <label class="field">
              <span>取餐時間</span>
              <input name="pickupTime" type="time" />
            </label>
            <label class="field">
              <span>備註</span>
              <textarea name="note" placeholder="例如：不要太甜、蠟燭另外放"></textarea>
            </label>
          </div>
          <div class="cart-total">
            <span>總金額</span>
            <strong>${formatPrice(total)}</strong>
          </div>
          <div class="checkout-footer">
            ${errorMessage ? `<div class="error-message" role="alert">${escapeHtml(errorMessage)}</div>` : ''}
            <button class="button button-primary" type="submit" ${cart.length ? '' : 'disabled'}>送出訂單</button>
            <button class="button" type="button" data-action="go-menu">返回菜單</button>
          </div>
        </form>
      </div>
    </section>
  `;
}

function showCheckoutError(message) {
  const footer = document.querySelector('.checkout-footer');
  if (!footer) return;

  let error = footer.querySelector('.error-message');
  if (!error) {
    error = document.createElement('div');
    error.className = 'error-message';
    error.setAttribute('role', 'alert');
    footer.prepend(error);
  }

  error.textContent = message;
}

function renderCartItem(item, index) {
  return `
    <article class="cart-item">
      <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt || item.name)}" />
      <div class="cart-item-main">
        <h2>${escapeHtml(item.name)}</h2>
        <p>${escapeHtml(item.options.size)} / ${escapeHtml(item.options.weirdLevel)}${item.options.note ? ` / ${escapeHtml(item.options.note)}` : ''}</p>
        <div class="cart-item-actions">
          <div class="quantity-control" aria-label="${escapeHtml(item.name)} 數量">
            <button class="button-icon" type="button" data-action="decrease-cart-item" data-index="${index}" aria-label="減少數量">-</button>
            <span class="quantity-value">${item.quantity}</span>
            <button class="button-icon" type="button" data-action="increase-cart-item" data-index="${index}" aria-label="增加數量">+</button>
          </div>
          <button class="button button-small button-danger" type="button" data-action="remove-cart-item" data-index="${index}">刪除商品</button>
        </div>
        <div class="price-row">
          <span>單價 ${formatPrice(item.unitPrice)}</span>
          <strong>${formatPrice(item.subtotal)}</strong>
        </div>
      </div>
    </article>
  `;
}

function renderComplete() {
  if (!lastOrder) {
    currentView = 'home';
    renderHome();
    return;
  }

  app.innerHTML = `
    <section class="complete-panel" aria-labelledby="complete-title">
      <h1 id="complete-title">訂單已送出</h1>
      <p class="success-message">訂單已送出，請至 Google Sheet 確認。</p>
      <dl class="complete-details">
        <div>
          <dt>訂單編號</dt>
          <dd>${escapeHtml(lastOrder.orderNo)}</dd>
        </div>
        <div>
          <dt>總金額</dt>
          <dd>${formatPrice(lastOrder.totalAmount)}</dd>
        </div>
        <div>
          <dt>取餐方式</dt>
          <dd>${escapeHtml(getOrderTypeLabel(lastOrder.orderType))}</dd>
        </div>
      </dl>
      <div class="notice">
        這是測試網站，請勿真的付款。請至櫃檯結帳，此網站目前未串接金流。
      </div>
      <div class="view-actions">
        <button class="button button-primary" type="button" data-action="go-home">返回首頁</button>
        <button class="button" type="button" data-action="go-menu">再看菜單</button>
      </div>
    </section>
  `;
}

function openProduct(productId) {
  const product = menuItems.find((item) => item.id === productId);
  if (!product) return;

  modalState = {
    product,
    quantity: 1
  };

  modalRoot.hidden = false;
  modalRoot.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-header">
        <button class="button-icon" type="button" data-action="close-modal" aria-label="關閉商品視窗">×</button>
      </div>
      <div class="modal-content">
        <img class="modal-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.alt)}" />
        <div class="modal-body">
          <div>
            <h2 class="modal-title" id="modal-title">${escapeHtml(product.name)}</h2>
            <p>${escapeHtml(product.description)}</p>
            <p class="price">基本價格 ${formatPrice(product.price)}</p>
          </div>

          <fieldset class="option-group">
            <legend>尺寸</legend>
            <div class="option-row">
              ${sizeOptions
                .map(
                  (option, index) => `
                    <label>
                      <input type="radio" name="size" value="${escapeHtml(option.label)}" ${index === 0 ? 'checked' : ''} />
                      <span>${escapeHtml(option.label)}${option.add ? ` +${option.add}` : ''}</span>
                    </label>
                  `
                )
                .join('')}
            </div>
          </fieldset>

          <fieldset class="option-group">
            <legend>怪異程度</legend>
            <div class="option-row">
              ${weirdOptions
                .map(
                  (option, index) => `
                    <label>
                      <input type="radio" name="weirdLevel" value="${escapeHtml(option.label)}" ${index === 0 ? 'checked' : ''} />
                      <span>${escapeHtml(option.label)}${option.add ? ` +${option.add}` : ''}</span>
                    </label>
                  `
                )
                .join('')}
            </div>
          </fieldset>

          <label class="field">
            <span>商品備註</span>
            <textarea name="itemNote" placeholder="例如：寫生日快樂、眼球多一點"></textarea>
          </label>

          <div class="quantity-control" aria-label="商品數量">
            <button class="button-icon" type="button" data-action="modal-decrease" aria-label="減少數量">-</button>
            <span class="quantity-value" id="modal-quantity">1</span>
            <button class="button-icon" type="button" data-action="modal-increase" aria-label="增加數量">+</button>
          </div>

          <div class="modal-total">
            <span>小計</span>
            <strong id="modal-total">${formatPrice(product.price)}</strong>
          </div>

          <button class="button button-primary" type="button" data-action="add-current-product">加入購物車</button>
        </div>
      </div>
    </div>
  `;

  modalRoot.querySelector('.modal-card').focus();
  refreshModalTotal();
}

function closeModal() {
  modalRoot.hidden = true;
  modalRoot.innerHTML = '';
  modalState = null;
}

function refreshModalTotal() {
  if (!modalState) return;

  const size = modalRoot.querySelector('input[name="size"]:checked')?.value || sizeOptions[0].label;
  const weirdLevel = modalRoot.querySelector('input[name="weirdLevel"]:checked')?.value || weirdOptions[0].label;
  const unitPrice = getUnitPrice(modalState.product, size, weirdLevel);
  const total = unitPrice * modalState.quantity;
  modalRoot.querySelector('#modal-quantity').textContent = String(modalState.quantity);
  modalRoot.querySelector('#modal-total').textContent = formatPrice(total);
}

function addCurrentProduct() {
  if (!modalState) return;

  const product = modalState.product;
  const size = modalRoot.querySelector('input[name="size"]:checked')?.value || sizeOptions[0].label;
  const weirdLevel = modalRoot.querySelector('input[name="weirdLevel"]:checked')?.value || weirdOptions[0].label;
  const note = modalRoot.querySelector('textarea[name="itemNote"]')?.value.trim() || '';
  const quantity = modalState.quantity;
  const unitPrice = getUnitPrice(product, size, weirdLevel);
  const newItem = {
    id: product.id,
    name: product.name,
    image: product.image,
    alt: product.alt,
    basePrice: product.price,
    unitPrice,
    quantity,
    options: {
      size,
      weirdLevel,
      note
    },
    subtotal: unitPrice * quantity
  };

  const existing = cart.find(
    (item) =>
      item.id === newItem.id &&
      item.options.size === newItem.options.size &&
      item.options.weirdLevel === newItem.options.weirdLevel &&
      item.options.note === newItem.options.note
  );

  if (existing) {
    existing.quantity += quantity;
    existing.subtotal = existing.quantity * existing.unitPrice;
  } else {
    cart.push(newItem);
  }

  saveCart();
  closeModal();
  currentView = 'menu';
  renderMenu();
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.subtotal, 0);
}

function changeCartItemQuantity(index, delta) {
  const item = cart[index];
  if (!item) return;
  item.quantity = Math.max(1, item.quantity + delta);
  item.subtotal = item.quantity * item.unitPrice;
  saveCart();
  renderCart();
}

function removeCartItem(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function generateOrderNo() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  const timestamp = [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds())
  ].join('');
  const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  return `OC${timestamp}${random}`;
}

function isGasUrlConfigured() {
  return GAS_WEB_APP_URL && !GAS_WEB_APP_URL.includes('PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE');
}

function getMenuApiUrl() {
  const url = new URL(GAS_WEB_APP_URL);
  url.searchParams.set('action', 'menu');
  url.searchParams.set('t', String(Date.now()));
  return url.toString();
}

function fetchMenuWithJsonp() {
  return new Promise((resolve, reject) => {
    const callbackName = `oddCakeMenuCallback${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const script = document.createElement('script');
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error('讀取 Google Sheet 菜單逾時'));
    }, 10000);

    function cleanup() {
      window.clearTimeout(timeout);
      delete window[callbackName];
      script.remove();
    }

    window[callbackName] = (payload) => {
      cleanup();
      resolve(payload);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('無法載入 Google Sheet 菜單'));
    };

    const url = new URL(getMenuApiUrl());
    url.searchParams.set('callback', callbackName);
    script.src = url.toString();
    document.body.appendChild(script);
  });
}

function normalizeCategoryList(categories) {
  if (!Array.isArray(categories)) return [];

  return categories
    .map((category) => String(category || '').trim())
    .filter(Boolean);
}

function normalizeMenuItem(item) {
  const id = String(item?.id || '').trim();
  const category = String(item?.category || '').trim();
  const name = String(item?.name || '').trim();
  const price = Number(item?.price);

  if (!id || !category || !name || !Number.isFinite(price) || price <= 0) {
    return null;
  }

  return {
    id,
    category,
    name,
    price,
    description: String(item?.description || '').trim(),
    image: String(item?.image || 'images/cakes/monster-mouth-rainbow-cake.svg').trim(),
    alt: String(item?.alt || name).trim()
  };
}

async function loadMenuFromSheet({ force = false } = {}) {
  if (!isGasUrlConfigured()) {
    menuLoadState = 'error';
    menuLoadMessage = '尚未設定 Google Apps Script Web App URL，目前顯示內建示範菜單';
    return;
  }

  if (menuLoadState === 'loading' && !force) return;

  menuLoadState = 'loading';
  menuLoadMessage = '正在從 Google Sheet 讀取菜單...';
  if (currentView === 'menu') renderMenu();

  try {
    const payload = await fetchMenuWithJsonp();

    if (!payload.ok) {
      throw new Error(payload.error || '菜單 API 回傳失敗');
    }

    const loadedCategories = normalizeCategoryList(payload.categories);
    const loadedItems = Array.isArray(payload.items)
      ? payload.items.map(normalizeMenuItem).filter(Boolean)
      : [];

    if (!loadedCategories.length || !loadedItems.length) {
      throw new Error('Google Sheet 菜單沒有可上架商品');
    }

    const categoriesWithProducts = [...loadedCategories];
    loadedItems.forEach((item) => {
      if (!categoriesWithProducts.includes(item.category)) {
        categoriesWithProducts.push(item.category);
      }
    });

    menuCategories = categoriesWithProducts;
    menuItems = loadedItems;
    if (!menuCategories.includes(currentCategory)) {
      currentCategory = menuCategories[0];
    }

    menuLoadState = 'loaded';
    menuLoadMessage = '菜單已從 Google Sheet 載入';
  } catch (error) {
    console.warn('Cannot load menu from Google Sheet', error);
    menuCategories = [...fallbackMenuCategories];
    menuItems = [...fallbackMenuItems];
    if (!menuCategories.includes(currentCategory)) {
      currentCategory = menuCategories[0];
    }
    menuLoadState = 'error';
    menuLoadMessage = '讀不到 Google Sheet 菜單，目前顯示內建示範菜單';
  }

  if (currentView === 'menu') renderMenu();
}

async function submitOrder(event) {
  event.preventDefault();

  if (!cart.length) {
    renderCart('購物車目前是空的');
    return;
  }

  const form = event.target;
  const formData = new FormData(form);
  const selectedOrderType = String(formData.get('orderType') || '').trim();
  const customerName = String(formData.get('customerName') || '').trim();
  const customerPhone = String(formData.get('customerPhone') || '').trim();
  const pickupTime = String(formData.get('pickupTime') || '').trim();
  const note = String(formData.get('note') || '').trim();

  if (!selectedOrderType) {
    showCheckoutError('請選擇取餐方式');
    return;
  }

  if (!customerName) {
    showCheckoutError('請填寫姓名');
    return;
  }

  if (!customerPhone) {
    showCheckoutError('請填寫電話');
    return;
  }

  if (!isGasUrlConfigured()) {
    showCheckoutError('尚未設定 Google Apps Script Web App URL');
    return;
  }

  setOrderType(selectedOrderType);

  const payload = {
    orderNo: generateOrderNo(),
    orderType: selectedOrderType,
    customerName,
    customerPhone,
    pickupTime,
    items: cart,
    totalAmount: getCartTotal(),
    note
  };

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = '送出中...';

  try {
    await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });

    lastOrder = {
      orderNo: payload.orderNo,
      orderType: payload.orderType,
      totalAmount: payload.totalAmount
    };
    writeJson('oddCakeLabLastOrder', lastOrder);
    cart = [];
    saveCart();
    currentView = 'complete';
    renderComplete();
  } catch (error) {
    console.error(error);
    submitButton.disabled = false;
    submitButton.textContent = '送出訂單';
    showCheckoutError('送出失敗，請檢查 Google Apps Script Web App URL 或網路狀態');
  }
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-action]');
  if (!trigger) return;

  const { action } = trigger.dataset;

  if (action === 'go-home') {
    currentView = 'home';
    render();
  }

  if (action === 'start-order' || action === 'go-start') {
    currentView = 'start';
    render();
  }

  if (action === 'go-menu') {
    if (!orderType) {
      currentView = 'start';
    } else {
      currentView = 'menu';
    }
    render();
    if (currentView === 'menu') {
      loadMenuFromSheet();
    }
  }

  if (action === 'go-cart') {
    currentView = 'cart';
    render();
  }

  if (action === 'choose-order-type') {
    setOrderType(trigger.dataset.orderType);
    currentView = 'menu';
    render();
    loadMenuFromSheet();
  }

  if (action === 'switch-category') {
    currentCategory = trigger.dataset.category;
    renderMenu();
  }

  if (action === 'reload-menu') {
    loadMenuFromSheet({ force: true });
  }

  if (action === 'open-product') {
    openProduct(trigger.dataset.productId);
  }

  if (action === 'close-modal') {
    closeModal();
  }

  if (action === 'modal-increase') {
    modalState.quantity += 1;
    refreshModalTotal();
  }

  if (action === 'modal-decrease') {
    modalState.quantity = Math.max(1, modalState.quantity - 1);
    refreshModalTotal();
  }

  if (action === 'add-current-product') {
    addCurrentProduct();
  }

  if (action === 'increase-cart-item') {
    changeCartItemQuantity(Number(trigger.dataset.index), 1);
  }

  if (action === 'decrease-cart-item') {
    changeCartItemQuantity(Number(trigger.dataset.index), -1);
  }

  if (action === 'remove-cart-item') {
    removeCartItem(Number(trigger.dataset.index));
  }
});

modalRoot.addEventListener('change', (event) => {
  if (event.target.matches('input[name="size"], input[name="weirdLevel"]')) {
    refreshModalTotal();
  }
});

modalRoot.addEventListener('click', (event) => {
  if (event.target === modalRoot) {
    closeModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !modalRoot.hidden) {
    closeModal();
  }
});

app.addEventListener('submit', (event) => {
  if (event.target.matches('#checkout-form')) {
    submitOrder(event);
  }
});

render();
loadMenuFromSheet();
