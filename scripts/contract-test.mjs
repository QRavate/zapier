// Weekly contract test: checks that the QRavate integrations API still documents every call this connector makes
// (operation, required fields, OAuth scope). It reads the public OpenAPI specification: no account or token needed.
//
//   node scripts/contract-test.mjs
import assert from 'node:assert/strict';

const site = (process.env.QRAVATE_SITE_URL ?? 'https://www.qravate.com').replace(/\/$/, '');
const spec = await (await fetch(`${site}/en/docs/openapi.json`, { headers: { 'User-Agent': 'qravate-zapier-contract-test' } })).json();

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
];
for (const [method, path] of calls) {
	const item = spec.paths[path];
	assert.ok(item?.[method], `${method.toUpperCase()} ${path} is no longer documented`);
	assert.equal(item.servers?.[0]?.url, `${site}/api/integrations/v1`, `${path}: base URL changed`);
	assert.deepEqual(item[method].security, [{ shopOAuth: ['products:sync'] }], `${method.toUpperCase()} ${path}: scope changed`);
	console.log(`ok - ${method.toUpperCase()} ${path}`);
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
