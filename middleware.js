'use strict';

const addBearer = (request, z, bundle) => {
	if (bundle.authData.access_token) request.headers.Authorization = `Bearer ${bundle.authData.access_token}`;
	request.headers.Accept = 'application/json';
	return request;
};

/** Turns QRavate errors ({ error: { message, code } }) into readable Zapier errors. */
const handleErrors = (response, z) => {
	if (response.status < 400 || response.skipThrowForStatus) return response;
	// The OAuth endpoints answer in their own format, handled by Zapier.
	if (response.request.url.includes('/oauth/')) return response;
	let error = {};
	try {
		error = JSON.parse(response.content).error ?? {};
	} catch {
		// Not JSON: keep the generic message.
	}
	const message = error.message || `QRavate API error (HTTP ${response.status}).`;
	// 401: Zapier refreshes the token (autoRefresh) and retries. When the connection was removed in QRavate, the
	// refresh fails too and Zapier asks the user to reconnect.
	if (response.status === 401) throw new z.errors.RefreshAuthError(message);
	if (response.status === 429) throw new z.errors.ThrottledError(message, 60);
	throw new z.errors.Error(message, error.code || 'ApiError', response.status);
};

module.exports = { addBearer, handleErrors };
