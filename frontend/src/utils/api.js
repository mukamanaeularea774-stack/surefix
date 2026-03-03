/**
 * API Client - Uses backend API for data
 */

// Vite exposes env variables via import.meta.env
// REACT_APP_API_URL was used historically; adapt for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ── Token Management ──────────────────────────────────────────────────────────
export const getToken = () => localStorage.getItem('token');
export const setToken = (token) => localStorage.setItem('token', token);
export const clearToken = () => localStorage.removeItem('token');

// Helper for making API requests
const fetchApi = async (endpoint, options = {}) => {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || 'Request failed');
    }

    return response.json();
};

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const auth = {
    login: async (credentials) => {
        const data = await fetchApi('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        });
        
        // Backend returns { success, message, data: { token, publicUser } }
        // Need to extract token from nested data
        if (data.token) {
            setToken(data.token);
        }
        
        return {
            success: true,
            token: data.token || data.data?.token,
            user: data.user || data.data?.publicUser || data.data?.user,
        };
    },

    register: async (userData) => {
        // Backend expects fullName, but frontend sends name
        // Map name to fullName for backend compatibility
        const backendData = {
            ...userData,
            fullName: userData.name || userData.fullName,
        };
        
        const data = await fetchApi('/auth/register', {
            method: 'POST',
            body: JSON.stringify(backendData),
        });
        
        // Backend returns { success, message, data: { token, publicUser } } 
        // after email verification, OR returns { success, message, data: { message } }
        // For registration without immediate login, we don't get a token
        // The user needs to verify email first
        
        if (data.token || data.data?.token) {
            const token = data.token || data.data.token;
            setToken(token);
            return {
                success: true,
                token: token,
                user: data.user || data.data?.publicUser || data.data?.user,
            };
        }
        
        // Registration successful but no token (needs email verification)
        return {
            success: true,
            message: data.message || 'Registration successful. Please check your email to verify your account.',
        };
    },

    me: async () => {
        return fetchApi('/auth/me');
    },

    logout: async () => {
        clearToken();
        return { success: true };
    }
};

// ── SHOPS / CENTRES ─────────────────────────────────────────────────────────
export const shops = {
    list: async () => {
        return fetchApi('/centres');
    },

    get: async (id) => {
        return fetchApi(`/centres/${id}`);
    },

    create: async (shopData) => {
        return fetchApi('/centres', {
            method: 'POST',
            body: JSON.stringify(shopData),
        });
    },

    update: async (id, shopData) => {
        return fetchApi(`/centres/${id}`, {
            method: 'PUT',
            body: JSON.stringify(shopData),
        });
    },
};

// ── DEVICES ─────────────────────────────────────────────────────────────────
export const devices = {
    list: async () => {
        return fetchApi('/devices');
    },

    get: async (id) => {
        return fetchApi(`/devices/${id}`);
    },

    create: async (deviceData) => {
        return fetchApi('/devices', {
            method: 'POST',
            body: JSON.stringify(deviceData),
        });
    },

    update: async (id, deviceData) => {
        return fetchApi(`/devices/${id}`, {
            method: 'PUT',
            body: JSON.stringify(deviceData),
        });
    },

    delete: async (id) => {
        return fetchApi(`/devices/${id}`, {
            method: 'DELETE',
        });
    },
};

// ── SERVICES ─────────────────────────────────────────────────────────────────
export const services = {
    list: async (category) => {
        const query = category ? `?category=${category}` : '';
        return fetchApi(`/services${query}`);
    },

    get: async (id) => {
        return fetchApi(`/services/${id}`);
    },

    create: async (serviceData) => {
        return fetchApi('/services', {
            method: 'POST',
            body: JSON.stringify(serviceData),
        });
    },

    update: async (id, serviceData) => {
        return fetchApi(`/services/${id}`, {
            method: 'PUT',
            body: JSON.stringify(serviceData),
        });
    },
};

// ── APPOINTMENTS ─────────────────────────────────────────────────────────────
export const appointments = {
    list: async (filters = {}) => {
        const params = new URLSearchParams(filters).toString();
        const query = params ? `?${params}` : '';
        return fetchApi(`/appointments${query}`);
    },

    get: async (id) => {
        return fetchApi(`/appointments/${id}`);
    },

    create: async (appointmentData) => {
        return fetchApi('/appointments', {
            method: 'POST',
            body: JSON.stringify(appointmentData),
        });
    },

    updateStatus: async (id, statusUpdate) => {
        return fetchApi(`/appointments/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify(statusUpdate),
        });
    },

    cancel: async (id) => {
        return fetchApi(`/appointments/${id}/cancel`, {
            method: 'POST',
        });
    },
};

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
export const dashboard = {
    getStats: async () => {
        return fetchApi('/dashboard/stats');
    },

    getOverview: async () => {
        return fetchApi('/dashboard/overview');
    },
};

// ── PROFILES ─────────────────────────────────────────────────────────────────
export const profiles = {
    getProfile: async () => {
        return fetchApi('/profile');
    },

    updateProfile: async (profileData) => {
        return fetchApi('/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData),
        });
    },
};

// ── REVIEWS ─────────────────────────────────────────────────────────────────
export const reviews = {
    list: async (filters = {}) => {
        const params = new URLSearchParams(filters).toString();
        const query = params ? `?${params}` : '';
        return fetchApi(`/reviews${query}`);
    },

    get: async (id) => {
        return fetchApi(`/reviews/${id}`);
    },

    create: async (reviewData) => {
        return fetchApi('/reviews', {
            method: 'POST',
            body: JSON.stringify(reviewData),
        });
    },
};

// ── NOTIFICATIONS ───────────────────────────────────────────────────────────
export const notifications = {
    list: async () => {
        return fetchApi('/notifications');
    },

    markAsRead: async (id) => {
        return fetchApi(`/notifications/${id}/read`, {
            method: 'POST',
        });
    },

    markAllAsRead: async () => {
        return fetchApi('/notifications/read-all', {
            method: 'POST',
        });
    },
};

export default {
    auth,
    shops,
    devices,
    services,
    appointments,
    dashboard,
    profiles,
    reviews,
    notifications,
};
