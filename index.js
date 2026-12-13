'use strict';

const authentication = require('./authentication');
const { addBearer, handleErrors } = require('./middleware');
const products = require('./triggers/products');
const elabels = require('./triggers/elabels');
const productCreates = require('./creates/products');
const elabelCreates = require('./creates/elabels');
const productSearches = require('./searches/products');
const elabelSearches = require('./searches/elabels');

const byKey = (items) => Object.fromEntries(Object.values(items).map((item) => [item.key, item]));

module.exports = {
	version: require('./package.json').version,
	platformVersion: require('zapier-platform-core').version,
	authentication,
	beforeRequest: [addBearer],
	afterResponse: [handleErrors],
	triggers: byKey({ ...products, ...elabels }),
	creates: byKey({ ...productCreates, ...elabelCreates }),
	searches: byKey({ ...productSearches, ...elabelSearches }),
	searchOrCreates: {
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
