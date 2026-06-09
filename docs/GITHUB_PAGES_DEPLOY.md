# GitHub Pages 部署教學

本專案是純靜態網站，可直接部署到 GitHub Pages，不需要 build。

## 建立 GitHub repository

1. 到 GitHub 建立新的 public repository。
2. repo 名稱可以使用：

```text
odd-cake-lab-github-pages
```

3. 將本專案 push 到 GitHub。

如果使用 GitHub CLI，可在專案根目錄執行：

```bash
git init
git add .
git commit -m "Initial static Odd Cake Lab site"
gh repo create ArmaLin/odd-cake-lab-github-pages --public --source=. --remote=origin --push
```

## 啟用 GitHub Pages

1. 進入 GitHub repo。
2. 點 `Settings`。
3. 左側點 `Pages`。
4. Source 選 `Deploy from a branch`。
5. Branch 選 `main`。
6. Folder 選 `/ root`。
7. 點 `Save`。
8. 等待 GitHub Pages 發佈。

網站網址通常是：

```text
https://你的帳號.github.io/你的repo名稱/
```

例如：

```text
https://ArmaLin.github.io/odd-cake-lab-github-pages/
```

## 更新網站

修改 `index.html`、`styles.css`、`app.js` 或 SVG 後，commit 並 push 到 `main`：

```bash
git add .
git commit -m "Update site"
git push
```

GitHub Pages 會自動重新發布。

## 注意事項

- GitHub Pages 不會執行 Node.js server。
- 不需要 `npm install`。
- 不需要 `package.json`。
- `apps-script/Code.gs` 只是給你複製到 Google Apps Script 使用，不會在 GitHub Pages 上執行。
- 若 `app.js` 尚未填入 Google Apps Script Web App URL，送出訂單時會提示尚未設定 URL。
