# QRavate for Zapier

[![CI](https://github.com/QRavate/zapier/actions/workflows/ci.yml/badge.svg)](https://github.com/QRavate/zapier/actions/workflows/ci.yml)
[![Contract test](https://github.com/QRavate/zapier/actions/workflows/contract.yml/badge.svg)](https://github.com/QRavate/zapier/actions/workflows/contract.yml)

The [Zapier](https://zapier.com) integration of [QRavate](https://www.qravate.com/en/integrations/zapier): dynamic QR codes, GS1 QR codes for products with a barcode with their digital product passport and other GS1 links, and wine e-labels. The same operations as the [n8n node](https://github.com/QRavate/n8n-nodes-qravate) and the [Make app](https://github.com/QRavate/make).

Built on the [Zapier Platform CLI](https://github.com/zapier/zapier-platform) and the [QRavate integrations API](https://www.qravate.com/en/docs).

## What you can do

### QR codes (Essential, Pro and Max plans)

| Trigger | When it fires |
|---|---|
| New QR Code | A QR code is created in your workspace |
| QR Code Destination Changed | The destination of a QR code is changed |
| QR Code Paused or Resumed | A QR code is paused or resumed |
| Scan Threshold Reached | A QR code reaches the number of scans you set (once per QR code) |

These triggers are instant: they use QRavate webhooks, registered when the Zap is turned on and removed when it is turned off.

| Action or search | What it does |
|---|---|
| Create QR Code | Creates a dynamic QR code with a name and a destination URL |
| Update QR Code | Changes the destination or the name. The printed QR code stays the same. |
| Pause or Resume QR Code | Scanners see a neutral page while the QR code is paused |
| Find QR Code | Finds a QR code by text in its name or destination (with Find or Create) |
| Get QR Code Stats | Scans over a period: total, unique visitors, per day |

### GS1 products and wine e-labels (actions on every plan, Free included; triggers from Essential)

**Triggers**

| Trigger | When it fires |
|---|---|
| New GS1 Product | A product is added to your QRavate catalogue |
| New Wine E-label | A wine e-label is created |
| Wine E-label Published | An e-label is published, and again for each new version |

**Actions**

| Action | What it does |
|---|---|
| Create or Update GS1 Product | Adds a product by its GTIN (EAN) and creates its [GS1 Digital Link](https://www.qravate.com/en/gs1-digital-link) QR code, within your plan. Sending the same GTIN again updates it. |
| Set GS1 Product Link | Adds, replaces or removes one link of a product: [digital product passport](https://www.qravate.com/en/digital-product-passport) (`gs1:dpp`), instructions, recall, safety… |
| Create Wine E-label | Creates a [wine e-label](https://www.qravate.com/en/wine-e-label) (ingredients and nutrition, in the EU languages you sell in) with its regulatory QR code, and publishes it if you ask |
| Update Wine E-label | Changes the draft: only the fields you fill in |
| Publish Wine E-label | Publishes the draft as a new version, hosted for 10 years |

**Searches**

| Search | What it does |
|---|---|
| Find GS1 Product | Finds a product by its GTIN, with its QR code as PNG and SVG (with Find or Create) |
| Find Wine E-label | Finds an e-label by internal code, GTIN or name (with Find or Create) |

These triggers poll QRavate every few minutes.

## Connecting your account

Connect QRavate in Zapier and approve the access in QRavate: you choose the workspace. Zapier gets your QR codes (from the Essential plan) and the Products space (catalogue, GS1 links, e-labels, from the **Free** plan), never your settings, billing or team. Your plan's limits apply, including automated creations and updates per month: 200 on Free, 2,000 on Essential, 20,000 on Pro, unlimited on Max ([pricing](https://www.qravate.com/en/pricing)). You can remove the access at any time from **Integrations** in your QRavate account.

## Development

```bash
npm install
npm test                       # unit tests with mocked API responses
node scripts/contract-test.mjs # checks the calls against the public OpenAPI specification
```

### OAuth client

Zapier uses a confidential OAuth client registered once on QRavate, with Zapier's redirect URI (shown in the Zapier developer platform, under Authentication):

```bash
curl -s https://www.qravate.com/oauth/register -H 'Content-Type: application/json' -d '{
  "client_name": "Zapier",
  "redirect_uris": ["https://zapier.com/dashboard/auth/oauth/return/AppXXXXXXCLIAPI/"],
  "token_endpoint_auth_method": "client_secret_post",
  "grant_types": ["authorization_code", "refresh_token"]
}'
zapier env:set 0.2.0 CLIENT_ID=... CLIENT_SECRET=...
```

### Releases

Bump `version` in `package.json`, add a section to `CHANGELOG.md`, then push a tag with the same version (`git tag 0.2.0 && git push --tags`). The [deploy workflow](.github/workflows/deploy.yml) runs the tests and pushes the version to Zapier. Environment variables are per version: copy them with `zapier env:set` (or `zapier migrate`) for each new one.

## Support

[Help center](https://www.qravate.com/en/help), [open an issue](https://github.com/QRavate/zapier/issues) or write to support@qravate.com.
