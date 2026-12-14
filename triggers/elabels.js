'use strict';

const { API_URL, LINKS, data, sampleElabel, elabelOutputFields } = require('../lib');

const list = (z, params) => z.request({ url: `${API_URL}/elabels`, params: { limit: 100, ...params } }).then(data);

const newElabel = {
	key: 'new_elabel',
	noun: 'E-label',
	display: {
		label: 'New Wine E-label',
		description: `Triggers when a wine e-label is created in QRavate, as a draft or published. Essential, Pro and Max plans. [Wine e-labels](${LINKS.elabel}).`,
	},
	operation: {
		perform: (z) => z.request({ url: `${API_URL}/triggers/elabels` }).then(data),
		sample: sampleElabel,
		outputFields: elabelOutputFields,
	},
};

// Each publication is a new version: the id includes it, so every new version triggers once.
const elabelPublished = {
	key: 'elabel_published',
	noun: 'E-label',
	display: {
		label: 'Wine E-label Published',
		description: 'Triggers when a wine e-label is published, and again for each new version. Essential, Pro and Max plans.',
	},
	operation: {
		perform: async (z) => data(await z.request({ url: `${API_URL}/triggers/elabels-published` })).map((e) => ({ ...e, id: `${e.id}-v${e.version}`, elabel_id: e.id })),
		sample: { ...sampleElabel, id: `${sampleElabel.id}-v1`, elabel_id: sampleElabel.id },
		outputFields: [{ key: 'elabel_id', label: 'E-label ID' }, ...elabelOutputFields.filter((f) => f.key !== 'id')],
	},
};

// Hidden trigger that feeds the e-label dropdown of the actions.
const elabelList = {
	key: 'elabel_list',
	noun: 'E-label',
	display: { label: 'List E-labels', description: 'Lists the workspace’s e-labels for dropdowns.', hidden: true },
	operation: {
		perform: async (z) => (await list(z, {})).map((e) => ({ id: e.id, name: [e.name, e.vintage].filter(Boolean).join(' ') })),
		sample: { id: sampleElabel.id, name: 'Les Pins red 2024' },
	},
};

module.exports = { newElabel, elabelPublished, elabelList };
