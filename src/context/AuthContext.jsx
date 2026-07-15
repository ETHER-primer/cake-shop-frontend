import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

// Jalur relatif keluar 1 folder (../) lalu masuk ke folder components
import PageLoader from '../components/PageLoader.jsx';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 🔑 PERBAIKAN: Jika sedang di halaman Google callback, JANGAN verifikasi token sekarang.
        // GoogleCallback component akan menghandle token dari URL params, menyimpannya,
        // lalu memanggil setUserFromGoogle. Kita cukup tunggu.
        if (window.location.pathname.includes('/auth/google/callback')) {
            setLoading(false);
            return;
        }

        const token = localStorage.getItem('token');
        if (token) {
            // Pastikan token terpasang saat inisialisasi pertama aplikasi
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            api.get('/me')
                .then(res => setUser(res.data))
                .catch(() => {
                    localStorage.removeItem('token');
                    setUser(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, password, role = 'user') => {
        const endpoint = role === 'admin' ? '/admin/login' : '/login';
        const res = await api.post(endpoint, { email, password });
        
        localStorage.setItem('token', res.data.token);
        
        // 🔑 Sinkronisasi token ke Axios setelah login manual
        api.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
        setUser(res.data.user);
        
        return res.data;
    };

    const register = async (data) => {
        const res = await api.post('/register', data);
        localStorage.setItem('token', res.data.token);
        
        // 🔑 Sinkronisasi token ke Axios setelah register
        api.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
        setUser(res.data.user);
        return res.data;
    };

    const logout = async () => {
        try {
            await api.post('/logout');
        } catch (err) {
            console.error("Gagal request logout ke backend:", err);
        } finally {
            localStorage.removeItem('token');
            // Hapus token dari header Axios saat logout
            delete api.defaults.headers.common['Authorization'];
            setUser(null);
        }
    };

    // 🔑 PERBAIKAN UTAMA: Ambil token baru dan paksa Axios menggunakannya sekarang juga!
    const setUserFromGoogle = (userData) => {
        setUser(userData);
        const token = localStorage.getItem('token');
        if (token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
    };

    if (loading) {
        return <PageLoader />;
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, setUserFromGoogle }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}