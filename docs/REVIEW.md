# es-irpf-neto 多觀點產品評審報告（v2.0）

- **評審日期**：2026-12-27｜**批次**：B7-A（ES）｜**版本**：`v001 · Beta`
- **總分**：**91 / 100**（🏆 **推薦轉正候選 `candidate90`**｜補 1 行 `R105 !important` 並過 `PERSONA-QA` 即可摘除 Beta）

## 五維評分表

| 維度 | 分數 | 核心評語 |
|---|---:|---|
| 價值與痛點定位 | 94 | 1 秒算清西班牙 Bruto→Neto 在 12 薪 vs 14 薪下的真實月領差異與 6 自治區 IRPF＋SS 稅負 |
| 視覺美學與克制 | 93 | 首屏大字號 `€1,952 / mo` 搭配 14 薪即時對照一行文、稅楔橫條與淨額曲線 SVG，極具無印質感 |
| 雙端佈局與互動 | 93 | 桌機（`shRatio=1.53`）與手機（`shRatio=1.62`）極度精煉，零溢位、零重疊、零過小按鈕 |
| 規範與隱私底線 | 88 | `R110`、零 CDN、零錯誤、離線全 PASS；僅缺 `R105 !important`（live `hidViol=0`） |
| 在地法規完整度 | 92 | 正確落實 LGSS Art. 147 14 薪社保按 12 個月攤提規則、Art. 20 減免（SMI 0 IRPF）與 6 自治區級距 |

## 合規與底線核查

- **R105 全域 `[hidden]`**：⚠️ 缺 `!important`（靜態 `R105=N`，實機 `hidViol=0`）
- **R110 雙導流與分享**：✅ PASS（`#moreApps` 僅置於「？」底部；`#share` 依 R053 置於「？」頂端）
- **R042 / 穩定度**：✅ PASS（`console=0`、`page=0`、`failReq=0`、`extReq=0`、`CDN=0`、`NativeDlg=[]`、`Offline=Y`）
- **地區法規與免責**：✅ 標示 `ES Only`、排除 *régimen foral*（País Vasco/Navarra）說明與本機免責

## 尊重 `KNOWLEDGE.md` 定位確認

- 尊重「不納入殘障／房貸舊制等複雜個人抵稅與 *régimen foral*」的 Anti-Pattern，守住 1 秒可用體驗。
- 高度肯定其精確呈現 14 薪 *paga extra* 不扣 SS 故實領高於一般月薪的真實細節（`€1,650/mo × 12 + 2 extras of €1,812`）。

## 實機截圖觀察（桌機 1280×800 ＋ 手機 390×844）

- **桌機**：首屏結構極佳，上方大字月淨額＋12/14 切換，中段 4 顆快捷年薪鈕＋自治區與子女數，底部接稅楔橫條與 `Net Curve & Tax Wedge` SVG（含 `SS Cap €58.9k` 標記線）。
- **手機**：`shRatio=1.62` 幾乎兩屏看完全部內容，12/14 雙按鈕與 4 顆快捷年薪鈕排版工整，零破版。

## Top 2 高槓桿建議

1. **補齊 R105 底線（1 行 CSS）**：於 `style.css` 加入 `[hidden] { display: none !important; }`。
2. **轉正前過 `PERSONA-QA`**：實測 SMI 附近（~€15.8k）零 IRPF 與超過 SS Cap（>€58.9k）之曲線轉折點。
