const API_BASE = 'http://localhost:5000';

async function request(endpoint, options = {}) {
	const url = `${API_BASE}${endpoint}`;
	const config = {
		headers: {
			'Content-Type': 'application/json',
		},
		...options,
	};

	if (config.body && typeof config.body === 'object') {
		config.body = JSON.stringify(config.body);
	}

	try {
		const response = await fetch(url, config);
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		return await response.json();
	} catch (error) {
		console.error('API request failed:', error);
		throw error;
	}
}

export const api = {
	// Books
	books: {
		create: (data) => request('/api/books', { method: 'POST', body: data }),
		list: ({ q, available, genre, page, limit } = {}) => {
			const params = new URLSearchParams();
			if (q) params.set('q', q);
			if (available !== undefined) params.set('available', available);
			if (genre) params.set('genre', genre);
			if (page) params.set('page', page);
			if (limit) params.set('limit', limit);
			const query = params.toString();
			return request(`/api/books${query ? `?${query}` : ''}`);
		},
		get: (id) => request(`/api/books/${id}`),
		update: (id, data) => request(`/api/books/${id}`, { method: 'PUT', body: data }),
		delete: (id) => request(`/api/books/${id}`, { method: 'DELETE' }),
	},
	// Borrow/Return
	borrow: {
		create: (data) => request('/api/borrow', { method: 'POST', body: data }),
		return: (borrowLogId) => request('/api/return', { method: 'POST', body: { borrowLogId } }),
		list: ({ status, borrowerEmail, page, limit } = {}) => {
			const params = new URLSearchParams();
			if (status) params.set('status', status);
			if (borrowerEmail) params.set('borrowerEmail', borrowerEmail);
			if (page) params.set('page', page);
			if (limit) params.set('limit', limit);
			const query = params.toString();
			return request(`/api/borrows${query ? `?${query}` : ''}`);
		},
		overdue: () => request('/api/overdue'),
	},
};
