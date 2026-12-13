'use strict';

const { API_URL, SITE_URL } = require('./lib');

// OAuth 2.0 with QRavate (authorization code, PKCE, refresh token). The token has the products:sync scope only:
// the Products space (GS1 products and links, e-labels), from the Free plan, nothing else in the account.
// CLIENT_ID and CLIENT_SECRET: the confidential client registered for Zapier (see README), set with `zapier env:set`.
module.exports = {
	type: 'oauth2',
	oauth2Config: {
		authorizeUrl: {
			url: `${SITE_URL}/oauth/authorize`,
			params: {
				client_id: '{{process.env.CLIENT_ID}}',
				state: '{{bundle.inputData.state}}',
				redirect_uri: '{{bundle.inputData.redirect_uri}}',
				response_type: 'code',
				scope: 'products:sync',
				platform: 'zapier',
			},
		},
		getAccessToken: {
			url: `${SITE_URL}/oauth/token`,
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
			body: {
				grant_type: 'authorization_code',
				code: '{{bundle.inputData.code}}',
				redirect_uri: '{{bundle.inputData.redirect_uri}}',
				client_id: '{{process.env.CLIENT_ID}}',
				client_secret: '{{process.env.CLIENT_SECRET}}',
			},
		},
		refreshAccessToken: {
			url: `${SITE_URL}/oauth/token`,
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
			body: {
				grant_type: 'refresh_token',
				refresh_token: '{{bundle.authData.refresh_token}}',
				client_id: '{{process.env.CLIENT_ID}}',
				client_secret: '{{process.env.CLIENT_SECRET}}',
			},
		},
		scope: 'products:sync',
		autoRefresh: true,
		enablePkce: true,
	},
	test: { url: `${API_URL}/connection` },
	connectionLabel: '{{json.data.workspace.name}}',
};
