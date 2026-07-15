import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';

export default function AdminOrders() {
    const navigate = useNavigate();
    const location = useLocation();

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const menuItems = [
        { path: '/admin/dashboard', name: 'Dashboard', icon: <i className="fi fi-rr-chart-histogram"></i> },
        { path: '/admin/users', name: 'Total Users', icon: <i className="fi fi-rr-users"></i> },
        { path: '/admin/products', name: 'Produk', icon: <i className="fi fi-rr-cake-birthday"></i> },
        { path: '/admin/orders', name: 'Pesanan', icon: <i className="fi fi-rr-box"></i> },
        { path: '/admin/chat', name: 'Chat Admin', icon: <i className="fi fi-rr-comment"></i> },
    ];

    useEffect(() => {
        fetchOrders();
    }, []);

    // Polling sederhana agar admin melihat pembaruan status dari user (mis. setelah user tekan 'Diterima')
    useEffect(() => {
        const id = setInterval(() => fetchOrders(), 5000);
        return () => clearInterval(id);
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await api.get('/admin/orders');
            // Menyesuaikan struktur bungkus data response Laravel
            if (Array.isArray(res.data)) {
                setOrders(res.data);
            } else if (res.data?.orders) {
                setOrders(res.data.orders);
            } else if (res.data?.data) {
                setOrders(res.data.data);
            }
        } catch (err) {
            console.error("Gagal mengambil data pesanan:", err);
        } finally {
            setLoading(false);
        }
    };

    const verifyPayment = async (paymentId, status) => {
        try {
            await api.put(`/payments/${paymentId}/verify`, { status });
            setMessage(status === 'verified' ? <><i className="fi fi-rr-check-circle"></i> Pembayaran diverifikasi!</> : <><i className="fi fi-rr-cross-circle"></i> Pembayaran ditolak!</>);
            fetchOrders(); 
        } catch (err) {
            console.error('verifyPayment error:', err.response || err);
            const msg = err.response?.data?.message || err.message || 'Gagal memverifikasi pembayaran.';
            setMessage(<><i className="fi fi-rr-cross-circle"></i> {msg}</>);
        }
    };

    const updateStatus = async (orderId, status) => {
        // Helper to try method-override via POST (useful if server blocks PUT/CORS)
        const tryPostOverride = async (endpoint) => {
            const form = new FormData();
            form.append('_method', 'PUT');
            form.append('status', status);
            return api.post(endpoint, form, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
        };

        try {
            // Try admin-specific endpoint first (PUT)
            await api.put(`/admin/orders/${orderId}`, { status });
            setMessage(<><i className="fi fi-rr-check-circle"></i> Status order diupdate!</>);
            fetchOrders();
            return;
        } catch (err) {
            console.warn('updateStatus admin PUT failed:', err.response?.status || err.message);
            // Try admin endpoint using POST + _method override
            try {
                await tryPostOverride(`/admin/orders/${orderId}`);
                setMessage(<><i className="fi fi-rr-check-circle"></i> Status order diupdate (override)!</>);
                fetchOrders();
                return;
            } catch (errOverrideAdmin) {
                console.warn('admin override failed, try user endpoint PUT:', errOverrideAdmin.response?.status || errOverrideAdmin.message);
            }

            // Try general orders endpoint (PUT)
            try {
                await api.put(`/orders/${orderId}`, { status });
                setMessage(<><i className="fi fi-rr-check-circle"></i> Status order diupdate!</>);
                fetchOrders();
                return;
            } catch (err2) {
                console.warn('updateStatus user PUT failed:', err2.response?.status || err2.message);
                // Try general endpoint using POST + override
                try {
                    await tryPostOverride(`/orders/${orderId}`);
                    setMessage(<><i className="fi fi-rr-check-circle"></i> Status order diupdate (override)!</>);
                    fetchOrders();
                    return;
                } catch (errFinal) {
                    console.error('updateStatus all attempts failed:', err.response || err, err2.response || err2, errFinal.response || errFinal);
                    const statusCode = errFinal.response?.status || err2.response?.status || err.response?.status;
                    const body = errFinal.response?.data ? JSON.stringify(errFinal.response.data) : (err2.response?.data ? JSON.stringify(err2.response.data) : (err.response?.data ? JSON.stringify(err.response.data) : null));
                    const msg = errFinal.response?.data?.message || err2.response?.data?.message || err.response?.data?.message || errFinal.message || err2.message || err.message || 'Gagal memperbarui status, coba lagi.';
                    setMessage(<><i className="fi fi-rr-cross-circle"></i> {statusCode ? `(${statusCode}) ` : ''}{msg}{body ? ` — ${body}` : ''}</>);
                }
            }
        }
    };

    const sendOrderConfirm = async (orderId) => {
        await updateStatus(orderId, 'dikirim');
    };

    // Debug helper: try both endpoints using fetch and show raw responses
    const debugUpdate = async (orderId) => {
        try {
            const token = localStorage.getItem('token');
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const endpoints = [`/admin/orders/${orderId}`, `/orders/${orderId}`];
            for (const ep of endpoints) {
                const url = api.defaults.baseURL + ep;
                const res = await fetch(url, {
                    method: 'PUT',
                    headers,
                    body: JSON.stringify({ status: 'dikirim' })
                });
                const text = await res.text();
                setMessage(<><strong>DEBUG</strong> {ep} — ({res.status}) {text.substring(0, 400)}</>);
                console.log('debugUpdate', ep, res.status, text);
                // stop after first successful
                if (res.ok) break;
            }
        } catch (e) {
            console.error('debugUpdate error', e);
            setMessage(<><i className="fi fi-rr-cross-circle"></i> Debug error: {String(e)}</>);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const formatRupiah = (price) => 'Rp ' + Number(price).toLocaleString('id-ID');

    const getStatusColor = (status) => {
        const colors = {
            pending: '#ff9800', diproses: '#3f51b5',
            dikirim: '#00bcd4', selesai: '#4caf50', dibatalkan: '#f44336'
        };
        return colors[status?.toLowerCase()] || '#999';
    };

    const sidebarWidth = isSidebarOpen ? '260px' : '70px';

    return (
        <div style={styles.container}>
            {/* SIDEBAR UTAMA ADMIN (DENGAN EFEK HOVER SINKRON) */}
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

            {/* AREA UTAMA KANAN */}
            <div style={styles.mainContent}>
                {/* HEADER ADMIN */}
                <header style={styles.header}>
                    <h1 style={styles.headerTitle}>Manajemen Pesanan Toko</h1>
                    <div style={styles.adminProfile}>
                        <span style={styles.profileAvatar}>A</span>
                        <span style={styles.profileName}>Admin</span>
                    </div>
                </header>

                {/* KONTEN UTAMA DAFTAR PESANAN */}
                <div style={styles.main}>
                    {message && <p style={styles.message}>{message}</p>}

                    {loading ? (
                        <div style={styles.loadingText}>Loading pesanan...</div>
                    ) : orders.length === 0 ? (
                        <p style={styles.empty}>Belum ada pesanan masuk.</p>
                    ) : (
                        orders.map(order => (
                            <div key={order.id} style={styles.orderCard}>
                                {/* Header order */}
                                <div style={styles.orderHeader}>
                                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                        <span style={styles.orderId}>#{order.order_code || order.id}</span>
                                        <span style={styles.orderUser}><i className="fi fi-rr-user"></i> {order.user?.name || 'Pelanggan'}</span>
                                        <span style={styles.orderDate}>
                                            <i className="fi fi-rr-calendar"></i> {new Date(order.created_at).toLocaleDateString('id-ID')}
                                        </span>
                                    </div>
                                    <span style={{...styles.badge, background: getStatusColor(order.status)}}>
                                        {order.status?.toUpperCase()}
                                    </span>
                                </div>

                                {/* Daftar produk */}
                                <div style={styles.items}>
                                    {order.items?.map(item => (
                                        <div key={item.id} style={styles.item}>
                                            <span><i className="fi fi-rr-cake-birthday"></i> {item.product?.name || 'Produk Hilang'} <b style={{color: '#64748b'}}>x{item.quantity}</b></span>
                                            <span>{formatRupiah(item.price * item.quantity)}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Footer order */}
                                <div style={styles.orderFooter}>
                                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                        <span style={styles.paymentMethod}>
                                            {order.payment_method === 'transfer' ? <><i className="fi fi-rr-bank"></i> Transfer Bank</> : <><i className="fi fi-rr-money-bill-wave"></i> Cash on Delivery (COD)</>}
                                        </span>
                                        {order.payment_method !== 'cod' && (
                                            <span style={{  
                                                ...styles.paymentBadge,
                                                background: order.payment_status === 'verified' ? '#10b981' : order.payment_status === 'gagal' ? '#ef4444' : '#f59e0b'
                                            }}>
                                                Pembayaran: {order.payment_status}
                                            </span>
                                        )}
                                        {/* Tombol cepat untuk kirim pesanan (admin) - tampilkan bila belum dikirim/selesai/dibatalkan */}
                                        {order.status !== 'dikirim' && order.status !== 'selesai' && order.status !== 'dibatalkan' && (
                                            <button style={styles.kirimQuickBtn} onClick={() => sendOrderConfirm(order.id)}>
                                                <i className="fi fi-rr-truck-side" style={{marginRight:8}}></i> Kirim Pesanan
                                            </button>
                                        )}
                                    </div>
                                    <span style={styles.total}>{formatRupiah(order.total || order.total_price)}</span>
                                </div>

                                {/* Bukti pembayaran & tombol verifikasi */}
                                {order.payment && order.payment.proof_image && order.payment.status === 'menunggu' && (
                                    <div style={styles.proofContainer}>
                                        <p style={styles.proofTitle}><i className="fi fi-rr-camera"></i> Bukti Transaksi Pengguna:</p>
                                        <img
                                            src={`http://localhost:8000/storage/${order.payment.proof_image}`}
                                            alt="Bukti bayar"
                                            style={styles.proofImage}
                                        />
                                        <div style={styles.verifyBtns}>
                                            <button
                                                style={styles.verifyBtn}
                                                onClick={async () => {
                                                    await verifyPayment(order.payment.id, 'verified');
                                                    // Karena toko antar sendiri, setelah verifikasi langsung tandai sebagai dikirim
                                                    await updateStatus(order.id, 'dikirim');
                                                }}
                                            ><i className="fi fi-rr-check-circle"></i> Terima & Verifikasi</button>
                                            <button 
                                                style={styles.rejectBtn}
                                                onClick={() => verifyPayment(order.payment.id, 'gagal')}
                                            ><i className="fi fi-rr-cross-circle"></i> Tolak Pembayaran</button>
                                        </div>
                                    </div>
                                )}

                                {/* Update status pengiriman */}
                                {order.payment_status === 'verified' && order.status !== 'selesai' && order.status !== 'dibatalkan' && (
                                    <div style={styles.statusUpdate}>
                                        <p style={styles.proofTitle}><i className="fi fi-rr-truck-side"></i> Logistik & Alur Pengiriman:</p>
                                        <div style={styles.statusBtns}>
                                            {order.status === 'diproses' && (
                                                <button style={styles.statusBtn} onClick={() => updateStatus(order.id, 'dikirim')}>
                                                    <i className="fi fi-rr-box"></i> Kirim Pesanan Sekarang
                                                </button>
                                            )}
                                            {order.status === 'dikirim' && (
                                                <button style={styles.completeBtn} onClick={() => updateStatus(order.id, 'selesai')}>
                                                    <i className="fi fi-rr-check-circle"></i> Selesai & Sampai Tujuan
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

const styles = {
    // LAYOUT WRAPPER UTAMA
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
        /* Nilai paddingLeft diatur dinamis di JSX: isSidebarOpen ? '260px' : '70px' */
        transition: 'padding-left 0.3s ease', 
        boxSizing: 'border-box' 
    },

    // GLOBAL SIDEBAR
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
    
    // GLOBAL HEADER & MAIN BODY
    header: { 
        height: '70px', 
        backgroundColor: '#ffffff', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '0 30px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)', 
        flexShrink: 0 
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
    main: { 
        flex: 1, 
        padding: '30px', 
        overflowY: 'auto' 
    },

    // FEEDS / STATE NOTIFIKASI
    loadingText: { 
        textAlign: 'center', 
        color: '#64748b', 
        padding: '40px', 
        fontSize: '16px' 
    },
    message: { 
        padding: '14px 20px', 
        background: '#ecfdf5', 
        color: '#047857', 
        borderLeft: '4px solid #10b981', 
        borderRadius: '6px', 
        marginBottom: '20px', 
        fontSize: '14px', 
        textAlign: 'left' 
    },
    empty: { 
        textAlign: 'center', 
        color: '#94a3b8', 
        padding: '60px', 
        fontSize: '15px' 
    },
    
    // KARTU PESANAN (ORDER CARD)
    orderCard: { 
        background: 'white', 
        borderRadius: '12px', 
        padding: '16px', 
        marginBottom: '12px', 
        boxShadow: '0 1px 6px rgba(16,24,40,0.04)', 
        border: '1px solid #f1f5f9' 
    },
    orderHeader: { 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '12px' 
    },
    orderId: { 
        fontWeight: 'bold', 
        fontSize: '16px', 
        color: '#1e1b4b' 
    },
    orderUser: { 
        fontSize: '14px', 
        color: '#475569', 
        fontWeight: '500' 
    },
    orderDate: { 
        fontSize: '13px', 
        color: '#94a3b8' 
    },
    badge: { 
        padding: '6px 12px', 
        borderRadius: '16px', 
        color: 'white', 
        fontSize: '12px', 
        fontWeight: 600, 
        letterSpacing: '0.2px',
        textTransform: 'capitalize'
    },
    
    // DAFTAR ITEM DI DALAM PESANAN
    items: { 
        borderTop: '1px dashed #eef2f6', 
        borderBottom: '1px dashed #eef2f6', 
        padding: '10px 0', 
        marginBottom: '10px' 
    },
    item: { 
        display: 'flex', 
        justifyContent: 'space-between', 
        fontSize: '14px', 
        color: '#334155', 
        padding: '8px 0' 
    },
    
    // FOOTER KARTU PESANAN
    orderFooter: { 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center'
    },
    paymentMethod: { 
        fontSize: '13px', 
        color: '#475569', 
        fontWeight: '500' 
    },
    paymentBadge: { 
        padding: '6px 12px', 
        borderRadius: '14px', 
        color: 'white', 
        fontSize: '12px', 
        fontWeight: 600 
    },
    total: { 
        fontWeight: 700, 
        fontSize: '20px', 
        color: '#e91e8c' 
    },
    
    // PANEL BUKTI PEMBAYARAN (PROOF OF PAYMENT)
    proofContainer: { 
        background: '#f8fafc', 
        borderRadius: '8px', 
        padding: '20px', 
        marginTop: '16px', 
        border: '1px solid #e2e8f0', 
        textAlign: 'left' 
    },
    proofTitle: { 
        fontWeight: 'bold', 
        fontSize: '14px', 
        color: '#1e293b', 
        margin: '0 0 12px 0', 
        textAlign: 'left' 
    },
    proofImage: { 
        width: '180px', 
        maxHeight: '240px', 
        objectFit: 'contain', 
        borderRadius: '6px', 
        marginBottom: '16px', 
        display: 'block', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)' 
    },
    verifyBtns: { 
        display: 'flex', 
    kirimQuickBtn: {
        marginLeft: 12,
        padding: '8px 12px',
        background: '#06b6d4',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
    },
        gap: '12px' 
    },
    verifyBtn: { 
        padding: '10px 20px', 
        background: '#10b981', 
        color: 'white', 
        border: 'none', 
        borderRadius: '6px', 
        cursor: 'pointer', 
        fontWeight: '600', 
        fontSize: '13px' 
    },
    rejectBtn: { 
        padding: '10px 20px', 
        background: '#ef4444', 
        color: 'white', 
        border: 'none', 
        borderRadius: '6px', 
        cursor: 'pointer', 
        fontWeight: '600', 
        fontSize: '13px' 
    },
    
    // PANEL PERUBAHAN STATUS PROSES PESANAN
    statusUpdate: { 
        background: '#f0fdfa', 
        borderRadius: '8px', 
        padding: '20px', 
        marginTop: '16px', 
        border: '1px solid #ccfbf1', 
        textAlign: 'left' 
    },
    statusBtns: { 
        display: 'flex', 
        gap: '12px' 
    },
    statusBtn: { 
        padding: '10px 24px', 
        background: '#3f51b5', 
        color: 'white', 
        border: 'none', 
        borderRadius: '6px', 
        cursor: 'pointer', 
        fontWeight: '600', 
        fontSize: '13px' 
    }
};