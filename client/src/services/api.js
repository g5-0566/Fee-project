import { handleMockRequest } from './mockData.js';

// Where the Express API lives:
//  - VITE_API_URL when set (e.g. a separately hosted API)
//  - '/api' in a production build (Vercel serves the API on the same domain)
//  - the local server while developing
const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://127.0.0.1:5000/api');

// The in-browser demo database is only a fallback for demos (GitHub Pages) and local
// development. A real deployment leaves VITE_ALLOW_MOCK unset, so a failing API shows
// an error instead of silently saving data in the browser.
const ALLOW_MOCK = import.meta.env.VITE_ALLOW_MOCK === 'true' || import.meta.env.DEV;
const MOCK_ONLY = import.meta.env.PROD && import.meta.env.VITE_ALLOW_MOCK === 'true' && !import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem(options.staff ? 'queless_staff_token' : 'queless_customer_token');

  if (MOCK_ONLY) return handleMockRequest(path, options);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: options.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const data = await response.json().catch(() => null);
    if (data === null && response.ok) {
      // e.g. a static host answering /api with index.html: the API is not really there
      throw new ApiError('The server returned an unexpected response.', response.status);
    }
    if (!response.ok) {
      // If server returned 404/500/etc when backend exists but endpoint not found, throw ApiError
      throw new ApiError(data?.message || 'Request failed', response.status);
    }
    return data;
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    // If it is an explicit ApiError with a status from an active backend, throw it
    if (err instanceof ApiError) {
      throw err;
    }
    if (!ALLOW_MOCK) {
      throw new ApiError('Cannot reach the server. Please check your connection and try again.', 0);
    }
    // If it's a network/connection failure (e.g. Failed to fetch on GitHub Pages / offline backend), fall back to in-browser mock
    console.warn(`[QueLess API] Network error connecting to ${API_BASE}${path}. Switching to in-browser Mock DB engine.`, err);
    return await handleMockRequest(path, options);
  }
}

