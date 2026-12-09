# Museum Archipelago — About and References update / 2026-12-09

本包基底：d3bb56c + 已部署的 Museum_Archipelago_References_Update_2026-12-09.zip。
快照：About 概念基礎、理論架構說明、四筆學術書目、Marbles 顯示名稱。
這次修改尚未提交 GitHub 或部署，由 Claude 合併部署。

先讀 ABOUT_REFERENCES_DEPLOY_HANDOFF.md。保留 GitHub repo 現有工作流程、README、可見性與其他遠端更新；不要重建 repo。

## 結構與使用

- 完整靜態網站在 dist/；入口 dist/index.html。Three.js 在 dist/vendor/。
- 本機：python3 -m http.server 8000 --directory dist，然後開 http://localhost:8000/ 。不需 npm 安裝或建置；不要雙擊 HTML。
- tools/check-*.mjs 為 Node 檢查，不是網站執行依賴。
- source-assets/Vanessa.blend 是原始模型；僅發布 dist/。
- 不含 .git、remote、token、登入資料或使用者瀏覽器印章。
- SOURCE_MANIFEST.json 是此快照的原始碼與模型 SHA-256 清單；交接文件、patch 與清單本身不列為網站原始檔案。
- 本輪未做瀏覽器視覺驗證。已核對文字不要自行縮寫。
