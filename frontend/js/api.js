/**
 * API Client — Fetch wrapper with JWT token management
 */
const API = (() => {
  const BASE_URL = '/api/v1';

  // Get stored JWT token
  const getToken = () => localStorage.getItem('token');

  // Set JWT token
  const setToken = (token) => localStorage.setItem('token', token);

  // Remove JWT token
  const removeToken = () => localStorage.removeItem('token');

  // Get stored user
  const getUser = () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  };

  // Set user
  const setUser = (user) => localStorage.setItem('user', JSON.stringify(user));

  // Remove user
  const removeUser = () => localStorage.removeItem('user');

  /**
   * Make an API request
   */
  const request = async (endpoint, options = {}) => {
    const url = `${BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    // Attach JWT token if present
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle 401 — token expired or invalid
        if (response.status === 401) {
          removeToken();
          removeUser();
          // Trigger auth screen
          if (typeof App !== 'undefined' && App.showAuth) {
            App.showAuth();
            Toast.error('Session expired. Please log in again.');
          }
        }
        throw { status: response.status, ...data };
      }

      return data;
    } catch (error) {
      if (error.status) throw error;
      throw { success: false, message: 'Network error. Please check your connection.' };
    }
  };

  // HTTP method shortcuts
  const get = (endpoint) => request(endpoint, { method: 'GET' });

  const post = (endpoint, body) =>
    request(endpoint, { method: 'POST', body: JSON.stringify(body) });

  const put = (endpoint, body) =>
    request(endpoint, { method: 'PUT', body: JSON.stringify(body) });

  const del = (endpoint) => request(endpoint, { method: 'DELETE' });

  return {
    get, post, put, del,
    getToken, setToken, removeToken,
    getUser, setUser, removeUser
  };
})();

/**
 * Toast notification system
 */
const Toast = (() => {
  const container = document.getElementById('toast-container');

  const show = (message, type = 'info') => {
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;
    container.appendChild(toast);

    // Auto-remove after animation
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 4000);
  };

  return {
    success: (msg) => show(msg, 'success'),
    error: (msg) => show(msg, 'error'),
    info: (msg) => show(msg, 'info')
  };
})();

/**
 * Loading overlay
 */
const Loading = (() => {
  const overlay = document.getElementById('loading-overlay');

  return {
    show: () => overlay.classList.remove('hidden'),
    hide: () => overlay.classList.add('hidden')
  };
})();
