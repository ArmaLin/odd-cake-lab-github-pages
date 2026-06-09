# 怪蛋糕研究所 Odd Cake Lab

怪蛋糕研究所是一個測試用的怪奇蛋糕點餐網站。它可以瀏覽菜單、選擇內用或外帶、加入購物車、填寫訂單資料，並把測試訂單送到 Google Apps Script，再寫入 Google Sheet。

這不是正式營運網站，也沒有串接金流。所有付款文案都以測試用途與櫃檯結帳為準。

## 使用架構

- 前端：純 HTML / CSS / JavaScript
- 部署：GitHub Pages
- 簡易後端：Google Apps Script Web App
- 訂單資料：Google Sheet 的 `Orders` 工作表
- 菜單資料：Google Sheet 的 `MenuCategories`、`MenuItems` 工作表
- 不需要：npm install、build、Node.js server、Vercel、Supabase、Python、FastAPI、Cloudflare

## 專案檔案

```text
/
├── index.html
├── styles.css
├── app.js
├── images/cakes/*.svg
├── apps-script/Code.gs
└── docs/
```

## 如何本機預覽

最簡單方式：

1. 在 Finder 打開此資料夾。
2. 直接雙擊 `index.html`。
3. 瀏覽器會開啟測試網站。

也可以用 VS Code Live Server 預覽，但不是必要。這個專案不需要 `npm install`，也不需要 `package.json`。

## 如何建立 Google Sheet

1. 到 Google Drive 建立一份 Google Sheet。
2. 將其中一個工作表命名為 `Orders`。
3. 第一列建立欄位：

```text
created_at, order_no, order_type, customer_name, customer_phone, pickup_time, items_json, total_amount, note, status
```

欄位說明請看 [docs/GOOGLE_SHEET_SETUP.md](docs/GOOGLE_SHEET_SETUP.md)。

`MenuCategories` 與 `MenuItems` 不必先手動建立。Apps Script 第一次收到 `?action=menu` 讀菜單請求時，會自動建立這兩個工作表並填入 6 筆示範商品。

## 如何從 Google Sheet 新增菜單商品

1. 打開 Google Sheet。
2. 到 `MenuCategories` 工作表新增分類，欄位是 `name`、`sort_order`、`enabled`。
3. 到 `MenuItems` 工作表新增商品，欄位是 `id`、`category`、`name`、`price`、`description`、`image`、`alt`、`enabled`、`sort_order`。
4. `category` 要對應 `MenuCategories.name`；`price` 填數字；`enabled` 填 `TRUE` 或留空代表上架，填 `FALSE` 代表下架。
5. 回網站菜單頁按 `重新整理菜單`，或重新整理網頁。

`image` 可以先填現有 SVG 路徑，例如：

```text
images/cakes/eyeball-strawberry-cake.svg
```

## 如何貼上 Apps Script Code.gs

1. 在 Google Sheet 上方選單點 `Extensions > Apps Script`。
2. 刪除預設程式碼。
3. 複製本專案的 `apps-script/Code.gs` 全部內容。
4. 貼到 Apps Script 編輯器。
5. 按儲存。

## 如何部署 Apps Script Web App

1. 在 Apps Script 編輯器點 `Deploy > New deployment`。
2. Type 選 `Web app`。
3. Execute as 選 `Me`。
4. Who has access 選 `Anyone`。
5. 點 `Deploy`。
6. 依畫面提示授權。
7. 複製產生的 Web App URL。

注意：請複製 Web App URL，不要把 Apps Script 編輯頁網址貼到 repo。

## 如何把 Web App URL 填回 app.js

打開 `app.js`，找到第一行：

```js
const GAS_WEB_APP_URL = 'PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE';
```

把字串換成 Apps Script 部署後得到的 Web App URL，例如：

```js
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/你的部署ID/exec';
```

如果尚未設定 URL，送出訂單時會顯示：

```text
尚未設定 Google Apps Script Web App URL
```

## 如何部署 GitHub Pages

1. 建立一個 public GitHub repository。
2. 將本專案 push 到 repo。
3. 到 GitHub repo 的 `Settings > Pages`。
4. Source 選 `Deploy from a branch`。
5. Branch 選 `main`。
6. Folder 選 `/ root`。
7. 儲存後等待 GitHub Pages 發佈。

網址通常會是：

```text
https://你的帳號.github.io/你的repo名稱/
```

更完整步驟請看 [docs/GITHUB_PAGES_DEPLOY.md](docs/GITHUB_PAGES_DEPLOY.md)。

## 如何測試下單

1. 確認 `app.js` 已填入 `GAS_WEB_APP_URL`。
2. 打開 GitHub Pages 網站或本機 `index.html`。
3. 點 `開始點餐`。
4. 選擇 `內用` 或 `外帶`。
5. 加入任一商品到購物車。
6. 進入購物車，填姓名、電話、取餐時間與備註。
7. 點 `送出訂單`。
8. 回到 Google Sheet，確認 `Orders` 工作表新增一列。

## no-cors 限制

GitHub Pages 是靜態網站，直接呼叫 Google Apps Script Web App 時可能遇到 CORS。為了讓測試站最穩定，本專案用：

```js
fetch(GAS_WEB_APP_URL, {
  method: 'POST',
  mode: 'no-cors',
  headers: {
    'Content-Type': 'text/plain;charset=utf-8'
  },
  body: JSON.stringify(payload)
});
```

`no-cors` 模式下，瀏覽器無法讀取 Apps Script 真正回傳內容。因此前端送出後會顯示「訂單已送出，請至 Google Sheet 確認」。真正是否寫入成功，要以 Google Sheet 是否新增資料列為準。

## 方案限制

- GitHub Pages 只能放靜態網站，不能跑後端 server。
- Google Sheet 是簡易資料表，不是正式 database。
- 前端會計算金額，適合測試，不適合正式收款或正式訂單。
- `no-cors` 模式下無法在前端讀取 Apps Script 的成功或錯誤回應。
- Web App URL 放在 `app.js` 中可用於測試，但不要把私人 Google 帳號資料或 Apps Script 編輯連結寫入 repo。
- 正式營運建議改用 Vercel + Supabase 或其他正式後端資料庫。
