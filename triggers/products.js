'use strict';

const { API_URL, LINKS, data, sampleProduct, productOutputFields } = require('../lib');

// Polling: the latest imported products first; Zapier deduplicates on `id` (the GTIN).
const newProduct = {
	key: 'new_product',
	noun: 'Product',
	display: {
		label: 'New GS1 Product',
		description: `Triggers when a product is added to your QRavate catalogue, with its GS1 QR code. [GS1 Digital Link](${LINKS.gs1}).`,
	},
	operation: {
		perform: async (z) => {
			const response = await z.request({ url: `${API_URL}/products`, params: { order: 'recent', limit: 50 } });
			return data(response).map((p) => ({ id: p.gtin, ...p }));
		},
		sample: { id: sampleProduct.gtin, ...sampleProduct },
		outputFields: productOutputFields,
	},
};

module.exports = { newProduct };
