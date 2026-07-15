import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function AdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(false);

    try {
        setLoading(true);
        localStorage.clear(); // Buang sisa-sisa session user biasa (jika ada)

        // 💡 PANGGIL CONTEXT: Kirim email, password, dan beri tahu kalau ini 'admin'
        const data = await login(email.trim(), password, 'admin');
        
        // Proteksi tambahan di sisi frontend (opsional tapi bagus untuk double-safety)
        if (data.user.role !== 'admin') {
            alert('Akses Ditolak! Anda bukan Administrator.');
            localStorage.clear();
            return;
        }

        alert('Login Berhasil. Selamat Datang Admin!');
        navigate('/admin/dashboard');

    } catch (err) {
        console.error("Error Login Admin:", err);
        if (err.response?.status === 401) {
            alert('Kredensial Salah! Akun Admin tidak ditemukan.');
        } else if (err.response?.status === 403) {
            alert('Akses Ditolak! Email ini terdaftar sebagai User biasa, bukan Admin.');
        } else {
            alert(err.response?.data?.message || 'Gagal terhubung ke server.');
        }
    } finally {
        setLoading(false);
    }
};

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.logoArea}><i className="fi fi-rr-cake-birthday"></i> Admin Panel</div>
                <h2 style={styles.title}>Masuk ke Sistem</h2>
                <p style={styles.subtitle}>Gunakan akun administrator untuk mengelola toko kue</p>
                
                <form onSubmit={handleAdminLogin} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Email Admin</label>
                        <input
                            type="email"
                            placeholder="email@gmail.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={styles.input}
                            required
                        />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Password</label>
                        <input
                            type="password"
                            placeholder="1234abcd"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={styles.input}
                            required
                        />
                    </div>
                    <button type="submit" disabled={loading} style={styles.btn}>
                        {loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
                    </button>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex', 
        minHeight: '100vh', 
        width: '100vw', // 💡 Menjamin halaman login admin juga full layar
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: '#0f172a', // Tema gelap khusus admin
        fontFamily: "'Segoe UI', Roboto, sans-serif",
        margin: 0,
        padding: 0,
        boxSizing: 'border-box'
    },
    card: {
        background: '#ffffff', 
        padding: '40px', 
        borderRadius: '16px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.3)', 
        width: '100%', 
        maxWidth: '420px',
        boxSizing: 'border-box'
    },
    logoArea: {
        fontSize: '24px',
        fontWeight: 'bold',
        color: '#e91e8c',
        textAlign: 'center',
        marginBottom: '20px'
    },
    title: { margin: '0 0 6px 0', fontSize: '20px', color: '#1e293b', textAlign: 'center', fontWeight: '600' },
    subtitle: { margin: '0 0 30px 0', fontSize: '13px', color: '#64748b', textAlign: 'center', lineHeight: '1.5' },
    form: { display: 'flex', flexDirection: 'column', gap: '20px' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px', textAlign: 'left' },
    label: { fontSize: '12px', fontWeight: '600', color: '#475569' },
    input: { 
        padding: '12px 16px', 
        borderRadius: '8px', 
        border: '1px solid #cbd5e1', 
        fontSize: '14px',
        outline: 'none',
        backgroundColor: '#475569'
    },
    btn: {
        padding: '14px', 
        background: '#1e1b4b', // Warna senada dengan sidebar navigasi admin Anda
        color: 'white', 
        border: 'none',
        borderRadius: '8px', 
        fontSize: '14px', 
        fontWeight: 'bold', 
        cursor: 'pointer',
        marginTop: '10px',
        transition: 'background 0.2s'
    }
};