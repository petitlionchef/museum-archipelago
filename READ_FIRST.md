# Museum Archipelago — source handoff / 2026-12-09

Source commit: `d3bb56c6e1d72bc505f256facfb77f11b6a5de7a`
Published URL: https://museum-vanessa-figure-study.vanessatw.chatgpt.site
This archive is a snapshot for Claude review and later local GitHub setup. This snapshot includes the navigation and animation fixes following review of 7e80fff.

## 先讀這裡

- `dist/index.html` 是目前網站入口；完整靜態網站在 `dist/`。
- 程式、資料與圖片主要在 `dist/map/`；Three.js 已包含於 `dist/vendor/`。
- 所有 Git 追蹤檔案原樣打包，另附未追蹤的原始 Blender 專案 `source-assets/Vanessa.blend`，方便後續維護。
- 沒有附上 `.git` 歷史、Git remote、登入資訊、憑證、瀏覽器儲存或使用者蓋的章。
- `.openai/hosting.json` 是現行 Sites 的部署設定，只有站台識別與靜態目錄設定。它不是 GitHub Pages 設定。
- `SOURCE_MANIFEST.json` 列出檔案 SHA-256。新增的兩份交接說明與 manifest 不屬於原發布 commit。

## 本機看網站

需要 HTTP server，請不要雙擊 HTML。從解壓後的 `Museum_Archipelago` 資料夾執行：

```sh
python3 -m http.server 8000 --directory dist
```

開啟 http://localhost:8000/ 。網站不需要 npm 安裝或建置。

現有程式檢查以 Node.js 24 執行過；可在專案根目錄執行：

```sh
node tools/check-reading-guide.mjs
node tools/check-reflection-pages.mjs
node tools/check-reading-routes.mjs
node tools/check-page-top.mjs
```

`tools/check-page-top.mjs` 是 UI 邏輯模擬檢查，不等於真實瀏覽器的每頁操作驗證。其他 `tools/check-*.mjs` 可依改動範圍選用。
Blender／幾何匯出工具不是執行網站的必要步驟。

## 主要檔案

| 檔案 | 功能 |
|---|---|
| `dist/index.html` | 目前入口、導覽列、歡迎／Guide 對話框 |
| `dist/map/app.js` | 3D 場景、鏡頭、船、標籤與導覽選取 |
| `dist/map/ui.js` | 閱讀面板、換頁、回頂、Index、七步首次導覽 |
| `dist/map/reading-guide.js` | 之後按 Guide 的閱讀地圖與下一步判斷 |
| `dist/map/guide-lighting.js` | 夜景與局部發光 |
| `dist/map/style.css` | 全站與導覽樣式 |
| `dist/map/materials.js` | 21 張材料卡、引文、圖片與來源 |
| `dist/map/reading-content.js` | 10 個共同閱讀區、分析、Discussion 與書目 |
| `dist/map/findings.js` | 四個形象與 3／3／2／2 站路線 |
| `dist/map/research-content.js` | 研究說明、分類及研究者位置 |
| `dist/map/records.js` | 清冊頁面紀錄 |
| `dist/map/reflection.js` | 六張蓋章卡、回看頁、獨立收束頁；文字集中於檔案前段 |
| `dist/map/reflection-scene.js` | 反思動畫、單一時鐘、CUES |
| `dist/map/reflection.css` | 反思桌與動畫疊字樣式 |
| `dist/map/materials/originals/` | 三張補圖原始 JPG |

## 給之後本機接 GitHub 的對話

1. 先讀 `REVIEW_CHECKLIST.md`，確認使用者帶回的 Claude 修正是否已套用；不要拿更早版本覆蓋目前檔案。
2. 使用者會另外指定 GitHub repository 與部署方式。這包沒有預設 GitHub remote；本次尚未連接或推送 GitHub。
3. 先保留一份原始解壓副本，再在目標 repository 中匯入。已有 repository 時先檢查現況，不覆寫既有檔案或改變權限。
4. 網站服務根目錄是 `dist/`。若使用 GitHub Pages，可用工作流程發布 `dist/`；本包未新增該工作流程。
5. GitHub repository 同步與網站部署是兩件事；現行 Sites 的登入與訪客權限由平台管理，不在靜態程式中。
6. 保留目前原文與研究界線。功能、樣式和文字改動分別記錄；不要為排版自行縮寫已核對的分析。
