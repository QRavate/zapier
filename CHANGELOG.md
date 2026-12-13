# Changelog

## 0.2.0

Breaking: the integration now covers the QRavate Products space and connects with OAuth, from the Free plan. The QR code triggers and actions of 0.1.0 (which needed an API key and the Pro plan) are removed; they were never published.

- Authentication: OAuth 2.0 (authorization code with PKCE, refresh token), scope `products:sync`.
- Triggers: New GS1 Product, New Wine E-label, Wine E-label Published (once per version).
- Actions: Create or Update GS1 Product, Set GS1 Product Link (digital product passport and the other GS1 link types), Create Wine E-label, Update Wine E-label, Publish Wine E-label.
- Searches: Find GS1 Product (with the QR code as PNG and SVG), Find Wine E-label; both with Find or Create.
- Contract test: reads the public OpenAPI specification, no secret needed.

## 0.1.0

- Triggers: New QR Code, QR Code Destination Changed, QR Code Paused or Resumed, Scan Threshold Reached (REST hooks).
- Actions: Create QR Code, Update QR Code, Pause or Resume QR Code.
- Searches: Find QR Code (with Find or Create), Get QR Code Stats.
