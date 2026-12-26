# es-irpf-neto 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `es-irpf-neto` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓在西班牙工作的受薪族（含外派與本地員工），在手機上 1 秒看懂年薪 `Bruto → Neto` 的實際月領差異（`12 pagas` 攤提 vs `14 pagas` 含夏冬雙額外薪資），並掌握 6.48% 社會保險（含 MEI）與國家＋自治區（Madrid / Cataluña / Andalucía / Valencia / Galicia / General）IRPF 累進稅負。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`ES`)**：僅針對西班牙（ES）*régimen común* 稅制與社會保險設計，公開清單標記 `data-region="ES"`。
- **語系規則**：Beta 期產品內文 UI 維護 `es`（目標國母語）＋ `en`（英文），其餘首選語系依規範回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。
- **雙導流與極簡主頁**：`#moreApps` 作品主頁連結一律只放「？」底部（`#feedback` 旁）；本 App 屬純個人試算工具，依 R053 將 `#share` 放「？」說明彈窗頂端，守住主頁極簡。
- **100% 本機試算＋明確免責**：所有輸入與設定只存本機 `localStorage`，零上傳、零外部 CDN，並在主畫面結果區與「？」說明頁明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 官方常數依據。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Spain gross-to-net across 12 vs 14 payments, Seguridad Social (6.48% incl. MEI), and state+regional IRPF brackets」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜14 pagas 的 Seguridad Social 攤提真相｜依西班牙《社會保險總法》（LGSS Art. 147），即使合約是 14 薪（12 月薪＋2 筆 *pagas extras*），社會保險費基仍是**將年薪除以 12 攤提進 12 個一般月薪單扣繳**，2 筆 *pagas extras* 只扣 IRPF 不再扣 SS；因此 14 薪的一般月薪會略低於 `年淨額/14`，而 *paga extra* 實領反而比一般月薪高，`12 × 月薪 + 2 × extra` 總和仍精確等於 12 薪的年淨額。
- `2026-12-27`｜2025–2026 Art. 20 勞動所得減免與 SMI 免稅效應｜依 Ley 35/2006 Art. 20 現行規定，淨勞動所得低於 €14,852 者可享 €7,302 減免（€14,852–€19,747.50 線性遞減歸零），加上 €2,000 一般扣除與 €5,550 個人免稅額，使最低工資（SMI ~€15,876）自動達成 0 IRPF。
- `2026-12-27`｜雙導流與離線封存白名單｜`tools/history.mjs` 與 `tools/verify.mjs` 僅放行 `#moreApps` 與 `#feedback` 兩條外部連結，且禁用 `localStorage.clear()` / `Object.keys(localStorage)` 與外部 `<use href>`；所有圖表採用純內聯 SVG。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜納入 6 個主要 *régimen común* 自治區＋排除 *régimen foral*｜涵蓋 Madrid、Cataluña、Andalucía、Comunitat Valenciana、Galicia 與 General/Estándar 參考級距；País Vasco 與 Navarra 屬獨立自治稅制（*régimen foral*），於「？」說明明確標註排除範圍，避免誤導。
- `2026-12-27`｜主畫面交互採「雙圖表＋12/14 即時對照」｜主結果卡同時顯示當前領法月領金額與另一領法對照一行文；SVG 淨額與稅楔圖可直接點擊／滑動調整年薪，搭配重設＋4.2 秒 Undo 吐司。

### 🚫 故意不做／已否決方案
- 不納入個人複雜減免（如殘障等級、房貸舊制、各自治區細項租屋抵稅）與 *régimen foral* 稅表，以免複雜化首屏 1 秒可用體驗並誤導為正式報稅申報。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
