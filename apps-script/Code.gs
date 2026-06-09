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

function doGet(e) {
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

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
