'use strict';

/** QRavate site; the integrations API lives under it. Override for tests against a local or preprod instance. */
const SITE_URL = (process.env.QRAVATE_SITE_URL || 'https://www.qravate.com').replace(/\/$/, '');
const API_URL = `${SITE_URL}/api/integrations/v1`;
/** REST API for QR codes (Pro and Max plans), same OAuth token. */
const QR_API_URL = `${SITE_URL}/api/v1`;

/** Links to the QRavate site, shown in field help and descriptions. */
const LINKS = {
	integration: `${SITE_URL}/en/integrations/zapier`,
	pricing: `${SITE_URL}/en/pricing`,
	gs1: `${SITE_URL}/en/gs1-digital-link`,
	gs1Links: `${SITE_URL}/en/help/gs1-links`,
	gs1Product: `${SITE_URL}/en/help/gs1-create-product`,
	dpp: `${SITE_URL}/en/digital-product-passport`,
	elabel: `${SITE_URL}/en/wine-e-label`,
	elabelCreate: `${SITE_URL}/en/help/e-label-create`,
	elabelIngredients: `${SITE_URL}/en/help/e-label-ingredients`,
	elabelGs1: `${SITE_URL}/en/help/e-label-gs1`,
	elabelPublish: `${SITE_URL}/en/help/e-label-publish-and-edit`,
	docs: `${SITE_URL}/en/docs`,
};

/** `data` of a QRavate API response ({ data: ... }). */
const data = (response) => response.data.data;

/** GS1 link types offered by QRavate (https://ref.gs1.org/voc/data/linktypes). */
const LINK_TYPES = {
	'gs1:dpp': 'Digital product passport',
	'gs1:pip': 'Product information page',
	'gs1:instructions': 'Instructions',
	'gs1:recallStatus': 'Recall status',
	'gs1:safetyInfo': 'Safety information',
	'gs1:sustainabilityInfo': 'Sustainability information',
	'gs1:certificationInfo': 'Certification information',
	'gs1:ingredientsInfo': 'Ingredients',
	'gs1:nutritionalInfo': 'Nutritional information',
	'gs1:allergenInfo': 'Allergens',
	'gs1:consumerHandlingStorageInfo': 'Handling and storage',
	'gs1:traceability': 'Traceability',
	'gs1:recipeInfo': 'Recipes',
	'gs1:relatedVideo': 'Video',
	'gs1:promotion': 'Promotion',
	'gs1:review': 'Reviews',
	'gs1:registerProduct': 'Product registration',
	'gs1:support': 'Support',
	'gs1:faqs': 'FAQ',
	'gs1:hasRetailers': 'Where to buy',
	'gs1:defaultLinkMulti': 'Default link (one per language)',
};

const WINE_CATEGORIES = {
	still: 'Still wine',
	sparkling: 'Sparkling wine',
	semi_sparkling: 'Semi-sparkling wine',
	liqueur: 'Liqueur wine',
	aromatised: 'Aromatised wine product',
	dealcoholised: 'Dealcoholised wine',
	partially_dealcoholised: 'Partially dealcoholised wine',
};

const sampleProduct = {
	gtin: '03760123456784',
	name: 'Strawberry jam 250 g',
	image_url: 'https://shop.example.com/img/jam.jpg',
	product_url: 'https://shop.example.com/products/strawberry-jam',
	status: 'active',
	qr: {
		id: 'q_8f2k1d0c',
		code: 'aB3x9Q',
		name: 'Strawberry jam 250 g',
		gs1_link: 'HTTPS://QRAVATE.PAGE/aB3x9Q/01/03760123456784',
		default_link: 'https://shop.example.com/products/strawberry-jam',
	},
	links: [{ type: 'gs1:dpp', url: 'https://shop.example.com/passport/strawberry-jam' }],
	elabel_url: null,
	manage_url: 'https://www.qravate.com/app/products/q_8f2k1d0c',
	created_at: '2026-12-01T09:30:00.000Z',
	updated_at: '2026-12-01T09:30:00.000Z',
};

