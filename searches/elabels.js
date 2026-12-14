'use strict';

const { API_URL, data, sampleElabel, elabelOutputFields } = require('../lib');

const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

const findElabel = {
	key: 'find_elabel',
	noun: 'E-label',
	display: {
		label: 'Find Wine E-label',
		description: 'Finds an e-label by its internal code (SKU), its GTIN, or its name and vintage.',
	},
	operation: {
		inputFields: [
			{ key: 'query', label: 'Name, Internal Code or GTIN', required: true },
			{ key: 'vintage', label: 'Vintage', helpText: 'Optional: narrows the search to one vintage.' },
		],
		perform: async (z, bundle) => {
			const q = norm(bundle.inputData.query);
			const digits = q.replace(/\D/g, '');
			const all = data(await z.request({ url: `${API_URL}/elabels`, params: { limit: 100 } }));
			const exact = all.filter((e) => norm(e.ref) === q || (digits.length >= 8 && e.gtin && e.gtin.endsWith(digits)) || norm(e.name) === q);
			const found = (exact.length ? exact : all.filter((e) => norm(e.name).includes(q))).filter((e) => !bundle.inputData.vintage || norm(e.vintage) === norm(bundle.inputData.vintage));
			return found;
		},
		sample: sampleElabel,
		outputFields: elabelOutputFields,
	},
};

module.exports = { findElabel };
