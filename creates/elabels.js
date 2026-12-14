'use strict';

const { API_URL, LINKS, data, sampleElabel, elabelOutputFields, elabelField, elabelInputFields, elabelBody } = require('../lib');

const createElabel = {
	key: 'create_elabel',
	noun: 'E-label',
	display: {
		label: 'Create Wine E-label',
		description: `Creates a wine e-label (ingredients and nutrition, in the EU languages you sell in) with its regulatory QR code, and publishes it if you ask. [Create an e-label](${LINKS.elabelCreate}).`,
	},
	operation: {
		inputFields: elabelInputFields(true),
		perform: async (z, bundle) => data(await z.request({ method: 'POST', url: `${API_URL}/elabels`, body: elabelBody(bundle.inputData) })),
		sample: sampleElabel,
		outputFields: elabelOutputFields,
	},
};

const updateElabel = {
	key: 'update_elabel',
	noun: 'E-label',
	display: {
		label: 'Update Wine E-label',
		description: 'Updates the draft of an e-label: only the fields you fill in change. The online page changes when you publish.',
	},
	operation: {
		inputFields: [elabelField(), ...elabelInputFields(false)],
		perform: async (z, bundle) => data(await z.request({ method: 'PATCH', url: `${API_URL}/elabels/${encodeURIComponent(bundle.inputData.id)}`, body: elabelBody(bundle.inputData) })),
		sample: sampleElabel,
		outputFields: elabelOutputFields,
	},
};

const publishElabel = {
	key: 'publish_elabel',
	noun: 'E-label',
	display: {
		label: 'Publish Wine E-label',
		description: `Publishes the draft of an e-label: a new version, online at the next scan, hosted for 10 years. Refused with the reason if the e-label is incomplete. [Publishing](${LINKS.elabelPublish}).`,
	},
	operation: {
		inputFields: [elabelField(), { key: 'note', label: 'Version Note', helpText: 'What changed, kept in the version history.' }],
		perform: async (z, bundle) =>
			data(await z.request({ method: 'POST', url: `${API_URL}/elabels/${encodeURIComponent(bundle.inputData.id)}/publish`, body: bundle.inputData.note ? { note: bundle.inputData.note } : {} })),
		sample: sampleElabel,
		outputFields: elabelOutputFields,
	},
};

module.exports = { createElabel, updateElabel, publishElabel };
