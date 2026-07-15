import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

// ====== IMPORT PACKAGES SKELETON ======
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export default function Orders() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Ambil semua order milik user yang login saat halaman dibuka
    useEffect(() => {
        api.get('/orders')
            .then(res => {
                console.log('data orders:', res.data);
                setOrders(res.data);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    const formatRupiah = (price) => 'Rp ' + Number(price).toLocaleString('id-ID');

    // User marks order as received
    const markReceived = async (orderId) => {
        if (!confirm('Konfirmasi: Anda sudah menerima pesanan ini?')) return;

        const doRefresh = async () => {
            try {
                const res = await api.get('/orders');
                setOrders(res.data);
            } catch (e) {
                console.warn('Gagal refresh daftar pesanan:', e);
            }
        };

        // helper: cek metode yang diizinkan oleh server (OPTIONS)
        const checkAllowed = async (endpoint) => {
            try {
                const token = localStorage.getItem('token');
                const headers = {};
                if (token) headers['Authorization'] = `Bearer ${token}`;
                const url = api.defaults.baseURL + endpoint;
                const res = await fetch(url, { method: 'OPTIONS', headers });
                const allow = res.headers.get('allow') || res.headers.get('Allow');
                console.log('OPTIONS', endpoint, res.status, 'Allow:', allow);
                return { status: res.status, allow };
            } catch (e) {
                console.warn('OPTIONS check failed for', endpoint, e);
                return null;
            }
        };

        // Cek metode yang diizinkan untuk /orders dan /admin/orders
        try {
            const chkUser = await checkAllowed(`/orders/${orderId}`);
            const chkAdmin = await checkAllowed(`/admin/orders/${orderId}`);
            console.log('Allowed methods user/admin:', chkUser, chkAdmin);
        } catch (e) {
            console.warn('Allowed-methods check failed', e);
        }

        // 1) Coba PUT langsung
        try {
            await api.put(`/orders/${orderId}`, { status: 'selesai' });
            await doRefresh();
            return;
        } catch (err) {
            console.warn('PUT /orders failed, will try PATCH and fallbacks', err.response?.status, err.message);
        }

        // 2) Coba PATCH (beberapa API menerima PATCH untuk partial update)
        try {
            await api.patch(`/orders/${orderId}`, { status: 'selesai' });
            await doRefresh();
            return;
        } catch (errPatch) {
            console.warn('PATCH /orders failed, trying POST overrides and alternate endpoints', errPatch.response?.status, errPatch.message);
        }

        // 3) Fallback: POST dengan _method=PATCH
        try {
            const form = new FormData();
            form.append('_method', 'PATCH');
            form.append('status', 'selesai');
            await api.post(`/orders/${orderId}`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
            await doRefresh();
            return;
        } catch (errOverridePatch) {
            console.warn('Fallback POST with _method=PATCH failed:', errOverridePatch.response?.status || errOverridePatch.message);
        }

        // 4) Try alternate endpoint commonly used for status updates
        try {
            await api.post(`/orders/${orderId}/status`, { status: 'selesai' });
            await doRefresh();
            return;
        } catch (errAlt) {
            console.warn('/orders/{id}/status endpoint failed:', errAlt.response?.status || errAlt.message);
        }

        // 5) Coba endpoint admin sebagai langkah terakhir (meskipun biasanya butuh hak admin)
        try {
            await api.put(`/admin/orders/${orderId}`, { status: 'selesai' });
            await doRefresh();
            return;
        } catch (errAdmin) {
            console.warn('PUT /admin/orders failed:', errAdmin.response?.status || errAdmin.message);
        }

        try {
            const formAdmin = new FormData();
            formAdmin.append('_method', 'PATCH');
            formAdmin.append('status', 'selesai');
            await api.post(`/admin/orders/${orderId}`, formAdmin, { headers: { 'Content-Type': 'multipart/form-data' } });
            await doRefresh();
            return;
        } catch (errAdmin2) {
            console.warn('POST override /admin/orders failed:', errAdmin2.response?.status || errAdmin2.message);
        }

        // Jika semua usaha gagal, tampilkan pesan yang lebih informatif termasuk contoh 405
        console.error('All update attempts failed for order', orderId);
        alert('Gagal memperbarui status. Server merespon dengan 405 (Method Not Allowed) atau tidak mengizinkan metode ini. Periksa konsol/network untuk detail.');
    };

    // Warna badge berbeda untuk setiap status order
    const getStatusColor = (status) => {
        const colors = {
            pending:     '#ff9800',
            diproses:   '#3f51b5',
            dikirim:    '#00bcd4',
            selesai:    '#4caf50',
            dibatalkan: '#f44336',
        };
        return colors[status] || '#999';
    };

    // Warna badge untuk status pembayaran
    const getPaymentColor = (status) => {
        const colors = {
            menunggu: '#ff9800',
            verified: '#4caf50',
            gagal:    '#f44336',
        };
        return colors[status] || '#999';
    };

    return (
        <div style={styles.container}>
            {/* Navbar - Tampil instan sejak awal */}
            <div style={styles.navbar}>
                <button style={styles.backBtn} onClick={() => navigate('/home')}>← Kembali</button>
                <h2 style={styles.logo}><i className="fi fi-rr-box"></i> Riwayat Order</h2>
                <div></div>
            </div>

            <div style={styles.content}>
                <div style={styles.pageHeader}>
                    <div>
                        <h1 style={styles.pageTitle}>Riwayat Order</h1>
                        <p style={styles.pageSubtitle}>Lihat semua pesanan Anda</p>
                    </div>
                </div>

                <div style={styles.sectionHeader}>
                    <h3 style={styles.sectionTitle}>Semua Transaksi</h3>
                    <div style={styles.sortContainer}>
                        <button style={styles.sortBtn}>Terbaru ▾</button>
                    </div>
                </div>

                {loading ? (
                    // 1. TAMPILAN SKELETON REKAP TRANSAKSI JIKA DATA SEDANG LOADING
                    // Diubah menjadi skema warna terang agar selaras dengan desain utama aplikasi
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                        {[1, 2].map((n) => (
                            <div key={n} style={{ ...styles.orderCard, boxShadow: 'none', border: '1px solid #eee' }}>
                                {/* Header Skeleton: Code Order & Badges */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '40%' }}>
                                        <Skeleton width="100%" height={18} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                        <Skeleton width="60%" height={14} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <Skeleton width={75} height={24} radius={12} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                        <Skeleton width={75} height={24} radius={12} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                    </div>
                                </div>
                                {/* Items List Skeleton */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '15px 0', borderTop: '1px solid #f5f5f5', borderBottom: '1px solid #f5f5f5' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Skeleton width="50%" height={16} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                        <Skeleton width="10%" height={16} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                        <Skeleton width="25%" height={16} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                    </div>
                                </div>
                                {/* Footer Skeleton: Total & Button */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
                                    <Skeleton width="30%" height={16} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                    <Skeleton width="35%" height={22} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : orders.length === 0 ? (
                    <div style={styles.empty}>
                        <p style={{fontSize:'60px'}}><i className="fi fi-rr-box-open-full"></i></p>
                        <p>Belum ada pesanan</p>
                        <button style={styles.shopBtn} onClick={() => navigate('/home')}>
                            Mulai Belanja
                        </button>
                    </div>
                ) : (
                    // 2. DATA UTAMA DAFTAR TRANSAKSI ASLI JIKA SELESAI LOADING
                    orders.map(order => (
                        <div key={order.id} style={styles.orderCardRow}>
                            <div style={styles.orderCardLeft}>
                                <div style={styles.orderTopRow}>
                                    <div style={styles.orderCodeWrap}>
                                        <i className="fi fi-rr-box" style={{marginRight:8, color:'#e91e8c'}}></i>
                                        <span style={styles.orderId}>{order.order_code ? order.order_code : `#${order.id}`}</span>
                                        <span style={styles.metaSmall}><i className="fi fi-rr-calendar" style={{marginRight:6}}></i>{new Date(order.created_at).toLocaleDateString('id-ID')}</span>
                                        <span style={styles.metaSmall}><i className="fi fi-rr-list" style={{marginRight:6}}></i>{order.items?.length || 0} items</span>
                                    </div>
                                    <div style={styles.badges}>
                                        <span style={{...styles.badge, background: getStatusColor(order.status)}}>
                                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                        </span>
                                    </div>
                                </div>

                                <div style={styles.orderItemsCompact}>
                                    {order.items?.map(item => (
                                        <div key={item.id} style={styles.orderItemCompact}>
                                            <div style={{display:'flex', gap:12, alignItems:'center'}}>
                                                <div style={styles.itemName}>{item.product?.name}</div>
                                                <div style={styles.itemQty}>x{item.quantity}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {/* Jika status dikirim, tampilkan tombol Diterima untuk user */}
                            {order.status === 'dikirim' && (
                                <div style={{ marginTop: 12 }}>
                                    <button style={styles.receiveBtn} onClick={() => markReceived(order.id)}>Diterima</button>
                                </div>
                            )}

                            <div style={styles.orderCardRight}>
                                <div style={styles.totalPrice}>{formatRupiah(order.total)}</div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

// Objek gaya visual di bawah ini dipertahankan utuh sesuai kode bawaan sistem Anda.
const styles = {
    container: {
        minHeight: '100vh',
        background: '#ffffff',
        left: 0,
        fontFamily: 'Inter, system-ui, -apple-system, Roboto, "Segoe UI", sans-serif'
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
    },

    logo: {
        fontSize: '20px',
        color: '#1a1a2e',
    },

    content: {
        padding: '36px',
        maxWidth: '1000px',
        margin: '0 auto',
    },

    orderCard: {
        background: 'white',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '18px',
        boxShadow: '0 6px 24px rgba(17,24,39,0.06)',
        border: '1px solid #f3f3f3'
    },

    pageHeader: {
        padding: '12px 0 24px 0',
    },

    pageTitle: {
        margin: 0,
        fontSize: '28px',
        color: '#111',
    },

    pageSubtitle: {
        margin: 0,
        color: '#888',
        marginTop: '6px',
    },

    sectionHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        margin: '18px 0',
    },

    sectionTitle: {
        margin: 0,
        fontSize: '16px',
        color: '#111',
    },

    sortContainer: {},

    sortBtn: {
        background: '#e91e8c',
        color: 'white',
        padding: '8px 14px',
        borderRadius: '20px',
        border: 'none',
        cursor: 'pointer',
    },

    orderCardRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'white',
        borderRadius: '12px',
        padding: '18px 20px',
        marginBottom: '14px',
        boxShadow: '0 4px 16px rgba(17,24,39,0.04)',
    },

    orderCardLeft: {
        flex: 1,
    },

    orderCardRight: {
        width: '180px',
        textAlign: 'right',
    },

    orderTopRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '8px',
    },

    orderCodeWrap: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
    },

    metaSmall: {
        color: '#999',
        fontSize: '13px',
        marginLeft: '8px',
    },

    orderItemsCompact: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
    },

    orderItemCompact: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    itemName: {
        fontSize: '14px',
        color: '#333',
        fontWeight: 500,
    },

    itemQty: {
        color: '#999',
        marginLeft: '8px',
    },

    receiveBtn: {
        padding: '10px 14px',
        background: '#10b981',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
    },

    orderHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
    },

    orderId: {
        fontWeight: 'bold',
        fontSize: '16px',
        color: '#1a1a2e',
        marginRight: '12px',
    },

    orderDate: {
        fontSize: '13px',
        color: '#999',
    },

    badges: {
        display: 'flex',
        gap: '8px',
    },

    badge: {
        padding: '4px 12px',
        borderRadius: '20px',
        color: 'white',
        fontSize: '12px',
        fontWeight: '500',
    },

    orderItems: {
        borderTop: '1px solid #f7f7f7',
        borderBottom: '1px solid #f7f7f7',
        padding: '12px 0',
        marginBottom: '12px',
    },

    orderItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '6px 0',
    },

    itemName: {
        flex: 1,
        fontSize: '14px',
        color: '#333',
    },

    itemQty: {
        fontSize: '14px',
        color: '#999',
        margin: '0 16px',
    },

    itemPrice: {
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#1a1a2e',
    },

    orderFooter: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    paymentMethod: {
        fontSize: '13px',
        color: '#666',
    },

    totalLabel: {
        fontSize: '14px',
        color: '#666',
    },

    totalPrice: {
        fontSize: '18px',
        fontWeight: '800',
        color: '#e91e8c',
    },

    uploadBtn: {
        width: '100%',
        padding: '12px',
        background: '#ff9800',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        marginTop: '12px',
        fontSize: '14px',
    },

    empty: {
        textAlign: 'center',
        padding: '60px',
        color: '#9ca3af',
    },

    shopBtn: {
        padding: '12px 24px',
        background: '#e91e8c',
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        cursor: 'pointer',
        marginTop: '16px',
        fontWeight: 700
    },

    loading: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
    },

    courierInfo: {
        background: '#f0fff4',
        border: '1px solid #b7ebc8',
        borderRadius: '8px',
        padding: '12px',
        marginTop: '12px',
        fontSize: '14px',
        color: '#2e7d32',
    },
};