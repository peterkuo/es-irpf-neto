# ES Bruto a Neto IRPF (`es-irpf-neto`)

**Live App**: https://peterkuo.github.io/es-irpf-neto/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable gross-to-net salary calculator for salaried workers in Spain (`ES` common regime). Compares **12 vs 14 payments** (*pagas prorrateadas* vs *2 pagas extras*), models **Seguridad Social (6.48% incl. MEI)** capped at the €58,914/yr base, and computes **State + Regional IRPF** brackets across major Spanish Autonomous Communities.

> **Disclaimer**: For local estimation reference only — not official legal, tax, or financial advice. Models 2025–2026 Spain *régimen común* IRPF (Ley 35/2006 Art. 20 work reduction, €2,000 general expense, €5,550 personal minimum + descendant allowances) and 6.48% employee Seguridad Social (4.70% CC + 1.55% unemployment + 0.10% FP + 0.13% MEI). Basque Country (*País Vasco*) and Navarre (*Navarra*) follow separate *foral* tax regimes.

## Features

- **12 vs 14 Payments Side-by-Side**: Instant monthly net take-home plus exact *paga extra* amounts (accurately prorating Seguridad Social over 12 months while applying IRPF withholding across 14 payslips).
- **State + Regional IRPF Brackets**: Select Comunidad de Madrid, Cataluña, Andalucía, Comunitat Valenciana, Galicia, or the General/Standard reference scale, plus family descendant allowances (`0 / 1 / 2+ children`).
- **Interactive Net Curve & Tax Wedge**: Pure inline SVG chart (€15k–€100k) and stacked split bar showing Net, IRPF, Seguridad Social, and marginal IRPF rate.
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Spanish (`es`) and English (`en`) UI per `(A)`-class region-specific rules (`ES`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/es-irpf-neto/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
