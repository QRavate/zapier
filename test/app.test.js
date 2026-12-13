'use strict';

const { test, before, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const nock = require('nock');
const zapier = require('zapier-platform-core');
const { prepareApp, validateApp } = require('zapier-platform-core/src/tools/schema');

process.env.CLIENT_ID = 'client_zapier';
process.env.CLIENT_SECRET = 'secret_zapier';
const App = require('../index');
const appTester = zapier.createAppTester(App);
const api = () => nock('https://www.qravate.com', { reqheaders: { authorization: 'Bearer tok' } });
const authData = { access_token: 'tok', refresh_token: 'ref' };
const product = { gtin: '03760123456784', name: 'Jam', status: 'active', qr: { id: 'q_1', gs1_link: 'HTTPS://QRAVATE.PAGE/AB/01/03760123456784' }, links: [] };
const qr = { id: 'qr_1', code: 'AB23CD', name: 'Poster', destination: 'https://example.com', state: 'active', updated_at: '2026-11-18T10:00:00Z' };
const elabel = { id: 'e_1', name: 'Les Pins', vintage: '2024', status: 'draft', version: 0, ref: 'PINS-24', gtin: null };

before(() => nock.disableNetConnect());
afterEach(() => {
	assert.ok(nock.isDone(), `pending mocks: ${nock.pendingMocks()}`);
	nock.cleanAll();
});

test('the app definition is valid', () => {
	assert.deepEqual(validateApp(prepareApp(App)).map((e) => e.stack), []);
});

test('OAuth asks for the Products space and the QR codes, for Zapier, with PKCE', async () => {
	const url = await appTester(App.authentication.oauth2Config.authorizeUrl, { inputData: { state: 's1', redirect_uri: 'https://zapier.com/dashboard/auth/oauth/return/App1CLIAPI/' } });
	const u = new URL(url);
	assert.equal(u.origin + u.pathname, 'https://www.qravate.com/oauth/authorize');
	assert.equal(u.searchParams.get('scope'), 'products:sync qr:read qr:write');
	assert.equal(u.searchParams.get('platform'), 'zapier');
	assert.equal(u.searchParams.get('client_id'), 'client_zapier');
	assert.equal(App.authentication.oauth2Config.enablePkce, true);
});

test('authentication test reads the connection', async () => {
	api().get('/api/integrations/v1/connection').reply(200, { data: { workspace: { id: 'ws', name: 'Domaine des Pins', plan: 'Gratuit' } } });
	const result = await appTester(App.authentication.test, { authData });
	assert.equal(result.data.workspace.name, 'Domaine des Pins');
});

test('a refused token asks Zapier to refresh it', async () => {
	api().get('/api/integrations/v1/connection').reply(401, { error: { code: 'invalid_token', message: 'Jeton absent, expiré ou révoqué.' } });
	await assert.rejects(appTester(App.authentication.test, { authData }), (err) => err.name === 'RefreshAuthError');
});

test('API errors surface the QRavate message', async () => {
	api().post('/api/integrations/v1/elabels').reply(422, { error: { code: 'elabel_invalid', message: 'Publication impossible : indiquez le titre alcoométrique.' } });
	await assert.rejects(appTester(App.creates.create_elabel.operation.perform, { authData, inputData: { name: 'X', publish: true } }), /titre alcoométrique/);
});

test('Create or Update GS1 Product sends the product by GTIN and reports a reached quota', async () => {
	api()
		.put('/api/integrations/v1/products/3760123456784', { name: 'Jam', product_url: 'https://shop.example.com/jam' })
		.reply(202, { data: { ...product, status: 'quota_reached', qr: null }, quota: { message: 'Quota atteint.' } });
	const result = await appTester(App.creates.sync_product.operation.perform, { authData, inputData: { gtin: '3760 1234 56784', name: 'Jam', product_url: 'https://shop.example.com/jam' } });
	assert.equal(result.status, 'quota_reached');
	assert.equal(result.quota_message, 'Quota atteint.');
	assert.match(result.pricing_url, /\/pricing$/);
});

test('Set GS1 Product Link sets the digital product passport, an empty URL removes it', async () => {
	api()
		.patch('/api/integrations/v1/products/3760123456784/links', { links: [{ type: 'gs1:dpp', url: 'https://shop.example.com/dpp' }] })
		.reply(200, { data: { ...product, links: [{ type: 'gs1:dpp', url: 'https://shop.example.com/dpp' }] } });
	const result = await appTester(App.creates.set_product_link.operation.perform, { authData, inputData: { gtin: '3760123456784', type: 'gs1:dpp', url: 'https://shop.example.com/dpp' } });
	assert.equal(result.links[0].type, 'gs1:dpp');
	api().patch('/api/integrations/v1/products/3760123456784/links', { links: [{ type: 'gs1:dpp', url: '', lang: 'fr' }] }).reply(200, { data: product });
	await appTester(App.creates.set_product_link.operation.perform, { authData, inputData: { gtin: '3760123456784', type: 'gs1:dpp', lang: 'fr' } });
});

test('Create Wine E-label only sends the fields that are set, with numbers and publish', async () => {
	api()
		.post('/api/integrations/v1/elabels', { name: 'Les Pins', vintage: '2024', ingredients: 'raisins, anhydride sulfureux', abv: 13.5, volume_ml: 750, langs: ['fr', 'en'], publish: true })
		.reply(201, { data: { ...elabel, status: 'published', version: 1 } });
	const result = await appTester(App.creates.create_elabel.operation.perform, {
		authData,
		inputData: { name: 'Les Pins', vintage: '2024', designation: '', ingredients: 'raisins, anhydride sulfureux', abv: '13.5', volume_ml: '750', langs: ['fr', 'en'], publish: 'true' },
	});
	assert.equal(result.status, 'published');
});

test('Update and Publish Wine E-label target the chosen e-label', async () => {
	api().patch('/api/integrations/v1/elabels/e_1', { vintage: '2025' }).reply(200, { data: { ...elabel, vintage: '2025' } });
	assert.equal((await appTester(App.creates.update_elabel.operation.perform, { authData, inputData: { id: 'e_1', vintage: '2025', publish: false } })).vintage, '2025');
	api().post('/api/integrations/v1/elabels/e_1/publish', { note: '2025' }).reply(200, { data: { ...elabel, status: 'published', version: 1 } });
	assert.equal((await appTester(App.creates.publish_elabel.operation.perform, { authData, inputData: { id: 'e_1', note: '2025' } })).version, 1);
});

test('New GS1 Product polls the latest products, deduplicated by GTIN', async () => {
	api().get('/api/integrations/v1/products').query({ order: 'recent', limit: 50 }).reply(200, { data: [product], next_cursor: null });
	const [first] = await appTester(App.triggers.new_product.operation.perform, { authData });
	assert.equal(first.id, product.gtin);
});

test('Wine E-label Published triggers once per version', async () => {
	api().get('/api/integrations/v1/elabels').query({ limit: 100, status: 'published' }).reply(200, { data: [{ ...elabel, status: 'published', version: 2 }] });
	const [first] = await appTester(App.triggers.elabel_published.operation.perform, { authData });
	assert.equal(first.id, 'e_1-v2');
	assert.equal(first.elabel_id, 'e_1');
});

test('Find GS1 Product returns nothing for an unknown GTIN, and the QR images otherwise', async () => {
	api().get('/api/integrations/v1/products/3760123456784').reply(404, { error: { code: 'not_found', message: 'Introuvable.' } });
	assert.deepEqual(await appTester(App.searches.find_product.operation.perform, { authData, inputData: { gtin: '3760123456784' } }), []);
	api().get('/api/integrations/v1/products/3760123456784').reply(200, { data: { ...product, images: { png: 'data:image/png;base64,AA', svg: '<svg/>' } } });
	const [found] = await appTester(App.searches.find_product.operation.perform, { authData, inputData: { gtin: '3760123456784' } });
	assert.equal(found.qr_png, 'data:image/png;base64,AA');
	assert.equal(found.images, undefined);
});

test('Find Wine E-label matches the internal code first, then the name', async () => {
	const list = { data: [elabel, { ...elabel, id: 'e_2', name: 'Les Pins blanc', ref: 'PINS-B' }] };
	api().get('/api/integrations/v1/elabels').query({ limit: 100 }).twice().reply(200, list);
	assert.deepEqual((await appTester(App.searches.find_elabel.operation.perform, { authData, inputData: { query: 'pins-b' } })).map((e) => e.id), ['e_2']);
	assert.deepEqual((await appTester(App.searches.find_elabel.operation.perform, { authData, inputData: { query: 'les pins' } })).map((e) => e.id), ['e_1']);
});

// QR codes (Pro and Max plans): REST API with the same OAuth token.

test('create sends name and destination', async () => {
	api().post('/api/v1/qr', { name: 'Poster', destination: 'https://example.com' }).reply(201, { data: qr });
	const result = await appTester(App.creates.create_qr_code.operation.perform, { authData, inputData: { name: 'Poster', destination: 'https://example.com' } });
	assert.equal(result.id, 'qr_1');
});

test('update only sends the fields that are set', async () => {
	api().patch('/api/v1/qr/qr_1', { destination: 'https://new.example.com' }).reply(200, { data: { ...qr, destination: 'https://new.example.com' } });
	const result = await appTester(App.creates.update_qr_code.operation.perform, { authData, inputData: { id: 'qr_1', destination: 'https://new.example.com', name: '' } });
	assert.equal(result.destination, 'https://new.example.com');
});

test('pause sends the state', async () => {
	api().patch('/api/v1/qr/qr_1', { state: 'paused' }).reply(200, { data: { ...qr, state: 'paused' } });
	const result = await appTester(App.creates.set_qr_code_state.operation.perform, { authData, inputData: { id: 'qr_1', state: 'paused' } });
	assert.equal(result.state, 'paused');
});

test('find searches by name', async () => {
	api().get('/api/v1/qr').query({ search: 'Poster', limit: 10 }).reply(200, { data: [qr], next_cursor: null });
	const result = await appTester(App.searches.find_qr_code.operation.perform, { authData, inputData: { name: 'Poster' } });
	assert.equal(result.length, 1);
});

test('stats pass the period and return one item', async () => {
	api().get('/api/v1/qr/qr_1/stats').query({ from: '2026-11-01', to: '2026-11-18' }).reply(200, { data: { from: '2026-11-01', to: '2026-11-18', total: 4, uniques: 3, days: [] } });
	const result = await appTester(App.searches.get_qr_code_stats.operation.perform, { authData, inputData: { id: 'qr_1', from: '2026-11-01', to: '2026-11-18' } });
	assert.deepEqual(result.map((r) => r.total), [4]);
});

test('subscribing registers a webhook for the event, unsubscribing deletes it', async () => {
	const trigger = App.triggers.scan_threshold.operation;
	api()
		.post('/api/v1/webhooks', { url: 'https://hooks.zapier.com/x', events: ['scans.threshold'], source: 'zapier', scan_threshold: 100 })
		.reply(201, { data: { id: 'wh_1', secret: 's', events: ['scans.threshold'] } });
	const sub = await appTester(trigger.performSubscribe, { authData, targetUrl: 'https://hooks.zapier.com/x', inputData: { scan_threshold: 100 } });
	assert.equal(sub.id, 'wh_1');
	api().delete('/api/v1/webhooks/wh_1').reply(200, { data: { deleted: true } });
	await appTester(trigger.performUnsubscribe, { authData, subscribeData: sub });
});

test('hook payloads become items with a unique id', async () => {
	const created = await appTester(App.triggers.new_qr_code.operation.perform, { authData, cleanedRequest: { event: 'qr.created', data: qr } });
	assert.deepEqual(created.map((i) => i.id), ['qr_1']);
	const reached = await appTester(App.triggers.scan_threshold.operation.perform, {
		authData,
		cleanedRequest: { event: 'scans.threshold', data: { qr, threshold: 100, total_scans: 101 } },
	});
	assert.deepEqual(reached.map((i) => [i.id, i.qr_id, i.total_scans]), [['qr_1:100', 'qr_1', 101]]);
	const other = await appTester(App.triggers.new_qr_code.operation.perform, { authData, cleanedRequest: { event: 'qr.state_changed', data: qr } });
	assert.deepEqual(other, []);
});

test('the QR code dropdown lists the latest QR codes', async () => {
	api().get('/api/v1/qr').query({ limit: 200 }).reply(200, { data: [qr], next_cursor: null });
	const items = await appTester(App.triggers.qr_code_list.operation.perform, { authData });
	assert.deepEqual(items.map((i) => i.name), ['Poster']);
});
