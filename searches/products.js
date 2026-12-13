'use strict';

const { API_URL, data, sampleProduct, productOutputFields } = require('../lib');

const findProduct = {
	key: 'find_product',
	noun: 'Product',
	display: {
		label: 'Find GS1 Product',
		description: 'Finds a product of your QRavate catalogue by its GTIN, with its QR code as SVG and PNG.',
	},
	operation: {
		inputFields: [{ key: 'gtin', label: 'GTIN (EAN)', required: true }],
		perform: async (z, bundle) => {
			const response = await z.request({ url: `${API_URL}/products/${encodeURIComponent(String(bundle.inputData.gtin).replace(/\s/g, ''))}`, skipThrowForStatus: true });
			if (response.status === 404) return [];
			response.throwForStatus();
			const product = data(response);
			const { images, ...rest } = product;
			return [{ ...rest, qr_png: images?.png ?? null, qr_svg: images?.svg ?? null }];
		},
		sample: { ...sampleProduct, qr_png: 'data:image/png;base64,iVBORw0KGgo…', qr_svg: '<svg xmlns="http://www.w3.org/2000/svg">…</svg>' },
		outputFields: [...productOutputFields, { key: 'qr_png', label: 'QR Code PNG (data URL)' }, { key: 'qr_svg', label: 'QR Code SVG' }],
	},
};

module.exports = { findProduct };
