import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';

export default function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // State stats disesuaikan dengan skema properti dari Laravel agar memiliki nilai awal aman (0)
    const [stats, setStats] = useState({ 
        total_users: 0, 
        total_products: 0, 
        pending_orders: 0, 
        total_sales: 0 
    });
    
    const [recentOrders, setRecentOrders] = useState([]);
    const [orderStatusCount, setOrderStatusCount] = useState({ pending: 0, processing: 0, completed: 0 });
    const [loading, setLoading] = useState(true);

    const menuItems = [
        { path: '/admin/dashboard', name: 'Dashboard', icon: <i className="fi fi-rr-chart-histogram"></i> },
        { path: '/admin/users', name: 'Total Users', icon: <i className="fi fi-rr-users"></i> },
        { path: '/admin/products', name: 'Produk', icon: <i className="fi fi-rr-cake-birthday"></i> },
        { path: '/admin/orders', name: 'Pesanan', icon: <i className="fi fi-rr-box"></i> },
        { path: '/admin/chat', name: 'Chat Admin', icon: <i className="fi fi-rr-comment"></i> },
    ];

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                
                // 🔄 Memanggil rute endpoint yang benar sesuai Laravel api.php
                const res = await api.get('/admin/dashboard'); 
                
                console.log("🟢 Koneksi Sukses! Data Dashboard dari Backend:", res.data);

                // 🔄 Menyimpan objek 'data' dari Laravel langsung ke dalam state stats
                if (res.data && res.data.data) {
                    setStats(res.data.data); 
                    
                    // Mengisi info kotak antrian operasional berdasarkan data pesanan tertunda
                    setOrderStatusCount(prev => ({
                        ...prev,
                        pending: res.data.data.pending_orders || 0
                    }));
                }
            } catch (err) {
                console.error("🔴 Gagal mengambil data dari API Dashboard:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const formatRupiah = (amount) => {
        if (isNaN(amount) || amount === null || amount === undefined) return 'Rp 0';
        return 'Rp ' + Number(amount).toLocaleString('id-ID');
    };

    // Lebar sidebar tetap dinamis untuk efek hover-nya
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
                        justifyContent: isSidebarOpen ? 'flex-start' : 'flex-start',
                        padding: isSidebarOpen ? '15px 20px' : '15px 20px'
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
                    <h1 style={styles.pageTitle}><i className="fi fi-rr-chart-histogram"></i> Ringkasan Toko</h1>
                    <div style={styles.adminProfile}>
                        <span style={styles.profileAvatar}>A</span>
                        <span style={styles.profileName}>Admin</span>
                    </div>
                </header>

                <main style={styles.bodyContent}>
                    <h2 style={styles.welcomeText}>Selamat datang, Admin Cake Shop <i className="fi fi-rr-hand-wave"></i></h2>

                    {loading ? (
                        <div style={{ color: '#64748b', fontSize: '14px', textAlign: 'left' }}>
                            Mengamankan sinkronisasi data kuantitas toko kue...
                        </div>
                    ) : (
                        <>
                            {/* BARIS UTAMA KARTU INDIKATOR */}
                            <div style={styles.cardGrid}>
                                <div 
                                    style={{ ...styles.card, borderTop: '4px solid #e91e8c', cursor: 'pointer' }}
                                    onClick={() => navigate('/admin/users')}
                                >
                                    <span style={styles.cardLabel}>Total Users</span>
                                    {/* 🔄 DISESUAIKAN: Menggunakan properti total_users dari Laravel */}
                                    <span style={styles.cardValue}>{stats.total_users}</span>
                                </div>
                                <div style={{ ...styles.card, borderTop: '4px solid #3b82f6' }}>
                                    <span style={styles.cardLabel}>Total Produk</span>
                                    {/* 🔄 DISESUAIKAN: Menggunakan properti total_products dari Laravel */}
                                    <span style={styles.cardValue}>{stats.total_products}</span>
                                </div>
                                <div style={{ ...styles.card, borderTop: '4px solid #f59e0b' }}>
                                    <span style={styles.cardLabel}>Total Pesanan</span>
                                    {/* 🔄 DISESUAIKAN: Menggunakan properti pending_orders untuk antrian aktif */}
                                    <span style={styles.cardValue}>{stats.pending_orders}</span>
                                </div>
                                <div style={{ ...styles.card, borderTop: '4px solid #10b981' }}>
                                    <span style={styles.cardLabel}>Total Pendapatan</span>
                                    {/* 🔄 DISESUAIKAN: Menggunakan properti total_sales dari La    ravel */}
                                    <span style={styles.cardValue}>{formatRupiah(stats.total_sales)}</span>
                                </div>
                            </div>

                            {/* GRID STATUS ANTRIAN OPERASIONAL */}
                            <div style={styles.sectionCard}>
                                <h3 style={styles.sectionTitle}>Status Pesanan Aktif</h3>
                                <div style={styles.statusBadgeGrid}>
                                    <div style={{...styles.badgeBox, backgroundColor: '#fef3c7', color: '#d97706'}}>
                                        <strong>{orderStatusCount.pending}</strong> Menunggu Konfirmasi
                                    </div>
                                    <div style={{...styles.badgeBox, backgroundColor: '#dbeafe', color: '#2563eb'}}>
                                        <strong>{orderStatusCount.processing}</strong> Sedang Diproses/Dibuat
                                    </div>
                                    <div style={{...styles.badgeBox, backgroundColor: '#d1fae5', color: '#059669'}}>
                                        <strong>{orderStatusCount.completed}</strong> Selesai Dikirim
                                    </div>
                                </div>
                            </div>

                            {/* TABEL OPERASIONAL REAL-TIME */}
                            <div style={styles.sectionCard}>
                                <h3 style={styles.sectionTitle}>Pesanan Terbaru Masuk</h3>
                                <div style={{ overflowX: 'auto', width: '100%' }}>
                                    <table style={styles.table}>
                                        <thead>
                                            <tr style={styles.thRow}>
                                                <th style={styles.th}>ID Invoice</th>
                                                <th style={styles.th}>Nama Pelanggan</th>
                                                <th style={styles.th}>Total Pembayaran</th>
                                                <th style={styles.th}>Status Pengiriman</th>
                                                <th style={styles.th}>Metode/Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentOrders.length === 0 ? (
                                                <tr>
                                                    <td colSpan="5" style={styles.emptyCell}>Belum ada riwayat transaksi masuk hari ini.</td>
                                                </tr>
                                            ) : (
                                                recentOrders.map((order) => (
                                                    <tr key={order.id} style={styles.trRow}>
                                                        <td style={{ ...styles.td, fontWeight: 'bold', color: '#4f46e5' }}>#{order.id}</td>
                                                        <td style={styles.td}>{order.user?.name || 'Pelanggan Anonim'}</td>
                                                        <td style={{ ...styles.td, fontWeight: '600' }}>{formatRupiah(order.total_price)}</td>
                                                        <td style={styles.td}>
                                                            <span style={{
                                                                padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '600',
                                                                backgroundColor: order.status === 'Completed' ? '#d1fae5' : '#fef3c7',
                                                                color: order.status === 'Completed' ? '#065f46' : '#92400e'
                                                            }}>{order.status}</span>
                                                        </td>
                                                        <td style={styles.td}>{order.payment_status}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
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
    welcomeText: { 
        fontSize: '15px', 
        color: '#64748b', 
        fontWeight: '500', 
        marginBottom: '20px', 
        marginTop: 0, 
        textAlign: 'left' 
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
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)' 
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
    // 4. METRICS & SECTION COMPONENTS (CARDS)
    // ==========================================
    cardGrid: { 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
        gap: '20px', 
        marginBottom: '24px' 
    },
    card: { 
        background: 'white', 
        padding: '20px', 
        borderRadius: '12px', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '8px', 
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)', 
        border: '1px solid #e2e8f0', 
        textAlign: 'left' 
    },
    cardLabel: { 
        fontSize: '13px', 
        color: '#64748b', 
        fontWeight: '500' 
    },
    cardValue: { 
        fontSize: '24px', 
        fontWeight: '700', 
        color: '#0f172a' 
    },
    sectionCard: { 
        background: 'white', 
        borderRadius: '12px', 
        padding: '24px', 
        marginBottom: '20px', 
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)', 
        border: '1px solid #e2e8f0' 
    },
    sectionTitle: { 
        fontSize: '15px', 
        fontWeight: '700', 
        color: '#0f172a', 
        margin: '0 0 16px 0', 
        textAlign: 'left' 
    },
    statusBadgeGrid: { 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '15px' 
    },
    badgeBox: { 
        padding: '14px', 
        borderRadius: '8px', 
        fontSize: '13px', 
        display: 'flex', 
        gap: '8px', 
        alignItems: 'center' 
    },

    // ==========================================
    // 5. DATA TABLES (TABEL DATA)
    // ==========================================
    table: { 
        width: '100%', 
        borderCollapse: 'collapse', 
        marginTop: '8px', 
        minWidth: '600px' 
    },
    thRow: { 
        backgroundColor: '#f8fafc', 
        borderBottom: '2px solid #e2e8f0' 
    },
    th: { 
        padding: '12px 16px', 
        fontSize: '13px', 
        color: '#475569', 
        fontWeight: '600', 
        textAlign: 'left' 
    },
    trRow: { 
        borderBottom: '1px solid #f1f5f9', 
        transition: 'background-color 0.2s' 
    },
    td: { 
        padding: '14px 16px', 
        fontSize: '13px', 
        color: '#334155', 
        textAlign: 'left' 
    },
    emptyCell: { 
        padding: '32px', 
        textAlign: 'center', 
        color: '#94a3b8', 
        fontSize: '13px' 
    }
};