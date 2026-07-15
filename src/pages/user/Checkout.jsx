import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

// ====== IMPORT PACKAGES SKELETON ======
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export default function Checkout() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [carts, setCarts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [form, setForm] = useState({
        payment_method: 'midtrans', // default midtrans
        address: user?.address || '',
    });

    // =========================================================
    // MANDATORI: Muat Script Midtrans Snap Secara Dinamis ke DOM
    // =========================================================
    useEffect(() => {
        // Ambil data cart untuk ditampilkan di halaman checkout
        api.get('/cart')
            .then(res => setCarts(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));

        // Suntik script snap.js milik Midtrans secara otomatis
        const midtransScriptUrl = 'https://app.sandbox.midtrans.com/snap/snap.js';
        const clientKey = 'Mid-client-DqoWwwh_AaWaqpKf'; // Ganti dengan Client Key Anda

        // Cek apakah script sudah terpasang sebelumnya
        let scriptTag = document.querySelector(`script[src="${midtransScriptUrl}"]`);
        if (!scriptTag) {
            scriptTag = document.createElement('script');
            scriptTag.src = midtransScriptUrl;
            scriptTag.setAttribute('data-client-key', clientKey);
            scriptTag.async = true;
            document.body.appendChild(scriptTag);
        }

        // Cleanup saat komponen ditutup
        return () => {
            // Biarkan script tetap ada agar tidak berulang kali memuat saat pindah halaman
        };
    }, []);

    // Hitung total harga
    const totalHarga = carts.reduce((sum, c) => sum + (c.product.price * c.quantity), 0);
    const formatRupiah = (price) => 'Rp ' + Number(price).toLocaleString('id-ID');

    // Proses checkout — kirim order ke backend
    const handleCheckout = async () => {
        if (!form.address) {
            setMessage(<><i className="fi fi-rr-cross-circle"></i> Alamat pengiriman harus diisi!</>);
            return;
        }
        setSubmitting(true);
        setMessage('');

try {
            const payload = {
                address: form.address,
                payment_method: form.payment_method,
                phone: user?.phone || '08000000000',
                items: carts.map(item => ({
                    product_id: item.product_id,
                    quantity: item.quantity,
                    price: item.product.price
                }))
            };

            // STEP 1 — Buat order di Laravel
            const orderRes = await api.post('/orders', payload);
            const order = orderRes.data.order ? orderRes.data.order : orderRes.data;

            if (form.payment_method === 'cod') {
                // Jika COD → langsung ke halaman riwayat order
                navigate('/orders');
                return;
            }

            // =========================================================
            // STEP 2 — Ambil snap token dari backend (PASTIKAN HANYA ADA 1 BLOK INI)
            // =========================================================
            const tokenRes = await api.post(`/orders/${order.id}/midtrans-token`);
            const snapToken = tokenRes.data.snap_token;

            // =========================================================
            // STEP 3 — EKSEKUSI POP-UP MIDTRANS SNAP SECARA INSTAN
            // =========================================================
            if (window.snap) {
                window.snap.pay(snapToken, {
                    onSuccess: function(result) {
                        console.log('Pembayaran berhasil:', result);
                        navigate('/orders');
                    },
                    onPending: function(result) {
                        console.log('Pembayaran pending:', result);
                        navigate('/orders');
                    },
                    onError: function(result) {
                        console.log('Pembayaran gagal:', result);
                        setMessage(<><i className="fi fi-rr-cross-circle"></i> Pembayaran gagal. Coba lagi.</>);
                    },
                    onClose: function() {
                        setMessage(<><i className="fi fi-rr-triangle-warning"></i> Pembayaran ditutup sebelum selesai.</>);
                        setSubmitting(false);
                    }
                });
            } else {
                setMessage(<><i className="fi fi-rr-cross-circle"></i> Sistem pembayaran gagal dimuat. Harap segarkan (refresh) halaman.</>);
            }


} catch (err) {
            if (err.response && err.response.status === 422) {
                const errorData = err.response.data;
                
                // Jika error berasal dari validasi form Laravel (ada objek 'errors')
                if (errorData.errors) {
                    const validationErrors = errorData.errors;
                    const firstErrorKey = Object.keys(validationErrors)[0];
                    setMessage(<><i className="fi fi-rr-cross-circle"></i> Validasi Gagal: ${validationErrors[firstErrorKey][0]}</>);
                } else {
                    // Jika error berasal dari pesan throw Exception (seperti stok habis)
                    setMessage(<><i className="fi fi-rr-triangle-warning"></i> ${errorData.message}</>);
                }
            } else if (err.response && (err.response.status === 401 || err.response.status === 419)) {
                setMessage(<><i className="fi fi-rr-lock"></i> Sesi Anda habis. Silakan login ulang.</>);
            } else {
                setMessage(<><i className="fi fi-rr-cross-circle"></i> Checkout gagal. Terjadi masalah pada server.</>);
            }
            console.error(err);
            setSubmitting(false);
        }
    };

    // ====== MAINKAN STYLING OBJEK UNTUK MENCEGAH BLOKIR CSP ======
    const styles = {
        container: { padding: '20px', maxWidth: '1200px', margin: '0 auto', color: '#fff', backgroundColor: '#121212', minHeight: '100vh' },
        navbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '1px solid #333', paddingBottom: '15px' },
        backBtn: { background: 'none', border: 'none', color: '#e91e8c', cursor: 'pointer', fontSize: '16px' },
        logo: { fontSize: '24px', fontWeight: 'bold' },
        content: { display: 'flex', gap: '30px', flexWrap: 'wrap' },
        form: { flex: '1', minWidth: '300px', background: '#1e1e1e', padding: '25px', borderRadius: '8px' },
        summary: { width: '380px', background: '#1e1e1e', padding: '25px', borderRadius: '8px', height: 'fit-content' },
        sectionTitle: { fontSize: '18px', marginBottom: '15px', color: '#e91e8c', borderBottom: '1px solid #2a2a2a', paddingBottom: '5px' },
        label: { display: 'block', marginBottom: '8px', fontSize: '14px', color: '#aaa' },
        textarea: { width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #333', backgroundColor: '#2a2a2a', color: '#fff', marginBottom: '20px', resize: 'vertical' },
        paymentOption: { display: 'flex', alignItems: 'center', gap: '15px', padding: '15px', borderRadius: '8px', cursor: 'pointer', marginBottom: '12px', backgroundColor: '#252525', transition: 'all 0.2s' },
        paymentIcon: { fontSize: '24px' },
        paymentTitle: { fontWeight: 'bold', margin: '0 0 4px 0', fontSize: '15px' },
        paymentDesc: { margin: '0', fontSize: '12px', color: '#aaa' },
        check: { marginLeft: 'auto', fontSize: '18px' },
        summaryTitle: { fontSize: '18px', marginBottom: '20px', fontWeight: 'bold' },
        summaryItem: { display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '14px', color: '#ccc' },
        divider: { margin: '15px 0', borderTop: '1px solid #333' },
        totalRow: { display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px', marginBottom: '25px' },
        totalPrice: { color: '#e91e8c' },
        checkoutBtn: { width: '100%', padding: '14px', backgroundColor: '#e91e8c', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', transition: 'background 0.2s' },
        message: { marginTop: '15px', padding: '12px', borderRadius: '6px', backgroundColor: '#2a1420', color: '#ff4a8a', fontSize: '14px', textAlign: 'center', border: '1px solid #4a152d' }
    };

    return (
        <div style={styles.container}>
            <div style={styles.navbar}>
                <button style={styles.backBtn} onClick={() => navigate('/cart')}>← Kembali</button>
                <h2 style={styles.logo}><i className="fi fi-rr-box"></i> Checkout</h2>
                <div></div>
            </div>

            <div style={styles.content}>
                {loading ? (
                    <div style={{ color: '#aaa', textAlign: 'center', width: '100%', padding: '50px' }}>Memuat informasi checkout...</div>
                ) : (
                    <>
                        <div style={styles.form}>
                            <h3 style={styles.sectionTitle}>Informasi Pengiriman</h3>
                            <label htmlFor="address" style={styles.label}>Alamat Pengiriman</label>
                            <textarea
                                id="address"
                                style={styles.textarea}
                                placeholder="Masukkan alamat lengkap..."
                                value={form.address}
                                onChange={e => setForm({...form, address: e.target.value})}
                                rows={4}
                            />

                            <h3 style={styles.sectionTitle}>Metode Pembayaran</h3>

                            <div
                                style={{
                                    ...styles.paymentOption,
                                    border: form.payment_method === 'midtrans' ? '2px solid #e91e8c' : '2px solid #333'
                                }}
                                onClick={() => setForm({...form, payment_method: 'midtrans'})}
                            >
                                <span style={styles.paymentIcon}><i className="fi fi-rr-credit-card"></i></span>
                                <div>
                                    <p style={styles.paymentTitle}>Pembayaran Online (Midtrans)</p>
                                    <p style={styles.paymentDesc}>Transfer Bank, QRIS, GoPay, OVO, dll</p>
                                </div>
                                {form.payment_method === 'midtrans' && <span style={styles.check}><i className="fi fi-rr-check-circle" style={{color: '#4caf50'}}></i></span>}
                            </div>

                            <div
                                style={{
                                    ...styles.paymentOption,
                                    border: form.payment_method === 'cod' ? '2px solid #e91e8c' : '2px solid #333'
                                }}
                                onClick={() => setForm({...form, payment_method: 'cod'})}
                            >
                                <span style={styles.paymentIcon}><i className="fi fi-rr-money-bill-wave"></i></span>
                                <div>
                                    <p style={styles.paymentTitle}>COD (Bayar di Tempat)</p>
                                    <p style={styles.paymentDesc}>Bayar saat pesanan tiba</p>
                                </div>
                                {form.payment_method === 'cod' && <span style={styles.check}><i className="fi fi-rr-check-circle" style={{color: '#4caf50'}}></i></span>}
                            </div>

                            {message && <p style={styles.message}>{message}</p>}
                        </div>

                        <div style={styles.summary}>
                            <h3 style={styles.summaryTitle}>Ringkasan Order</h3>
                            {carts.map(cart => (
                                <div key={cart.id} style={styles.summaryItem}>
                                    <span>{cart.product.name} x{cart.quantity}</span>
                                    <span>{formatRupiah(cart.product.price * cart.quantity)}</span>
                                </div>
                            ))}
                            <div style={styles.divider}></div>
                            <div style={styles.totalRow}>
                                <span>Total</span>
                                <span style={styles.totalPrice}>{formatRupiah(totalHarga)}</span>
                            </div>
                            <button
                                style={{...styles.checkoutBtn, opacity: submitting ? 0.7 : 1}}
                                onClick={handleCheckout}
                                disabled={submitting}
                            >
                                {submitting ? 'Memproses...' : <><i className="fi fi-rr-check-circle"></i> Buat Pesanan</>}
                            </button>
                            
                        </div>
                    </>
                )}
            </div>
            <div id="snap-container"></div>
        </div>
    );
}