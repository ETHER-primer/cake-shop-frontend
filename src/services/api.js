import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    headers: {
        Accept: 'application/json',
    }
});

// 1. Request Interceptor: Menyisipkan token otomatis
api.interceptors.request.use(
    (config) => {
        config.headers = config.headers ? { ...config.headers } : {};

        // 🔧 Jika body adalah FormData, biarkan browser/axios menetapkan Content-Type otomatis.
        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
            delete config.headers['content-type'];
        } else {
            if (!config.headers['Content-Type'] && !config.headers['content-type']) {
                config.headers['Content-Type'] = 'application/json';
            }
        }

        // 🔑 PERBAIKAN: Kecualikan juga rute callback / auth jika ada request internal
        if (
            config.url.includes('/login') || 
            config.url.includes('/admin/login') ||
            config.url.includes('/auth/google')
        ) {
            return config;
        }

        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 2. Response Interceptor: Menangani token hangus / 401 Unauthorized
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        const originalRequest = error.config;

        if (error.response && error.response.status === 401) {
            // 🔑 PERBAIKAN UTAMA: Jika 401 terjadi pada login ATAU request verifikasi '/me' pertama kali saat URL mengandung callback Google, JANGAN DIINTERUPSI!
            if (
                originalRequest.url.includes('/login') || 
                originalRequest.url.includes('/admin/login') ||
                window.location.pathname.includes('/auth/google/callback')
            ) {
                return Promise.reject(error);
            }

            console.warn("Sesi habis atau Token tidak valid. Menghapus token...");
            localStorage.removeItem('token');
            
            const currentPath = window.location.pathname;
            if (!currentPath.includes('/login')) {
                if (currentPath.startsWith('/admin')) {
                    window.location.href = '/admin/login';
                } else {
                    window.location.href = '/login';
                }
            }
        }
        return Promise.reject(error);
    }
);

export default api;