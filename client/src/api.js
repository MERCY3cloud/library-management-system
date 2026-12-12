const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, type, status) {
    super(message);
    this.name = 'ApiError';
    this.type = type;
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }

    throw new ApiError(
      `Cannot connect to the API at ${API_URL}. Check that the backend is running.`,
      'network',
    );
  }

  const responseText = await response.text();
  let result = null;

  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      if (response.ok) {
        throw new ApiError('The API returned an invalid response.', 'response');
      }
      result = { message: responseText };
    }
  }

  if (!response.ok) {
    const message = Array.isArray(result?.message)
      ? result.message.join(', ')
      : result?.message || response.statusText;

    throw new ApiError(
      `${message || 'Request failed'} (HTTP ${response.status})`,
      'http',
      response.status,
    );
  }

  return result;
}

export async function authenticatedApiRequest(path, options = {}) {
  const token = localStorage.getItem('access_token');
  if (!token) {
    throw new ApiError('Please log in to continue.', 'auth', 401);
  }

  const headers = new Headers(options.headers);
  headers.set('Authorization', `Bearer ${token}`);

  return apiRequest(path, { ...options, headers });
}

export function getApiErrorMessage(error) {
  if (error instanceof ApiError) {
    return error.message;
  }

  return error?.message || 'An unexpected error occurred.';
}
