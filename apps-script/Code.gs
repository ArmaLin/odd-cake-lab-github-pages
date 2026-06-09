const SHEET_NAME = 'Orders';
const ORDER_HEADERS = [
  'created_at',
  'order_no',
  'order_type',
  'customer_name',
  'customer_phone',
  'pickup_time',
  'items_json',
  'total_amount',
  'note',
  'status'
];
const MENU_CATEGORIES_SHEET_NAME = 'MenuCategories';
const MENU_ITEMS_SHEET_NAME = 'MenuItems';
const MENU_CATEGORY_HEADERS = ['name', 'sort_order', 'enabled'];
const MENU_ITEM_HEADERS = [
  'id',
  'category',
  'name',
  'price',
  'description',
  'image',
  'alt',
  'enabled',
  'sort_order'
];
const DEFAULT_MENU_CATEGORY_ROWS = [
  ['怪奇生日蛋糕', 10, true],
  ['外星甜點', 20, true],
  ['迷你怪蛋糕', 30, true]
];
const DEFAULT_MENU_ITEM_ROWS = [
  [
    'eyeball-strawberry-cake',
    '怪奇生日蛋糕',
    '眼球草莓奶油蛋糕',
    880,
    '草莓奶油蛋糕，上面有可愛眼球造型糖霜。',
    'images/cakes/eyeball-strawberry-cake.svg',
    '粉紅草莓奶油蛋糕，上方有可愛眼球糖霜裝飾',
    true,
    10
  ],
  [
    'octopus-chocolate-cake',
    '怪奇生日蛋糕',
    '章魚觸手巧克力蛋糕',
    980,
    '濃厚巧克力蛋糕，搭配 Q 版章魚觸手裝飾。',
    'images/cakes/octopus-chocolate-cake.svg',
    '巧克力蛋糕周圍有可愛章魚觸手造型裝飾',
    true,
    20
  ],
  [
    'alien-matcha-cake',
    '外星甜點',
    '外星隕石抹茶蛋糕',
    760,
    '抹茶蛋糕加上隕石糖片與外星小怪物裝飾。',
    'images/cakes/alien-matcha-cake.svg',
    '綠色抹茶蛋糕，有隕石糖片和外星小怪物裝飾',
    true,
    30
  ],
  [
    'ufo-pudding-cake',
    '外星甜點',
    '幽浮布丁蛋糕',
    690,
    '布丁蛋糕搭配幽浮造型糖片，口感滑順。',
    'images/cakes/ufo-pudding-cake.svg',
    '黃色布丁蛋糕，上方有幽浮造型糖片',
    true,
    40
  ],
  [
    'monster-mouth-rainbow-cake',
    '迷你怪蛋糕',
    '怪獸嘴巴彩虹蛋糕',
    320,
    '彩虹蛋糕做成怪獸嘴巴造型，小巧但吸睛。',
    'images/cakes/monster-mouth-rainbow-cake.svg',
    '彩虹迷你蛋糕做成可愛怪獸嘴巴造型',
    true,
    50
  ],
  [
    'skull-lemon-tart-cake',
    '迷你怪蛋糕',
    '骷髏檸檬塔蛋糕',
    280,
    '酸甜檸檬塔，上面有可愛骷髏糖霜。',
    'images/cakes/skull-lemon-tart-cake.svg',
    '黃色檸檬塔，上方有可愛骷髏糖霜裝飾',
    true,
    60
  ]
];

function doGet(e) {
  const action = e && e.parameter ? String(e.parameter.action || '') : '';

  if (action === 'menu') {
    return jsonResponse({
      ok: true,
      ...getMenuData()
    }, e.parameter.callback);
  }

  return jsonResponse({
    ok: true,
    message: 'Odd Cake Lab order API is running'
  });
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error('沒有收到訂單內容');
    }

    const payload = JSON.parse(e.postData.contents);
    validatePayload(payload);

    const sheet = getOrCreateOrdersSheet();
    sheet.appendRow([
      new Date(),
      payload.orderNo,
      payload.orderType || '',
      payload.customerName,
      payload.customerPhone,
      payload.pickupTime || '',
      JSON.stringify(payload.items),
      Number(payload.totalAmount),
      payload.note || '',
      'new'
    ]);

    return jsonResponse({
      ok: true,
      orderNo: payload.orderNo
    });
  } catch (error) {
    return jsonResponse({
      ok: false,
      error: error.message || String(error)
    });
  }
}

