# GitHub handoff / d3bb56c

使用這一包，完整 commit：d3bb56c6e1d72bc505f256facfb77f11b6a5de7a。本次尚未連接或推送 GitHub。

1. 先讀 READ_FIRST.md 與 REVIEW_CHECKLIST.md。最新兩項是完整 Positionality、移除 Revisiting my reading。
2. 向 Vanessa 取得目標 repository 與部署目的；檢查現有內容後再匯入，不覆寫未知變更。
3. 靜態網站根目錄是 dist/，不需要 npm 安裝或 build。GitHub Pages 應部署 dist/ 的內容。
4. .openai/hosting.json 是既有 Sites 設定，不是 GitHub Pages 工作流程。本包沒有 .git、remote、token 或登入資料。
5. 既有 Sites 為 owner-only。GitHub repository 與 Pages 的可見性另行決定，不假定授權公開；移往靜態主機不會帶走 Sites 的存取保護。
6. 不搬移或清除 Vanessa 的瀏覽器印章。印章屬於各瀏覽器 origin 的 localStorage，換網址不會自動跟著搬。
7. 保留研究原文、段落與界線。清冊差額及 draft 文案已列在檢查清單，不自行補齊或改寫。
8. 匯入後執行 tools/check-*.mjs，並以 HTTP server 檢查首頁、導覽、Meet Vanessa、路線、反思與圖片路徑。

本機預覽：python3 -m http.server 8000 --directory dist
