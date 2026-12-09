# Claude review checklist — 2026-12-09 / d3bb56c

## 最後兩項文字修改

- Meet Vanessa 改用完稿完整 Positionality Statement：六段、約 626 詞，按原文段落全部展開。
- 移除額外的 Revisiting my reading 段及 Climbing with an adult／Trying again later 兩個按鈕；原材料及清冊紀錄仍保留。
- 本包包含上述最新兩項，請勿以 783b4ec 或 7e80fff 舊包覆蓋。

## 本輪已修改

- Guide 閱讀地圖維持原樣。七步夜景導覽順序維持 About → Meet Vanessa → 館島 → 材料／探索者 → 燈塔 → Discussion → Reflection。
- 導覽中點 Open 閱讀會保留目前步驟。閱讀頁尾提供 Continue guide，關閉閱讀則回到同一步；不因點入內容而結束導覽。
- 歡迎視窗同分頁只出現一次，使用 sessionStorage；Guide 仍可重播導覽。
- 一般主要閱讀動線：About → Meet Vanessa · Positionality → Start with the materials → 閱讀區／證據路線 → 該形象發現 → Discussion → Reflection。
- About、研究者頁、路線站點及發現頁整理為單一主要前進入口。材料查核、回訪材料與 Guide 閱讀地圖保留必要選擇。
- 材料索引直接開對應路線閱讀區；同一閱讀區不按不同來源重複當站。
- 隱私句改為 Your stamps are kept only in this browser. Nothing is sent anywhere.
- 反思頁籤列的無障礙名稱改為 Reflection pages；六張卡仍分別標 Card。
- 尚未出現的三段動畫說明不再佔高度；動畫實際進入視窗才觸發。
- 動畫乙延至甲重排卡完成後進屋，停位往左移。CUES 與動態短句仍共用動畫時鐘，總長 27.6 秒。

## 已做的驗證

- 全部 12 支 tools/check-*.mjs 通過，含巡航、續航、旗牌、近景、路線、導覽、反思、回頁首；ui.js 與 research-content.js 語法檢查通過。
- 副本 Chrome：七步各自點入閱讀再繼續；關閉閱讀返回原步驟；結束回白天；同分頁重新整理不再跳歡迎。
- 副本 Chrome：About → Meet Vanessa → 材料 → Decision-Maker 三站 → 發現 → Discussion → Reflection。
- 副本 Chrome：動畫未進視窗時三段說明 display:none、高度 0。
- 540px 動畫逐格檢查 16.9、17.8、18.4、19.3 秒等畫面；甲重排卡時乙尚未進屋。乙稍後經過孩子身後仍有短暫交會，不能宣稱完全無重疊。
- 發布工具回傳成功。新版未在已登入的線上瀏覽器重新逐項操作。

## 保留的內容與限制

- 五館作為單一語料，館名是材料來源，不比較館別、不為數量平均新增分析。
- Guide 閱讀地圖保留目前選項，不把它改成強制單一路徑。
- 反思桌八頁、原 v3 儲存鍵、印章保留、回第一張、分頁與已核對文字維持。未清除使用者線上印章。
- 其他介面文案仍有 draft，不能把功能完成等同文字全數定稿。
- About 定義、Luttrell 段、機構語言說明、Foucauldian 概念與閱讀方式已加入；綜合書目四筆。
- Let／let：使用者回報當前官網及編碼表單獨引句大寫、完稿嵌入句小寫；11/14 原始擷取檔仍未核對，不自行統一。
- 完稿 82 筆文字／137 張截圖；清冊 83 頁／128 張；單位及差額仍待核對，不強行改成一致。
- Caring Person 關閉後停船舊回報保留觀察。
- Safari、Firefox、手機及本輪完整鍵盤／螢幕閱讀器未測；切換背景分頁未實際驗證。

請回報重現步驟、目前行為、建議與是否涉及改寫文字。勿清除 Vanessa 線上瀏覽器的章。

## 追加：綜合 References 更新

此包在 d3bb56c 之後新增全站 References and Sources；細節與測試見 REFERENCES_DEPLOY_HANDOFF.md。共 13 支檢查通過；未部署、未做本輪瀏覽器視覺驗證。原有 about 定義、清冊差額等狀態維持。

## 最新快照狀態

此包新增 About 概念與框架說明、Moss 與 Mac Naughton 書目，學術來源現為四筆；舊段落的兩筆／三筆記錄是先前版本。Marbles 顯示 Home page。此快照尚未提交或部署，未做本輪視覺驗證；先前 References 頁已部署。README 與 manifest 已更新。
