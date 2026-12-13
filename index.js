'use strict';

const authentication = require('./authentication');
const { addBearer, handleErrors } = require('./middleware');
const products = require('./triggers/products');
const elabels = require('./triggers/elabels');
const productCreates = require('./creates/products');
const elabelCreates = require('./creates/elabels');
const productSearches = require('./searches/products');
const qrHooks = require('./triggers/qr_hooks');
const qrCodeList = require('./triggers/qr_code_list');
const qrCreates = require('./creates/qr_codes');
const qrSearches = require('./searches/qr_codes');
const elabelSearches = require('./searches/elabels');

const byKey = (items) => Object.fromEntries(Object.values(items).map((item) => [item.key, item]));

module.exports = {
	version: require('./package.json').version,
	platformVersion: require('zapier-platform-core').version,
	authentication,
	beforeRequest: [addBearer],
	afterResponse: [handleErrors],
	triggers: byKey({ ...qrHooks, qrCodeList, ...products, ...elabels }),
	creates: byKey({ ...qrCreates, ...productCreates, ...elabelCreates }),
	searches: byKey({ ...qrSearches, ...productSearches, ...elabelSearches }),
	searchOrCreates: {
		find_qr_code: {
			key: 'find_qr_code',
			display: { label: 'Find or Create QR Code', description: 'Finds a QR code by name, or creates it if none is found.' },
			search: 'find_qr_code',
			create: 'create_qr_code',
		},
		find_elabel: {
			key: 'find_elabel',
			display: { label: 'Find or Create Wine E-label', description: 'Finds an e-label by internal code, GTIN or name, or creates it if none is found.' },
			search: 'find_elabel',
			create: 'create_elabel',
		},
		find_product: {
			key: 'find_product',
			display: { label: 'Find or Create GS1 Product', description: 'Finds a product by its GTIN, or adds it to the catalogue with its GS1 QR code.' },
			search: 'find_product',
			create: 'sync_product',
		},
	},
};