const productOutputFields = [
	{ key: 'gtin', label: 'GTIN (14 digits)' },
	{ key: 'name', label: 'Name' },
	{ key: 'status', label: 'Status' },
	{ key: 'product_url', label: 'Product Page URL' },
	{ key: 'qr__gs1_link', label: 'GS1 Digital Link (encoded in the QR code)' },
	{ key: 'qr__default_link', label: 'Default Link' },
	{ key: 'qr__id', label: 'QR Code ID' },
	{ key: 'elabel_url', label: 'E-label URL' },
	{ key: 'manage_url', label: 'Open in QRavate' },
	{ key: 'created_at', label: 'Created At', type: 'datetime' },
	{ key: 'updated_at', label: 'Updated At', type: 'datetime' },
];

const sampleElabel = {
	id: 'e_4k2m9x',
	name: 'Les Pins red',
	category: 'still',
	vintage: '2024',
	designation: 'Côtes du Rhône',
	grapes: 'Grenache, Syrah',
	brand: 'Domaine des Pins',
	ref: 'PINS-R-24',
	volume_ml: 750,
	abv: 13.5,
	sugars: 2,
	ingredients: ['grapes', 'sulphur_dioxide'],
	langs: ['fr', 'en'],
	gtin: null,
	status: 'published',
	version: 1,
	published_at: '2026-12-01T10:00:00.000Z',
	ready_to_publish: true,
	problems: [],
	warnings: [],
	elabel_url: 'https://qravate.page/k7Rt2a',
	hosted_until: '2036-12-01T10:00:00.000Z',
	qr: { id: 'q_2m8d', code: 'k7Rt2a', state: 'active' },
	manage_url: 'https://www.qravate.com/app/elabels/e_4k2m9x',
	created_at: '2026-12-01T09:30:00.000Z',
	updated_at: '2026-12-01T10:00:00.000Z',
};

const elabelOutputFields = [
	{ key: 'id', label: 'E-label ID' },
	{ key: 'name', label: 'Name' },
	{ key: 'vintage', label: 'Vintage' },
	{ key: 'status', label: 'Status (draft or published)' },
	{ key: 'version', label: 'Published Version', type: 'integer' },
	{ key: 'ready_to_publish', label: 'Ready to Publish', type: 'boolean' },
	{ key: 'problems', label: 'What Blocks Publication' },
	{ key: 'elabel_url', label: 'E-label URL (encoded in the QR code)' },
	{ key: 'gtin', label: 'GTIN' },
	{ key: 'hosted_until', label: 'Hosted Until', type: 'datetime' },
	{ key: 'manage_url', label: 'Open in QRavate' },
	{ key: 'published_at', label: 'Published At', type: 'datetime' },
	{ key: 'updated_at', label: 'Updated At', type: 'datetime' },
];

/** Dropdown of the workspace's e-labels. */
const elabelField = (extra = {}) => ({
	key: 'id',
	label: 'E-label',
	required: true,
	dynamic: 'elabel_list.id.name',
	helpText: 'Pick an e-label, or map its ID from a previous step.',
	...extra,
});

