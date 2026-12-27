# es-irpf-neto 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ES Bruto a Neto IRPF（中文：西班牙年薪 Bruto→Neto；西文：Bruto a Neto IRPF）
- **Slug / Repo**：`es-irpf-neto` / `peterkuo/es-irpf-neto`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ES`**（Spain，公開清單 `webApps` 標記 `data-region="ES"`）。
- **語系政策**：依規格在 Beta 期提供 `es` + `en` 介面（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附西班牙地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為零 CDN 單檔離線包，完整保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）兩條白名單外部連結及完整 MIT License；`#share` 依 R053 置於「？」彈窗頂端。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-irpf-neto --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-irpf-neto
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機 Git**：獨立儲存庫已於 `C:\projects\webApp\es-irpf-neto` 初始化（`main` 分支），完成 `v001 · Beta` 乾淨本機提交（未執行 `gh repo create` / `git push`）。
- **待辦交接**：**待 GH 發布員統一建倉（`peterkuo/es-irpf-neto`）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）並投遞 `directory-queue`（標記 `data-region="ES"` 與 `Beta` 標籤）**。
- **預計正式網址**：`https://peterkuo.github.io/es-irpf-neto/`
- **Local 測試清單**：已透過 `catalog.mjs --add es-irpf-neto "ES Bruto a Neto IRPF"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` SMI 零稅驗證、12 vs 14 pagas 精確加總、SS 6.48% 與 €58,914 上限、Madrid vs Cataluña 自治區差異、子女減免、`es+en` 語系回退、18 語 `directory-names.json`、雙導流與 `offline.html` 白名單、SW 一致性、無孤兒控件）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-irpf-neto --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-irpf-neto`（concurrency-gate 槽位保護下）：PASS（5/5 gates）
- 無頭 Edge 手機深度互動與 Hit-Test（`390x844`、`es`/`en` 切換、12↔14 薪切換、Madrid↔Cataluña 切換、Reset＋Undo、`?` 彈窗 `#share` / `#moreApps` / `#feedback`、`file://offline.html`）：ALL PASS（0 溢位、0 遮擋、按鈕全數 ≥ 44×44px、0 控制台錯誤）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026 西班牙 *régimen común*）：
  - **Seguridad Social**：勞工端 `6.48%`（Contingencias Comunes `4.70%` + Desempleo indefinido `1.55%` + FP `0.10%` + MEI `0.13%`），上限基數 `€58,914/año`（`€4,909.50/mes × 12`）；14 薪時依 LGSS Art. 147 將 SS 攤提至 12 個一般月薪單，2 筆 *pagas extras* 僅扣 IRPF。
  - **IRPF**：Ley 35/2006 Art. 20 勞動所得減免（最高 `€7,302`）、一般可扣費用 `€2,000`、個人最低免稅額 `€5,550`（子女減免 `+€2,400` / `+€2,700`）、國家級距（9.5%–24.5%）＋自治區級距（Madrid / Cataluña / Andalucía / C. Valenciana / Galicia / General）。

## 已知限制與下一步
- 不含 *régimen foral*（País Vasco 與 Navarra）稅制與個人化特殊減免（如殘障等級、舊制房貸或特定自治區租屋抵稅）。
- 待 GH 發布員統一建倉上線；日後由 `Beta` 轉正式版前須通過 5 角色黑盒假人驗貨（Persona QA）並評估補齊全 18 語系 UI。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T23:09:13.778Z
- **GitHub 儲存庫**：https://github.com/peterkuo/es-irpf-neto（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/es-irpf-neto/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs es-irpf-neto --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
