import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

// ====== IMPORT PACKAGES SKELETON ======
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export default function Profile() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');
    const [activeTab, setActiveTab] = useState('profile'); // 'profile' atau 'password'

    // State form profil
    const [profileForm, setProfileForm] = useState({
        name: '', phone: '', address: ''
    });

    // State form ganti password
    const [passwordForm, setPasswordForm] = useState({
        current_password: '', new_password: '', new_password_confirmation: ''
    });

    // Ambil data profil user saat halaman dibuka
    useEffect(() => {
        api.get('/profile')
            .then(res => {
                const u = res.data;
                // Isi form dengan data profil yang sudah ada
                setProfileForm({
                    name:    u.name    || '',
                    phone:   u.phone   || '',
                    address: u.address || '',
                });
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    // Submit update profil
    const handleProfileSubmit = async () => {
        try {
            const res = await api.put('/profile', profileForm);
            setMessage(<><i className="fi fi-rr-check-circle"></i> Profil berhasil diupdate!</>);
            setMessageType('success');
        } catch (err) {
            setMessage(<><i className="fi fi-rr-cross-circle"></i> {err.response?.data?.message || 'Gagal update profil.'}</>);
            setMessageType('error');
        }
    };

    // Submit ganti password
    const handlePasswordSubmit = async () => {
        // Validasi konfirmasi password di frontend sebelum kirim ke backend
        if (passwordForm.new_password !== passwordForm.new_password_confirmation) {
            setMessage(<><i className="fi fi-rr-cross-circle"></i> Konfirmasi password tidak cocok!</>);
            setMessageType('error');
            return;
        }
        try {
            await api.put('/profile/change-password', passwordForm);
            setMessage(<><i className="fi fi-rr-check-circle"></i> Password berhasil diubah!</>);
            setMessageType('success');
            // Reset form password setelah berhasil
            setPasswordForm({ current_password:'', new_password:'', new_password_confirmation:'' });
        } catch (err) {
            setMessage(<><i className="fi fi-rr-cross-circle"></i> {err.response?.data?.message || 'Gagal ganti password.'}</>);
            setMessageType('error');
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div style={styles.container}>
            {/* Navbar - Tampil instan sejak awal */}
            <div style={styles.navbar}>
                <button style={styles.backBtn} onClick={() => navigate('/home')}>← Kembali</button>
                <h2 style={styles.logo}><i className="fi fi-rr-user"></i> Profil Saya</h2>
                <div style={{ width: 120 }} />
            </div>

            <div style={styles.content}>
                {loading ? (
                    // 1. TAMPILAN SKELETON JIKA DATA PROFIL SEDANG DIALIRKAN
                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                        {/* Skeleton Card Info User */}
                        <div style={styles.profileCard}>
                            <div style={{ margin: '0 auto 16px', width: '80px', height: '80px' }}>
                                <Skeleton circle width={80} height={80} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                            </div>
                            <div style={{ width: '50%', margin: '0 auto 8px' }}>
                                <Skeleton height={22} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                            </div>
                            <div style={{ width: '40%', margin: '0 auto 14px' }}>
                                <Skeleton height={14} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                            </div>
                            <div style={{ width: '20%', margin: '0 auto' }}>
                                <Skeleton height={22} radius={20} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                            </div>
                        </div>

                        {/* Skeleton Form Card */}
                        <div style={styles.tabContainer}>
                            <div style={{ ...styles.tabs, marginBottom: '24px' }}>
                                <div style={{ padding: '12px 24px', width: '120px' }}>
                                    <Skeleton height={16} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                </div>
                                <div style={{ padding: '12px 24px', width: '140px' }}>
                                    <Skeleton height={16} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                </div>
                            </div>
                            
                            {[1, 2, 3].map((n) => (
                                <div key={n} style={{ marginBottom: '16px' }}>
                                    <div style={{ width: '25%', marginBottom: '6px' }}>
                                        <Skeleton height={14} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                    </div>
                                    <Skeleton height={n === 3 ? 80 : 42} radius={8} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                </div>
                            ))}
                            <Skeleton height={46} radius={8} baseColor="#f0f0f0" highlightColor="#f8f8f8" style={{ marginTop: '8px' }} />
                        </div>
                    </div>
                ) : (
                    // 2. DATA UTAMA PROFIL ASLI JIKA SELESAI LOADING
                    <>
                        {/* Card info user */}
                        <div style={styles.profileCard}>
                            { (user?.avatar || user?.image || user?.profile_image) ? (
                                <img
                                    src={user.avatar || user.image || user.profile_image}
                                    alt={user?.name}
                                    style={styles.avatarImg}
                                />
                            ) : (
                                <div style={styles.avatar}>
                                    {user?.name?.charAt(0).toUpperCase()}
                                </div>
                            ) }
                            <h3 style={styles.userName}>{user?.name}</h3>
                            <p style={styles.userEmail}>{user?.email}</p>
                            <span style={styles.roleBadge}>
                                {user?.role === 'admin' ? <><i className="fi fi-rr-crown"></i> Admin</> : <><i className="fi fi-rr-shopping-bag"></i> User</>}
                            </span>
                        </div>

                        {/* Tab navigation */}
                        <div style={styles.tabContainer}>
                            <div style={styles.tabs}>
                                <div>
                                    <button
                                        style={{
                                            ...styles.tab,
                                            borderBottom: activeTab === 'profile' ? '3px solid #e91e8c' : '3px solid transparent',
                                            color: activeTab === 'profile' ? '#e91e8c' : '#666'
                                        }}
                                        onClick={() => setActiveTab('profile')}
                                    >
                                        <i className="fi fi-rr-pencil"></i> Edit Profil
                                    </button>
                                </div>
                                <div>
                                    <button
                                        style={{
                                            ...styles.tab,
                                            borderBottom: activeTab === 'password' ? '3px solid #e91e8c' : '3px solid transparent',
                                            color: activeTab === 'password' ? '#e91e8c' : '#666'
                                        }}
                                        onClick={() => setActiveTab('password')}
                                    >
                                        <i className="fi fi-rr-lock"></i> Ganti Password
                                    </button>
                                </div>
                            </div>

                            {/* Pesan sukses/error */}
                            {message && (
                                <div style={{
                                    ...styles.message,
                                    background: messageType === 'success' ? '#e8f5e9' : '#ffebee',
                                    color: messageType === 'success' ? '#2e7d32' : '#c62828'
                                }}>
                                    {message}
                                </div>
                            )}

                            {/* Tab Edit Profil */}
                            {activeTab === 'profile' && (
                                <div style={styles.formCard}>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Nama Lengkap</label>
                                        <input
                                            style={styles.input}
                                            type="text"
                                            value={profileForm.name}
                                            onChange={e => setProfileForm({...profileForm, name: e.target.value})}
                                            placeholder="Nama lengkap"
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>No. Telepon</label>
                                        <input
                                            style={styles.input}
                                            type="text"
                                            value={profileForm.phone}
                                            onChange={e => setProfileForm({...profileForm, phone: e.target.value})}
                                            placeholder="Contoh: 08123456789"
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Alamat</label>
                                        <textarea
                                            style={styles.textarea}
                                            value={profileForm.address}
                                            onChange={e => setProfileForm({...profileForm, address: e.target.value})}
                                            placeholder="Alamat lengkap untuk pengiriman"
                                            rows={4}
                                        />
                                    </div>
                                    <button style={styles.saveBtn} onClick={handleProfileSubmit}>
                                        <i className="fi fi-rr-disk"></i> Simpan Perubahan
                                    </button>
                                </div>
                            )}

                            {/* Tab Ganti Password */}
                            {activeTab === 'password' && (
                                <div style={styles.formCard}>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Password Lama</label>
                                        <input
                                            style={styles.input}
                                            type="password"
                                            value={passwordForm.current_password}
                                            onChange={e => setPasswordForm({...passwordForm, current_password: e.target.value})}
                                            placeholder="Masukkan password lama"
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Password Baru</label>
                                        <input
                                            style={styles.input}
                                            type="password"
                                            value={passwordForm.new_password}
                                            onChange={e => setPasswordForm({...passwordForm, new_password: e.target.value})}
                                            placeholder="Minimal 6 karakter"
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Konfirmasi Password Baru</label>
                                        <input
                                            style={styles.input}
                                            type="password"
                                            value={passwordForm.new_password_confirmation}
                                            onChange={e => setPasswordForm({...passwordForm, new_password_confirmation: e.target.value})}
                                            placeholder="Ulangi password baru"
                                        />
                                    </div>
                                    <button style={styles.saveBtn} onClick={handlePasswordSubmit}>
                                        <i className="fi fi-rr-lock"></i> Ganti Password
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Shortcut navigasi - Tetap berada di bawah */}
                <div style={styles.shortcuts}>
                    <button style={styles.shortcutBtn} onClick={() => navigate('/orders')}>
                        <i className="fi fi-rr-box"></i> Riwayat Pesanan
                    </button>
                    <button style={styles.shortcutBtn} onClick={() => navigate('/cart')}>
                        <i className="fi fi-rr-shopping-cart"></i> Keranjang
                    </button>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        background: '#f9f9f9',
        minWidth: '205vh',
        left: 0,
        position: 'fixed',
    },

    navbar: {
        background: 'white',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    },

    backBtn: {
        background: 'none',
        border: 'none',
        fontSize: '16px',
        cursor: 'pointer',
        color: '#e91e8c',
        width: 120,
        textAlign: 'left',
    },

    logo: {
        fontSize: '20px',
        color: '#1a1a2e',
    },

    logoutBtn: {
        padding: '8px 16px',
        background: '#f5f5f5',
        color: '#666',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
    },

    content: {
        padding: '32px',
        maxWidth: '600px',
        margin: '0 auto',
    },

    profileCard: {
        background: 'white',
        borderRadius: '12px',
        padding: '36px',
        textAlign: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        marginBottom: '24px',
    },

    avatar: {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        background: '#e91e8c',
        color: 'white',
        fontSize: '32px',
        fontWeight: 'bold',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 16px',
    },

    avatarImg: {
        width: 96,
        height: 96,
        borderRadius: '50%',
        objectFit: 'cover',
        display: 'block',
        margin: '0 auto 12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        border: '4px solid #fff',
    },

    userName: {
        fontSize: '22px',
        fontWeight: 'bold',
        color: '#1a1a2e',
        marginBottom: '4px',
    },

    userEmail: {
        fontSize: '14px',
        color: '#999',
        marginBottom: '12px',
    },

    roleBadge: {
        padding: '4px 16px',
        background: '#f5f5f5',
        borderRadius: '20px',
        fontSize: '13px',
        color: '#666',
    },

    tabContainer: {
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        marginBottom: '24px',
    },

    tabs: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #f0f0f0',
        marginBottom: '24px',
    },

    tab: {
        padding: '12px 24px',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontSize: '15px',
        fontWeight: '500',
        transition: 'all 0.2s',
    },

    message: {
        padding: '12px 16px',
        borderRadius: '8px',
        marginBottom: '16px',
        fontSize: '14px',
    },

    formCard: {},

    formGroup: {
        marginBottom: '16px',
    },

    label: {
        display: 'block',
        fontSize: '14px',
        color: '#666',
        marginBottom: '6px',
        fontWeight: '500',
    },

    input: {
        width: '100%',
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #ddd',
        fontSize: '14px',
        boxSizing: 'border-box',
    },

    textarea: {
        width: '100%',
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #ddd',
        fontSize: '14px',
        resize: 'vertical',
        boxSizing: 'border-box',
    },

    saveBtn: {
        width: '100%',
        padding: '14px',
        background: '#e91e8c',
        color: 'white',
        border: 'none',
        borderRadius: '28px',
        fontSize: '16px',
        cursor: 'pointer',
        marginTop: '12px',
        fontWeight: '600',
        boxShadow: '0 6px 18px rgba(233,30,140,0.18)'
    },

    shortcuts: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '12px',
    },

    shortcutBtn: {
        padding: '16px',
        background: 'white',
        border: '1px solid #f0f0f0',
        borderRadius: '12px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: '500',
        color: '#1a1a2e',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    },

    loading: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
    },
};