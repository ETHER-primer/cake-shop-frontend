import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

// ====== IMPORT PACKAGES SKELETON ======
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export default function Cart() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [carts, setCarts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Ambil semua item cart milik user yang login
    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const res = await api.get('/cart');
            setCarts(res.data);
        } catch (err) {
            console.error('Gagal mengambil data keranjang:', err);
        } finally {
            setLoading(false);
        }
    };

    // Update quantity item di cart
    const updateQuantity = async (id, quantity) => {
        if (quantity < 1) {
            await removeItem(id);
            return;
        }
        try {
            await api.put(`/cart/${id}`, { quantity });
            // Update state lokal tanpa fetch ulang ke server
            setCarts(carts.map(c => c.id === id ? {...c, quantity} : c));
        } catch (err) {
            console.error('Gagal mengubah kuantitas:', err);
        }
    };

    // Hapus item dari cart
    const removeItem = async (id) => {
        try {
            await api.delete(`/cart/${id}`);
            // Hapus item dari state lokal
            setCarts(carts.filter(c => c.id !== id));
        } catch (err) {
            console.error('Gagal menghapus item:', err);
        }
    };

    // Hitung total harga semua item di cart
    const subtotal = carts.reduce((sum, c) => sum + (c.product.price * c.quantity), 0);
    const ongkir = carts.length > 0 ? 25000 : 0; // default ongkos kirim
    const pajak = Math.round(subtotal * 0.1); // 10% pajak contoh
    const totalHarga = subtotal + ongkir + pajak;

    const formatRupiah = (price) => 'Rp ' + Number(price).toLocaleString('id-ID');

    // Pengaman fungsi checkout
    const handleCheckout = () => {
        if (carts.length === 0) {
            alert('Keranjang Anda masih kosong!');
            return;
        }
        navigate('/checkout');
    };

    return (
            <div style={styles.container}>
                {/* Site header (mirip screenshot) */}
                <div style={styles.siteHeader} className="navbar">
                    <h2 className="logo" style={{margin:0}} onClick={() => navigate('/home')}>Cake Shop</h2>
                    <div className="navLinks" style={styles.headerActions}>
                        <span className="navLink" onClick={() => navigate('/location')}>
                            <span className="navIcon"><i className="fi fi-rr-marker"></i></span> Lokasi
                        </span>
                        <span className="navLink" onClick={() => navigate('/orders')}>
                            <span className="navIcon"><i className="fi fi-rr-box"></i></span> Transaksi
                        </span>
                        <span className="navLink" onClick={() => navigate('/chat')}>
                            <span className="navIcon"><i className="fi fi-rr-comment"></i></span> Chat
                        </span>
                        <span className="navLink" onClick={() => navigate('/profile')}>
                            <span className="navIcon"><i className="fi fi-rr-user"></i></span> {user?.name || 'Profile'}
                        </span>
                        <button className="cartBtn" style={styles.cartPill} onClick={() => navigate('/home')}>
                        <span style={styles.navLink} onClick={() => navigate('/home')}><i className="fi fi-rr-home"></i> Home</span>
                        </button>
                        <button className="logoutBtn" style={styles.logoutBtn} onClick={logout}>Logout</button>
                    </div>
                </div>

            {/* Navbar tetap muncul langsung tanpa tertutup loading */}
            <div style={styles.navbar}>
                <button style={styles.backBtn} onClick={() => navigate('/home')}>← Kembali</button>
                <h2 style={styles.logo}><i className="fi fi-rr-shopping-cart"></i> Keranjang Belanja</h2>
                <div></div>
            </div>

            <div style={styles.content}>
                {/* Daftar item cart */}
                <div style={styles.cartList}>
                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '100%' }}>
                            {[1, 2, 3].map((n) => (
                                <div key={n} style={{...styles.cartItem, boxShadow: 'none', border: '1px solid #eee'}}>
                                    <Skeleton width={80} height={80} radius={8} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                    <div style={{ flex: 1, marginLeft: '20px' }}>
                                        <Skeleton width="50%" height={18} baseColor="#f0f0f0" highlightColor="#f8f8f8" style={{ marginBottom: 10 }} />
                                        <Skeleton width="25%" height={14} baseColor="#f0f0f0" highlightColor="#f8f8f8" style={{ marginBottom: 6 }} />
                                        <Skeleton width="15%" height={12} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                    </div>
                                    <Skeleton width={100} height={32} radius={20} baseColor="#f0f0f0" highlightColor="#f8f8f8" style={{ marginRight: 20 }} />
                                    <Skeleton width={80} height={20} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                                </div>
                            ))}
                        </div>
                    ) : carts.length === 0 ? (
                        <div style={styles.empty}>
                            <p style={{fontSize:'60px'}}><i className="fi fi-rr-shopping-cart"></i></p>
                            <p>Keranjang kamu kosong</p>
                            <button style={styles.shopBtn} onClick={() => navigate('/home')}>
                                Mulai Belanja
                            </button>
                        </div>
                    ) : (
                        carts.map(cart => (
                            <div key={cart.id} style={styles.cartItem}>
                                <div style={styles.imageContainer}>
                                    {cart.product.image ? (
                                        <img
                                            src={`http://localhost:8000/storage/${cart.product.image}`}
                                            alt={cart.product.name}
                                            style={styles.image}
                                        />
                                    ) : (
                                        <div style={styles.imagePlaceholder}><i className="fi fi-rr-cake-birthday"></i></div>
                                    )}
                                </div>

                                <div style={styles.itemInfo}>
                                    <h3 style={styles.itemName}>{cart.product.name}</h3>
                                    <p style={styles.itemPrice}>{formatRupiah(cart.product.price)}</p>
                                    <p style={styles.itemCategory}>{cart.product.category?.name}</p>
                                </div>

                                <div style={styles.quantityControl}>
                                    <button
                                        style={styles.qtyBtnSmall}
                                        onClick={() => updateQuantity(cart.id, cart.quantity - 1)}
                                    >-</button>
                                    <span style={styles.qty}>{cart.quantity}</span>
                                    <button
                                        style={styles.qtyBtnSmall}
                                        onClick={() => updateQuantity(cart.id, cart.quantity + 1)}
                                    >+</button>
                                </div>

                                <div style={styles.subtotal}>
                                    {formatRupiah(cart.product.price * cart.quantity)}
                                </div>

                                <button
                                    style={styles.removeBtn}
                                    onClick={() => removeItem(cart.id)}
                                ><i className="fi fi-rr-trash"></i></button>
                            </div>
                        ))
                    )}
                </div>

                {/* Summary / Ringkasan belanja */}
                {loading ? (
                    <div style={{...styles.summary, boxShadow: 'none', border: '1px solid #eee'}}>
                        <Skeleton width="70%" height={22} baseColor="#f0f0f0" highlightColor="#f8f8f8" style={{ marginBottom: 20 }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                            <Skeleton width="30%" height={14} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                            <Skeleton width="20%" height={14} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                            <Skeleton width="35%" height={16} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                            <Skeleton width="40%" height={20} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                        </div>
                        <Skeleton height={45} radius={8} baseColor="#f0f0f0" highlightColor="#f8f8f8" />
                    </div>
                ) : (
                    carts.length > 0 && (
                        <div style={styles.summary}>
                            <h3 style={styles.summaryTitle}>Ringkasan Pesanan</h3>
                            <div style={styles.summaryRowSmall}>
                                <span>Subtotal</span>
                                <span>{formatRupiah(subtotal)}</span>
                            </div>
                            <div style={styles.summaryRowSmall}>
                                <span>Ongkos Kirim</span>
                                <span>{formatRupiah(ongkir)}</span>
                            </div>
                            <div style={styles.summaryRowSmall}>
                                <span>Pajak</span>
                                <span>{formatRupiah(pajak)}</span>
                            </div>

                            <div style={{height:1, background:'#f0f0f0', margin:'12px 0'}} />

                            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                <div>
                                    <div style={{fontSize:14, color:'#666'}}>Total</div>
                                    <div style={{fontSize:20, fontWeight:700, color:'#e91e8c'}}>{formatRupiah(totalHarga)}</div>
                                </div>
                            </div>

                            <button
                                style={styles.checkoutBtn}
                                onClick={handleCheckout}
                            >
                                ✓ Lanjutkan Pembayaran
                            </button>

                            <button style={styles.continueBtn} onClick={() => navigate('/home')}>← Lanjut Belanja</button>
                        </div>
                    )
                )}
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        background: '#f9f9f9',
        minWidth: '195vh',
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
    },

    logo: {
        fontSize: '20px',
        color: '#1a1a2e',
    },

    content: {
        padding: '32px',
        display: 'flex',
        gap: '24px',
        alignItems: 'flex-start',
    },

    cartList: {
        flex: 1,
    },

    cartItem: {
        background: 'white',
        borderRadius: '12px',
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    },

    imageContainer: {
        width: '80px',
        height: '80px',
        borderRadius: '8px',
        overflow: 'hidden',
        background: '#f5f5f5',
        flexShrink: 0,
    },

    image: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    },

    imagePlaceholder: {
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '32px',
    },

    itemInfo: {
        flex: 1,
    },

    itemName: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#1a1a2e',
        marginBottom: '4px',
    },

    itemPrice: {
        fontSize: '14px',
        color: '#e91e8c',
        marginBottom: '2px',
    },

    itemCategory: {
        fontSize: '12px',
        color: '#999',
    },

    quantityControl: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },

    qtyBtn: {
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        border: '1px solid #ddd',
        background: 'white',
        cursor: 'pointer',
        fontSize: '16px',
    },

    qtyBtnSmall: {
        width: '30px',
        height: '30px',
        borderRadius: '8px',
        border: '1px solid #eee',
        background: 'white',
        cursor: 'pointer',
        fontSize: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#c2138d',
    },

    qty: {
        fontSize: '16px',
        fontWeight: 'bold',
        minWidth: '24px',
        textAlign: 'center',
    },

    subtotal: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#1a1a2e',
        minWidth: '120px',
        textAlign: 'right',
    },

    removeBtn: {
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontSize: '20px',
    },

    summary: {
        width: '280px',
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        position: 'sticky',
        top: '24px',
    },

    summaryTitle: {
        fontSize: '18px',
        fontWeight: 'bold',
        marginBottom: '16px',
        color: '#1a1a2e',
    },

    summaryRow: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '12px',
        fontSize: '14px',
        color: '#666',
    },

    totalPrice: {
        fontWeight: 'bold',
        color: '#e91e8c',
        fontSize: '18px',
    },

    checkoutBtn: {
        width: '100%',
        padding: '14px',
        background: '#e91e8c',
        color: 'white',
        border: 'none',
        borderRadius: '28px',
        fontSize: '16px',
        cursor: 'pointer',
        marginTop: '16px',
    },

    continueBtn: {
        width: '100%',
        padding: '12px',
        marginTop: '12px',
        background: '#fff',
        color: '#333',
        border: '1px solid #eee',
        borderRadius: '12px',
        cursor: 'pointer',
    },

    summaryRowSmall: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '8px',
        fontSize: '14px',
        color: '#666',
    },

    siteHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 32px',
        background: 'white',
        boxShadow: '0 1px 6px rgba(0,0,0,0.04)',
    },

    siteLogo: {
        fontSize: '20px',
        fontWeight: 700,
        color: '#e91e8c',
    },

    headerActions: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
    },

    actionItem: {
        color: '#888',
        fontSize: '14px',
    },

    cartPill: {
        background: '#e91e8c',
        color: 'white',
        border: 'none',
        padding: '8px 14px',
        borderRadius: '24px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
    },

    logoutBtn: {
        background: 'white',
        border: '1px solid #eee',
        padding: '8px 12px',
        borderRadius: '20px',
        cursor: 'pointer',
    },

    empty: {
        textAlign: 'center',
        padding: '60px',
        color: '#999',
    },

    shopBtn: {
        padding: '12px 24px',
        background: '#e91e8c',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        marginTop: '16px',
    },

    loading: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
    },
};