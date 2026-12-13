'use strict';

const { API_URL, LINKS, LINK_TYPES, data, sampleProduct, productOutputFields } = require('../lib');

const gtinField = { key: 'gtin', label: 'GTIN (EAN)', required: true, helpText: 'The barcode number: EAN-13, UPC-A, GTIN-14 or EAN-8, check digit included.' };

const syncProduct = {
	key: 'sync_product',
	noun: 'Product',
	display: {
		label: 'Create or Update GS1 Product',
		description: `Adds a product to your QRavate catalogue by its GTIN and creates its GS1 QR code, within your plan. Sending the same GTIN again updates it. [How it works](${LINKS.gs1Product}).`,
	},
	operation: {
		inputFields: [
			gtinField,
			{ key: 'name', label: 'Product Name', required: true },
			{ key: 'product_url', label: 'Product Page URL', required: true, helpText: 'Default link of the QR code when it is created. After that, links are managed in QRavate.' },
			{ key: 'image_url', label: 'Image URL', helpText: 'https only.' },
		],
		perform: async (z, bundle) => {
			const { gtin, name, product_url, image_url } = bundle.inputData;
			const response = await z.request({
				method: 'PUT',
				url: `${API_URL}/products/${encodeURIComponent(String(gtin).replace(/\s/g, ''))}`,
				body: { name, product_url, ...(image_url ? { image_url } : {}) },
			});
			const body = response.data;
			// Quota reached: the product is imported, its QR code waits for a free place or a higher plan.
			return { ...body.data, quota_message: body.quota?.message ?? null, pricing_url: body.quota ? LINKS.pricing : null };
		},
		sample: { ...sampleProduct, quota_message: null, pricing_url: null },
		outputFields: [...productOutputFields, { key: 'quota_message', label: 'Quota Message (QR code waiting)' }],
	},
};

const setProductLink = {
	key: 'set_product_link',
	noun: 'Product Link',
	display: {
		label: 'Set GS1 Product Link',
		description: `Adds or replaces one link of a GS1 product, such as its digital product passport (DPP), instructions or recall page. The phone opens it from the same QR code. [Digital product passport](${LINKS.dpp}).`,
	},
	operation: {
		inputFields: [
			{ ...gtinField, helpText: 'GTIN of a product that already has its GS1 QR code in QRavate.' },
			{ key: 'type', label: 'Link Type', required: true, choices: LINK_TYPES, default: 'gs1:dpp', helpText: `[Link types](${LINKS.gs1Links}).` },
			{ key: 'url', label: 'URL', helpText: 'Leave empty to remove the link of this type (and language).' },
			{ key: 'lang', label: 'Language', helpText: 'Optional two-letter code (fr, en…): one link per type and language.' },
			{ key: 'title', label: 'Title', helpText: 'Shown when several links are offered.' },
		],
		perform: async (z, bundle) => {
			const { gtin, type, url, lang, title } = bundle.inputData;
			const link = { type, url: url ?? '', ...(lang ? { lang } : {}), ...(title ? { title } : {}) };
			const response = await z.request({
				method: 'PATCH',
				url: `${API_URL}/products/${encodeURIComponent(String(gtin).replace(/\s/g, ''))}/links`,
				body: { links: [link] },
			});
			return data(response);
		},
		sample: sampleProduct,
		outputFields: productOutputFields,
	},
};

module.exports = { syncProduct, setProductLink };
