# Google Sheet 與 Apps Script 設定

本專案用 Google Sheet 當作測試訂單資料表，Google Apps Script 當作簡易 API。

## 建立 Orders 工作表

1. 到 Google Drive 建立新的 Google Sheet。
2. 將工作表名稱改成：

```text
Orders
```

3. 第一列建立以下欄位，順序不要改：

```text
created_at
order_no
order_type
customer_name
customer_phone
pickup_time
items_json
total_amount
note
status
```

## 欄位說明

| 欄位 | 說明 |
| --- | --- |
| `created_at` | Apps Script 寫入資料時的時間 |
| `order_no` | 前端產生的訂單編號 |
| `order_type` | `dine_in` 或 `takeout` |
| `customer_name` | 顧客姓名 |
| `customer_phone` | 顧客電話 |
| `pickup_time` | 預計取餐時間 |
| `items_json` | 完整購物車 JSON 字串 |
| `total_amount` | 總金額 |
| `note` | 訂單備註 |
| `status` | 預設 `new` |

`items_json` 會包含商品名稱、數量、尺寸、怪異程度、單價、小計與備註。

## 建立菜單工作表

Apps Script 會自動建立並初始化以下兩個工作表：

```text
MenuCategories
MenuItems
```

如果你想手動建立，請照下列欄位順序。

### MenuCategories 欄位

| 欄位 | 說明 |
| --- | --- |
| `name` | 分類名稱，例如 `怪奇生日蛋糕` |
| `sort_order` | 排序數字，越小越前面 |
| `enabled` | `TRUE` 或空白代表顯示，`FALSE` 代表隱藏 |

### MenuItems 欄位

| 欄位 | 說明 |
| --- | --- |
| `id` | 商品唯一代號，只用英文、數字、連字號，例如 `eyeball-strawberry-cake` |
| `category` | 商品分類，需對應 `MenuCategories.name` |
| `name` | 商品名稱 |
| `price` | 基本價格，填數字 |
| `description` | 商品描述 |
| `image` | 商品圖片路徑，例如 `images/cakes/eyeball-strawberry-cake.svg` |
| `alt` | 圖片替代文字 |
| `enabled` | `TRUE` 或空白代表上架，`FALSE` 代表下架 |
| `sort_order` | 排序數字，越小越前面 |

網站進入菜單頁時會讀取 `MenuCategories` 和 `MenuItems`。讀取失敗時，前端會暫時顯示內建示範菜單，避免網站壞掉。

## 貼上 Apps Script

1. 在 Google Sheet 上方選單點 `Extensions > Apps Script`。
2. 開啟 Apps Script 編輯器。
3. 刪除預設程式碼。
4. 貼上本專案的 `apps-script/Code.gs`。
5. 按儲存。

## 部署 Web App

1. 點 Apps Script 編輯器右上角 `Deploy > New deployment`。
2. `Select type` 選 `Web app`。
3. `Execute as` 選 `Me`。
4. `Who has access` 選 `Anyone`。
5. 點 `Deploy`。
6. 依畫面授權。
7. 複製 Web App URL。

請只複製 Web App URL，不要複製 Apps Script 編輯器網址。

## 填入前端

打開 `app.js`，把第一行的 placeholder 換成 Web App URL：

```js
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/你的部署ID/exec';
```

## 測試 API 是否正常

把 Web App URL 貼到瀏覽器網址列，如果看到類似內容，代表 `doGet` 正常：

```json
{
  "ok": true,
  "message": "Odd Cake Lab order API is running"
}
```

## 注意事項

- 如果前端顯示已送出，但 Sheet 沒有新增資料，請先確認 Web App URL 是否填對。
- Apps Script 更新程式碼後，通常需要重新部署新版本，或編輯既有 deployment。
- `Who has access` 必須允許外部呼叫；測試建議選 `Anyone`。
- 此方案是測試用途，不適合大量正式訂單。
