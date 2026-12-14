# Changelog

## 0.2.0

Breaking: the integration connects with OAuth instead of an API key, and adds the QRavate Products space, from the Free plan. Same operations as the n8n node and the Make app.

- Authentication: OAuth 2.0 (authorization code with PKCE, refresh token), scopes `products:sync qr:read qr:write`.
- QR codes (Essential, Pro and Max plans): the triggers, actions and searches of 0.1.0, unchanged.
- Product and e-label triggers read `/triggers/{name}` (Essential, Pro and Max plans).
- Triggers: New GS1 Product, New Wine E-label, Wine E-label Published (once per version).
- Actions: Create or Update GS1 Product, Set GS1 Product Link (digital product passport and the other GS1 link types), Create Wine E-label, Update Wine E-label, Publish Wine E-label.
- Searches: Find GS1 Product (with the QR code as PNG and SVG), Find Wine E-label; both with Find or Create.
- Contract test: reads the public OpenAPI specification, no secret needed.

## 0.1.0

- Triggers: New QR Code, QR Code Destination Changed, QR Code Paused or Resumed, Scan Threshold Reached (REST hooks).
- Actions: Create QR Code, Update QR Code, Pause or Resume QR Code.
- Searches: Find QR Code (with Find or Create), Get QR Code Stats.
