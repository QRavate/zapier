// Weekly contract test: checks that the QRavate integrations API still documents every call this connector makes
// (operation, required fields, OAuth scope). It reads the public OpenAPI specification: no account or token needed.
//
//   node scripts/contract-test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const site = (process.env.QRAVATE_SITE_URL ?? 'https://www.qravate.com').replace(/\/$/, '');
// QRAVATE_SPEC_FILE: check against a local copy of the specification (e.g. before a QRavate deployment).
const spec = process.env.QRAVATE_SPEC_FILE
	? JSON.parse(readFileSync(process.env.QRAVATE_SPEC_FILE, 'utf8'))
	: await (await fetch(`${site}/en/docs/openapi.json`, { headers: { 'User-Agent': 'qravate-zapier-contract-test' } })).json();

const calls = [
	['put', '/products/{gtin}'],
	['get', '/products/{gtin}'],
	['get', '/products'],
	['patch', '/products/{gtin}/links'],
	['get', '/elabels'],
	['post', '/elabels'],
	['get', '/elabels/{id}'],
	['patch', '/elabels/{id}'],
	['post', '/elabels/{id}/publish'],
	['get', '/connection'],
	['get', '/triggers/{name}'],
];
for (const [method, path] of calls) {
	const item = spec.paths[path];
	assert.ok(item?.[method], `${method.toUpperCase()} ${path} is no longer documented`);
	assert.equal(item.servers?.[0]?.url, `${site}/api/integrations/v1`, `${path}: base URL changed`);
	assert.deepEqual(item[method].security, [{ shopOAuth: ['products:sync'] }], `${method.toUpperCase()} ${path}: scope changed`);
	console.log(`ok - ${method.toUpperCase()} ${path}`);
}
// QR codes: REST API (/api/v1), same OAuth token (Pro and Max plans).
for (const [method, path] of [['get', '/me'], ['get', '/qr'], ['post', '/qr'], ['get', '/qr/{id}'], ['patch', '/qr/{id}'], ['get', '/qr/{id}/stats'], ['post', '/webhooks'], ['delete', '/webhooks/{id}']]) {
	assert.ok(spec.paths[path]?.[method] && !spec.paths[path].servers, `${method.toUpperCase()} ${path} is no longer documented on the REST API`);
	console.log(`ok - ${method.toUpperCase()} /api/v1${path}`);
}
const params = spec.paths['/products'].get.parameters.map((p) => p.name);
assert.ok(params.includes('order'), 'GET /products no longer accepts order=recent');
const elabel = spec.components.schemas.ElabelInput.properties;
for (const field of ['name', 'category', 'vintage', 'designation', 'grapes', 'volume_ml', 'abv', 'sugars', 'ingredients', 'langs', 'brand', 'ref', 'gtin', 'publish']) {
	assert.ok(elabel[field], `ElabelInput.${field} is no longer documented`);
}
const types = spec.components.schemas.Gs1Link.properties.type.enum;
assert.ok(types.includes('gs1:dpp'), 'gs1:dpp is no longer a link type');
const oauth = spec.components.securitySchemes.shopOAuth.flows.authorizationCode;
assert.equal(oauth.authorizationUrl, `${site}/oauth/authorize`);
assert.equal(oauth.tokenUrl, `${site}/oauth/token`);
console.log('ok - schemas and OAuth endpoints');