/** Fields of a wine e-label, shared by Create and Update. `create`: the name is required. */
const elabelInputFields = (create) => [
	{ key: 'name', label: 'Wine Name', required: create, helpText: 'Name of the wine (cuvée), as on the label.' },
	{ key: 'category', label: 'Category', choices: WINE_CATEGORIES, helpText: create ? 'Still wine by default.' : undefined },
	{ key: 'vintage', label: 'Vintage' },
	{ key: 'designation', label: 'Designation of Origin', helpText: 'Appellation, PDO or PGI.' },
	{ key: 'grapes', label: 'Grape Varieties' },
	{ key: 'volume_ml', label: 'Volume (ml)', type: 'number', helpText: '750 for a 75 cl bottle.' },
	{ key: 'abv', label: 'Alcohol (% vol)', type: 'number', helpText: 'Used to calculate the energy value.' },
	{ key: 'sugars', label: 'Sugars (g/L)', type: 'number' },
	{
		key: 'ingredients',
		label: 'Ingredients',
		helpText: `Written as on the label, in any EU language, separated by commas (e.g. "grapes, sulphur dioxide"). ${create ? 'Grapes and sulphur dioxide by default. ' : ''}[What to list](${LINKS.elabelIngredients}).`,
	},
	{ key: 'langs', label: 'Languages', list: true, helpText: 'Two-letter codes of the EU languages the page is shown in (fr, en, de, it…). French and English by default.' },
	{ key: 'brand', label: 'Brand', helpText: 'Defaults to the brand of your QRavate company profile.' },
	{ key: 'ref', label: 'Internal Code (SKU)', helpText: 'Never shown on the page: helps you find the e-label.' },
	{
		key: 'gtin',
		label: 'Bottle GTIN (EAN)',
		helpText: `Pro and Max plans: one QR code for the till and the e-label. [How it works](${LINKS.elabelGs1}).${create ? '' : ' Leave empty to keep the current one.'}`,
	},
	{ key: 'publish', label: 'Publish Now', type: 'boolean', default: create ? 'false' : undefined, helpText: `Publish the page right away if the e-label is complete. Otherwise it stays a draft and "What Blocks Publication" says what is missing. [Publishing](${LINKS.elabelPublish}).` },
];

/** Request body for an e-label: only the fields that are set. */
function elabelBody(input) {
	const body = {};
	for (const key of ['name', 'category', 'vintage', 'designation', 'grapes', 'brand', 'ref', 'ingredients', 'gtin']) {
		if (input[key] !== undefined && input[key] !== null && input[key] !== '') body[key] = input[key];
	}
	for (const key of ['volume_ml', 'abv', 'sugars']) {
		if (input[key] !== undefined && input[key] !== null && input[key] !== '') body[key] = Number(input[key]);
	}
	if (Array.isArray(input.langs) ? input.langs.length : input.langs) body.langs = input.langs;
	if (input.publish === true || input.publish === 'true') body.publish = true;
	return body;
}

/** Dropdown of the workspace's QR codes, used by every action that takes a QR code. */
const qrCodeField = (extra = {}) => ({
	key: 'id',
	label: 'QR Code',
	required: true,
	dynamic: 'qr_code_list.id.name',
	helpText: 'Pick a QR code, or map its ID from a previous step.',
	...extra,
});

const sampleQr = {
	id: 'qr_7f3a2c1b9d',
	code: 'AB23CD',
	name: 'Shop window poster',
	type: 'url',
	destination: 'https://example.com/spring-menu',
	state: 'active',
	short_url: 'HTTPS://QRAVATE.PAGE/AB23CD',
	folder_id: null,
	created_at: '2026-11-18T09:30:00.000Z',
	updated_at: '2026-11-18T09:30:00.000Z',
};

const qrOutputFields = [
	{ key: 'id', label: 'ID' },
	{ key: 'code', label: 'Code' },
	{ key: 'name', label: 'Name' },
	{ key: 'destination', label: 'Destination' },
	{ key: 'state', label: 'State' },
	{ key: 'short_url', label: 'Short URL (encoded in the QR code)' },
	{ key: 'created_at', label: 'Created At', type: 'datetime' },
	{ key: 'updated_at', label: 'Updated At', type: 'datetime' },
];

module.exports = { SITE_URL, API_URL, QR_API_URL, qrCodeField, sampleQr, qrOutputFields, LINKS, data, LINK_TYPES, WINE_CATEGORIES, sampleProduct, productOutputFields, sampleElabel, elabelOutputFields, elabelField, elabelInputFields, elabelBody };
