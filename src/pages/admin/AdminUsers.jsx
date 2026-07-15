import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api'; // Pastikan path axios api Anda sudah sesuai

export default function AdminUsers() {
    const navigate = useNavigate();
    const location = useLocation();

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [usersList, setUsersList] = useState([]);
    const [loading, setLoading] = useState(true);

    const menuItems = [
        { path: '/admin/dashboard', name: 'Dashboard', icon: <i className="fi fi-rr-chart-histogram"></i> },
        { path: '/admin/users', name: 'Total Users', icon: <i className="fi fi-rr-users"></i> },
        { path: '/admin/products', name: 'Produk', icon: <i className="fi fi-rr-cake-birthday"></i> },
        { path: '/admin/orders', name: 'Pesanan', icon: <i className="fi fi-rr-box"></i> },
        { path: '/admin/chat', name: 'Chat Admin', icon: <i className="fi fi-rr-comment"></i> },
    ];

    // ==========================================
    // AMBIL DATA REAL-TIME DARI DATABASE & URUTKAN (ASC)
    // ==========================================
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);
                const res = await api.get('/admin/users');
                
                // 📝 Konsol untuk memeriksa struktur asli data di Inspect Element -> Console
                console.log("Respon Data Asli dari Backend:", res.data);

                // LOGIKA ADAPTIF: Mendeteksi struktur array terlepas dari format bungkus backend Anda
                let rawUsers = [];
                if (Array.isArray(res.data)) {
                    rawUsers = res.data; // Jika backend mengirimkan langsung berupa array [ {...} ]
                } else if (res.data && Array.isArray(res.data.users)) {
                    rawUsers = res.data.users; // Jika dibungkus di dalam objek 'users'
                } else if (res.data && Array.isArray(res.data.data)) {
                    rawUsers = res.data.data; // Jika dibungkus di dalam objek 'data'
                }

                // Proses sorting otomatis Ascending berdasarkan nama user asli database
                const sortedUsers = [...rawUsers].sort((a, b) => {
                    // Gunakan properti name atau username dari skema database Anda
                    const nameA = (a.name || a.username || '').toLowerCase();
                    const nameB = (b.name || b.username || '').toLowerCase();
                    if (nameA < nameB) return -1;
                    if (nameA > nameB) return 1;
                    return 0;
                });

                setUsersList(sortedUsers);
            } catch (err) {
                console.error("Gagal memuat data dari database:", err);
                setUsersList([]);
            } finally {
                setLoading(false);
            }
        };

        if (location.pathname === '/admin/users') {
            fetchUsers();
        }
    }, [location.pathname]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const sidebarWidth = isSidebarOpen ? '260px' : '70px';

    return (
        <div style={styles.container}>
            {/* SIDEBAR UTAMA */}
            <div 
                style={{ ...styles.sidebar, width: sidebarWidth }}
                onMouseEnter={() => setIsSidebarOpen(true)}
                onMouseLeave={() => setIsSidebarOpen(false)}
            >
                <div style={styles.logoContainer}>
                    <span style={styles.logoIcon}><i className="fi fi-rr-cake-birthday"></i></span>
                    {isSidebarOpen && <h2 style={styles.logoText}>Cake Shop</h2>}
                </div>

                <nav style={styles.nav}>
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <div
                                key={item.path}
                                style={{
                                    ...styles.navItem,
                                    backgroundColor: isActive ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                                    fontWeight: isActive ? 'bold' : 'normal',
                                    justifyContent: isSidebarOpen ? 'flex-start' : 'flex-start',
                                    padding: isSidebarOpen ? '12px 20px' : '12px 20px'
                                }}
                                onClick={() => navigate(item.path)}
                                title={!isSidebarOpen ? item.name : ''}
                            >
                                <span style={styles.menuIcon}>{item.icon}</span>
                                {isSidebarOpen && <span style={styles.menuText}>{item.name}</span>}
                            </div>
                        );
                    })}
                </nav>

                <div 
                    style={{ 
                        ...styles.logoutContainer, 
                        justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                        padding: isSidebarOpen ? '15px 20px' : '15px 0'
                    }}
                    onClick={handleLogout}
                    title={!isSidebarOpen ? 'Logout' : ''}
                >
                    <span style={styles.logoutIcon}><i className="fi fi-rr-sign-out-alt"></i></span>
                    {isSidebarOpen && <span style={styles.logoutText}>Logout</span>}
                </div>
            </div>

            {/* AREA KONTEN UTAMA KANAN */}
            <div style={styles.mainContent}>
                <header style={styles.header}>
                    <h1 style={styles.headerTitle}>Manajemen User</h1>
                    <div style={styles.adminProfile}>
                        <span style={styles.profileAvatar}>A</span>
                        <span style={styles.profileName}>Admin</span>
                    </div>
                </header>

                <main style={styles.bodyContent}>
                    <h2 style={styles.title}>Daftar Total User Pelanggan</h2>
                    <p style={styles.subtitle}>Berikut adalah data lengkap seluruh pelanggan yang terdaftar di Cake Shop.</p>

                    {loading ? (
                        <div style={styles.loading}>Memuat data pengguna dari database...</div>
                    ) : (
                        <div style={styles.tableContainer}>
                            <table style={styles.table}>
                                <thead>
                                    <tr style={styles.thRow}>
                                        <th style={{ ...styles.th, width: '60px' }}>No</th>
                                        <th style={styles.th}>Nama User</th>
                                        <th style={styles.th}>Angka (No. Handphone)</th>
                                        <th style={styles.th}>Alamat Email</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usersList.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" style={styles.emptyCell}>Belum ada user yang terdaftar di database.</td>
                                        </tr>
                                    ) : (
                                        usersList.map((user, index) => (
                                            <tr key={user.id || index} style={styles.trRow}>
                                                <td style={styles.td}>{index + 1}</td>
                                                {/* Fallback rendering jika database memakai field 'username' atau 'name' */}
                                                <td style={{ ...styles.td, fontWeight: '600', color: '#0f172a' }}>
                                                    {user.name || user.username || 'Tanpa Nama'}
                                                </td>
                                                <td style={styles.td}>{user.phone || user.phone_number || '-'}</td>
                                                <td style={{ ...styles.td, color: '#4f46e5' }}>{user.email}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}


const styles = {
    
    // ==========================================
    // 1. LAYOUT & UTAMA CONTAINER
    // ==========================================
    container: { 
        display: 'flex', 
        minHeight: '100vh',  
        backgroundColor: '#f8fafc', 
        fontFamily: "'Segoe UI', Roboto, sans-serif", 
        margin: 0, 
        padding: 0, 
        boxSizing: 'border-box' 
    },
    mainContent: { 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        width: '100%', 
        minWidth: 0,    
        transition: 'all 0.3s ease-in-out',
        boxSizing: 'border-box',
        padding: '24px',
    },
    bodyContent: { 
        flex: 1, 
        padding: '30px', 
        overflowY: 'auto' 
    },

    // ==========================================
    // 2. SIDEBAR UTAMA (NAVIGASI)
    // ==========================================
    sidebar: { 
        position: 'sticky', 
        top: 0, 
        left: 0, 
        height: '100vh', 
        backgroundColor: '#1e1b4b', 
        color: '#ffffff', 
        display: 'flex', 
        flexDirection: 'column', 
        transition: 'width 0.3s ease', 
        zIndex: 1000, 
        boxShadow: '4px 0 10px rgba(0,0,0,0.1)', 
        overflow: 'hidden' 
    },
    logoContainer: { 
        height: '70px', 
        display: 'flex', 
        alignItems: 'center', 
        padding: '0 20px', 
        borderBottom: '1px solid rgba(255,255,255,0.05)', 
        gap: '15px', 
        flexShrink: 0 
    },
    logoIcon: { 
        fontSize: '24px', 
        display: 'block', 
        minWidth: '30px', 
        textAlign: 'center' 
    },
    logoText: { 
        margin: 0, 
        fontSize: '18px', 
        fontWeight: 'bold', 
        whiteSpace: 'nowrap' 
    },
    nav: { 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        padding: '20px 0', 
        gap: '8px' 
    },
    navItem: { 
        display: 'flex', 
        alignItems: 'center', 
        cursor: 'pointer', 
        transition: 'background-color 0.2s', 
        color: 'rgba(255,255,255,0.8)', 
        gap: '15px', 
        whiteSpace: 'nowrap' 
    },
    menuIcon: { 
        fontSize: '18px', 
        display: 'block', 
        minWidth: '30px', 
        textAlign: 'center' 
    },
    menuText: { 
        fontSize: '14px' 
    },
    logoutContainer: { 
        display: 'flex', 
        alignItems: 'center', 
        cursor: 'pointer', 
        borderTop: '1px solid rgba(255,255,255,0.05)', 
        color: '#f87171', 
        gap: '15px', 
        whiteSpace: 'nowrap', 
        flexShrink: 0 
    },
    logoutIcon: { 
        fontSize: '18px', 
        display: 'block', 
        minWidth: '30px', 
        textAlign: 'center' 
    },
    logoutText: { 
        fontSize: '14px', 
        fontWeight: '500' 
    },

    // ==========================================
    // 3. HEADER ATAS & PROFIL ADMIN
    // ==========================================
    header: { 
        height: '70px', 
        backgroundColor: '#ffffff', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '0 30px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)', 
        marginBottom: '10px' 
    },
    headerTitle: { 
        margin: 0, 
        fontSize: '20px', 
        color: '#0f172a', 
        fontWeight: '600' 
    },
    adminProfile: { 
        display: 'flex', 
        alignItems: 'center', 
        gap: '10px' 
    },
    profileAvatar: { 
        width: '32px', 
        height: '32px', 
        borderRadius: '50%', 
        backgroundColor: '#e91e8c', 
        color: 'white', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        fontWeight: 'bold', 
        fontSize: '14px' 
    },
    profileName: { 
        fontSize: '14px', 
        color: '#334155', 
        fontWeight: '500' 
    },

    // ==========================================
    // 4. SUB-HEADER & INFORMASI HALAMAN
    // ==========================================
    title: { 
        margin: 0, 
        fontSize: '20px', 
        color: '#0f172a', 
        fontWeight: '600',
        textAlign: 'left'
    },
    subtitle: { 
        margin: '5px 0 25px 0', 
        fontSize: '14px', 
        color: '#64748b',
        textAlign: 'left'
    },
    loading: { 
        fontSize: '14px', 
        color: '#64748b', 
        padding: '20px 0', 
        textAlign: 'center' 
    },

    // ==========================================
    // 5. DATA TABLES (KOMPONEN TABEL)
    // ==========================================
    tableContainer: { 
        background: 'white', 
        borderRadius: '12px', 
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)', 
        border: '1px solid #e2e8f0', 
        overflow: 'hidden' 
    },
    table: { 
        width: '100%', 
        borderCollapse: 'collapse', 
        minWidth: '600px' 
    },
    thRow: { 
        backgroundColor: '#f8fafc', 
        borderBottom: '2px solid #e2e8f0' 
    },
    th: { 
        padding: '14px 20px', 
        fontSize: '13px', 
        color: '#475569', 
        fontWeight: '600', 
        textAlign: 'left' 
    },
    trRow: { 
        borderBottom: '1px solid #f1f5f9', 
        transition: 'background-color 0.2s', 
        '&:hover': { 
            backgroundColor: '#f8fafc' 
        } 
    },
    td: { 
        padding: '14px 20px', 
        fontSize: '13px', 
        color: '#334155', 
        verticalAlign: 'middle',
        textAlign: 'left'
    },
    emptyCell: { 
        padding: '40px', 
        textAlign: 'center', 
        color: '#94a3b8', 
        fontSize: '13px' 
    }
};