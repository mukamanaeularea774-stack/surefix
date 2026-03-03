// Auth Service
import api from './api';

const authService = {
    register: async(name, email, password, role) => {
        try {
            const response = await api.register({ name, email, password, role });
            // Backend returns { success, message, token, user } inside response.data
            const data = response.data;
            if (!data || !data.success) {
                throw new Error(data?.message || 'Registration failed');
            }
            const token = data.token;
            const user = data.user;
            if (token) {
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
            }
            return { success: data.success, message: data.message, user, token };
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        }
    },

    login: async(email, password) => {
        try {
            const response = await api.login({ email, password });
            // Backend returns { success, message, token, user } inside response.data
            const data = response.data;
            if (!data || !data.success) {
                throw new Error(data?.message || 'Invalid credentials');
            }
            const token = data.token;
            const user = data.user;
            if (token) {
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
            }
            return { success: data.success, message: data.message, user, token };
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    getToken: () => localStorage.getItem('token'),

    getUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }
};

export default authService;
