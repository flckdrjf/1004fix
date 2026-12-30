# 1004fix — Fix

**Fix — Free browser-local utility tools in KO/EN/JA/ZH/HI. © fix_c**

A zero-build static site with **25 free online tools**. Every tool runs 100% inside your browser — no signup, no uploads, no external fonts, CDNs, or trackers.

- **Live site:** https://1004fix.pages.dev
- **Languages:** 한국어 · English · 日本語 · 中文 · हिन्दी (tools, auto-detected, switchable); Español added to the portal and info pages (`about.html`, `privacy.html`, `contact.html`)
- **Theme:** light / dark
- **Privacy:** all input and files stay on your device

## Tools (25)

### Finance & Tax (7)
- [Loan & Installment Calculator](tools/loan-calculator.html)
- [Compound Interest Calculator](tools/compound-interest-calc.html)
- [Net Salary / Take-Home Pay Estimator](tools/net-salary-calc.html)
- [Severance Pay & Hourly ↔ Monthly Wage](tools/severance-pay.html)
- [3.3% Withholding Tax Calculator](tools/withholding-3-3.html)
- [VAT Calculator](tools/vat-calculator.html)
- [Stock Average Price & P/L Calculator](tools/stock-avg-profit.html)

### Text, Code & Web (9)
- [Base64 Encoder & Decoder](tools/base64-codec.html)
- [JSON Formatter, Validator & Minifier](tools/json-formatter.html)
- [Markdown ↔ HTML Converter](tools/markdown-html-converter.html)
- [Password Generator & Strength Checker](tools/password-generator.html)
- [Text Counter & Formatter](tools/text-cleaner-counter.html)
- [URL Encoder & Decoder + Query Parser](tools/url-encoder-decoder.html)
- [Campaign UTM Link Builder](tools/utm-builder.html)
- [Unix Timestamp Converter](tools/unix-timestamp-converter.html)
- [Color Converter (HEX · RGB · HSL)](tools/color-converter.html)

### Image & QR (3)
- [Passport & ID Photo Resizer](tools/id-photo-maker.html)
- [Batch Image Resize & Compress](tools/image-compress-resize.html)
- [QR Code Generator](tools/qr-code-generator.html)

### Everyday & Home (6)
- [Winter Heating & Electricity Savings Calculator](tools/heating-cost-calc.html)
- [All-in-One Everyday Calculator](tools/percent-unit-date-calc.html)
- [Tip & Bill Split Calculator](tools/tip-bill-split-calculator.html)
- [Travel Budget Calculator](tools/travel-budget-calculator.html)
- [BMI Calculator](tools/bmi-calculator.html)
- [World Time Converter & Meeting Planner](tools/world-time-converter.html)

## Deploy

Static site — publish the repository root with Cloudflare Pages (no build step, no environment variables).

```
Framework preset : None
Build command    : (empty)
Output directory : /
```

© fix_c

## 랭킹 백업과 복구
- 원본: D1 바인딩 `RANK_DB` (scores, nicks). 점수 기록은 지우지 않습니다. 바인딩이 없으면 예전 KV 방식으로 동작합니다.
- 사본: KV `bak:rank:<게임>:<기간>`(하루 1회, 상위 1000명의 별명·점수·국가·시간), `nick:<별명>`(비번 해시, 서버 밖으로 내보내지 않음). D1 로 옮기기 전 KV `rank:*` 원본도 그대로 둡니다.
- 복구 1 (시점 복원): `wrangler d1 time-travel restore <DB이름> --timestamp=<UNIX초>` (무료 요금제는 최근 7일).
- 복구 2 (DB 를 새로 만든 경우): 새 DB 를 `RANK_DB` 로 연결하면 첫 조회 때 KV 사본에서 자동으로 다시 채웁니다. 마지막 사본 뒤의 기록은 빠질 수 있습니다.