function validatePayload(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('訂單格式錯誤');
  }

  if (!String(payload.orderNo || '').trim()) {
    throw new Error('orderNo 不可空白');
  }

  if (!String(payload.customerName || '').trim()) {
    throw new Error('customerName 不可空白');
  }

  if (!String(payload.customerPhone || '').trim()) {
    throw new Error('customerPhone 不可空白');
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    throw new Error('items 必須是 array 且不可空');
  }

  if (!Number(payload.totalAmount) || Number(payload.totalAmount) <= 0) {
    throw new Error('totalAmount 必須大於 0');
  }
}

function getOrCreateOrdersSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error('找不到 Google Sheet，請從 Google Sheet 的 Extensions > Apps Script 建立專案');
  }

  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    const sheets = spreadsheet.getSheets();
    const firstSheet = sheets[0];
    const firstRow = firstSheet && firstSheet.getLastRow() > 0
      ? firstSheet.getRange(1, 1, 1, ORDER_HEADERS.length).getValues()[0]
      : [];
    const firstRowMatchesHeaders = ORDER_HEADERS.every(function(header, index) {
      return firstRow[index] === header;
    });

    if (sheets.length === 1 && firstSheet && (firstSheet.getLastRow() === 0 || firstRowMatchesHeaders)) {
      firstSheet.setName(SHEET_NAME);
      sheet = firstSheet;
    } else {
      sheet = spreadsheet.insertSheet(SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(ORDER_HEADERS);
  }

  return sheet;
}

function getMenuData() {
  const categorySheet = getOrCreateSheetWithHeaders(
    MENU_CATEGORIES_SHEET_NAME,
    MENU_CATEGORY_HEADERS,
    DEFAULT_MENU_CATEGORY_ROWS
  );
  const itemSheet = getOrCreateSheetWithHeaders(
    MENU_ITEMS_SHEET_NAME,
    MENU_ITEM_HEADERS,
    DEFAULT_MENU_ITEM_ROWS
  );
  const categories = readRowsAsObjects(categorySheet, MENU_CATEGORY_HEADERS)
    .map(function(row, index) {
      return {
        name: String(row.name || '').trim(),
        enabled: isEnabled(row.enabled),
        sortOrder: getSortOrder(row.sort_order, index)
      };
    })
    .filter(function(category) {
      return category.name && category.enabled;
    })
    .sort(function(a, b) {
      return a.sortOrder - b.sortOrder;
    })
    .map(function(category) {
      return category.name;
    });
  const categorySet = new Set(categories);
  const items = readRowsAsObjects(itemSheet, MENU_ITEM_HEADERS)
    .map(function(row, index) {
      const price = Number(row.price);
      const name = String(row.name || '').trim();
      return {
        id: String(row.id || '').trim(),
        category: String(row.category || '').trim(),
        name,
        price,
        description: String(row.description || '').trim(),
        image: String(row.image || 'images/cakes/monster-mouth-rainbow-cake.svg').trim(),
        alt: String(row.alt || name).trim(),
        enabled: isEnabled(row.enabled),
        sortOrder: getSortOrder(row.sort_order, index)
      };
    })
    .filter(function(item) {
      return item.id && item.category && item.name && item.price > 0 && item.enabled;
    })
    .sort(function(a, b) {
      return a.sortOrder - b.sortOrder;
    })
    .map(function(item) {
      if (!categorySet.has(item.category)) {
        categorySet.add(item.category);
        categories.push(item.category);
      }

      return {
        id: item.id,
        category: item.category,
        name: item.name,
        price: item.price,
        description: item.description,
        image: item.image,
        alt: item.alt
      };
    });

  return {
    categories,
    items
  };
}

function getOrCreateSheetWithHeaders(sheetName, headers, seedRows) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error('找不到 Google Sheet，請從 Google Sheet 的 Extensions > Apps Script 建立專案');
  }

  let sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  } else {
    const firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    const firstRowMatchesHeaders = headers.every(function(header, index) {
      return firstRow[index] === header;
    });

    if (!firstRowMatchesHeaders) {
      throw new Error(sheetName + ' 第一列欄位不正確，請確認欄位為：' + headers.join(', '));
    }
  }

  if (sheet.getLastRow() === 1 && seedRows && seedRows.length) {
    sheet.getRange(2, 1, seedRows.length, headers.length).setValues(seedRows);
  }

  return sheet;
}

function readRowsAsObjects(sheet, headers) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];

  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  return values.map(function(row) {
    const object = {};
    headers.forEach(function(header, index) {
      object[header] = row[index];
    });
    return object;
  });
}

function isEnabled(value) {
  const normalized = String(value || '').trim().toLowerCase();
  return ['true', 'yes', 'y', '1', '是', '上架', ''].includes(normalized);
}

function getSortOrder(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function jsonResponse(data, callback) {
  const json = JSON.stringify(data);
  const callbackName = String(callback || '').trim();

  if (callbackName && /^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callbackName)) {
    return ContentService
      .createTextOutput(callbackName + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}
