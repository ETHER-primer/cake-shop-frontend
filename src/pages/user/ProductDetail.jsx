import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [message, setMessage] = useState('');
    const [reviews, setReviews] = useState([]);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const [reviewMessage, setReviewMessage] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        const initData = async () => {
            setLoading(true);
            await Promise.all([
                fetchProduct(),
                fetchReviews()
            ]);
            setLoading(false);
        };
        initData();
    }, [id]);

    useEffect(() => {
        if (product) {
            setQuantity(product.stock > 0 ? 1 : 0);
            setImageError(false);
        }
    }, [product]);

    const fetchProduct = async () => {
        try {
            const res = await api.get(`/products/${id}`);
            setProduct(res.data);
        } catch {
            navigate('/home');
        }
    };

    const fetchReviews = async () => {
        try {
            const res = await api.get(`/products/${id}/reviews`);
            setReviews(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const addToCart = async () => {
        if (!product || product.stock === 0) return;
        try {
            await api.post('/cart', { product_id: id, quantity });
            setMessage('Berhasil ditambahkan ke keranjang!');
        } catch (err) {
            setMessage('Gagal menambahkan ke keranjang.');
        }
    };

    const submitReview = async () => {
        setSubmittingReview(true);
        setReviewMessage('');
        try {
            await api.post(`/products/${id}/reviews`, reviewForm);
            setReviewMessage('Ulasan berhasil dikirim!');
            setReviewForm({ rating: 5, comment: '' });
            await Promise.all([
                fetchReviews(),
                fetchProduct()
            ]);
        } catch (err) {
            setReviewMessage(err.response?.data?.message || 'Gagal mengirim ulasan.');
        } finally {
            setSubmittingReview(false);
        }
    };

    const deleteReview = async (reviewId) => {
        if (!window.confirm('Apakah Anda yakin ingin menghapus ulasan ini?')) return;
        try {
            await api.delete(`/reviews/${reviewId}`);
            await Promise.all([
                fetchReviews(),
                fetchProduct()
            ]);
        } catch {
            alert('Gagal menghapus ulasan');
        }
    };

    const formatRupiah = (price) => 'Rp ' + Number(price).toLocaleString('id-ID');

    return (
        <div style={styles.container}>
            {/* Tombol Kembali */}
            <div style={styles.headerArea}>
                <button style={styles.backBtn} onClick={() => navigate('/home')}>
                    <span style={{ marginRight: '6px' }}>←</span> Kembali
                </button>
            </div>

            {loading ? (
                <div style={styles.card}>
                    <div style={styles.imageContainer}>
                        <Skeleton height="100%" />
                    </div>
                    <div style={styles.info}>
                        <Skeleton width="150px" height={15} style={{ marginBottom: 12 }} />
                        <Skeleton width="320px" height={32} style={{ marginBottom: 12 }} />
                        <Skeleton width="180px" height={24} style={{ marginBottom: 15 }} />
                        <Skeleton count={2} height={15} style={{ marginBottom: 8 }} />
                        <Skeleton width="100%" height={50} style={{ marginTop: 25 }} />
                    </div>
                </div>
            ) : (
                product && (
                    <>
                        {/* Area Utama Produk */}
                        <div style={styles.card}>
                            <div style={styles.imageContainer}>
                                {product.image && !imageError ? (
                                    <img 
                                        src={`http://localhost:8000/storage/${product.image}`} 
                                        alt={product.name} 
                                        style={styles.image} 
                                        onError={() => setImageError(true)}
                                    />
                                ) : (
                                    <div style={styles.imagePlaceholder}></div>
                                )}
                            </div>
                            
                            <div style={styles.info}>
                                <p style={styles.category}>{product.category?.name || 'Premium Cakes'}</p>
                                <h1 style={styles.name}>{product.name}</h1>
                                <p style={styles.price}>{formatRupiah(product.price)}</p>
                                <p style={styles.description}>{product.description}</p>
                                
                                <div style={styles.meta}>
                                    <span style={styles.metaItem}>
                                        <i className="fi fi-sr-star" style={{ color: '#ffc107', fontSize: '13px' }}></i> 
                                        {product.average_rating > 0 ? Number(product.average_rating).toFixed(1) : 'Belum ada rating'}
                                    </span>
                                    <span style={styles.metaItem}>
                                        <i className="fi fi-rr-box" style={{ fontSize: '13px' }}></i> 
                                        Stok: {product.stock}
                                    </span>
                                    <span style={styles.metaItem}>
                                        <i className="fi fi-rr-comment" style={{ fontSize: '13px' }}></i> 
                                        {product.total_reviews} ulasan
                                    </span>
                                </div>
                                
                                {/* Selektor Jumlah Pembelian */}
                                <div style={styles.quantityContainer}>
                                    <span style={styles.label}>Jumlah:</span>
                                    <div style={styles.qtySelector}>
                                        <button 
                                            style={styles.qtyBtn} 
                                            onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                            disabled={quantity <= 1}
                                        >-</button>
                                        <span style={styles.qty}>{quantity}</span>
                                        <button 
                                            style={styles.qtyBtn} 
                                            onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                                            disabled={quantity >= product.stock}
                                        >+</button>
                                    </div>
                                </div>

                                {message && <p style={styles.message}>{message}</p>}
                                
                                <button 
                                    style={{
                                        ...styles.addCartBtn,
                                        backgroundColor: product.stock === 0 ? '#ddd' : '#e91e8c',
                                        cursor: product.stock === 0 ? 'not-allowed' : 'pointer'
                                    }} 
                                    onClick={addToCart}
                                    disabled={product.stock === 0}
                                >
                                    <i className="fi fi-rr-shopping-cart-add" style={{ marginRight: '8px', fontSize: '16px' }}></i> 
                                    Tambah ke Keranjang
                                </button>
                            </div>
                        </div>

                        {/* Garis Pemisah Desain */}
                        <hr style={styles.divider} />

                        {/* Bagian Ulasan */}
                        <div style={styles.reviewSection}>
                            <h3 style={styles.reviewTitle}>Ulasan Pembeli ({reviews.length})</h3>

                            {user && (
                                <div style={styles.reviewForm}>
                                    <h4 style={styles.formTitle}>
                                        <i className="fi fi-rr-edit" style={{ marginRight: '8px' }}></i> Tulis Ulasan
                                    </h4>

                                    <div style={styles.starContainer}>
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <span
                                                key={star}
                                                style={{
                                                    ...styles.star,
                                                    color: star <= reviewForm.rating ? '#ffc107' : '#ddd'
                                                }}
                                                onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                            >★</span>
                                        ))}
                                        <span style={styles.ratingLabel}>{reviewForm.rating}/5</span>
                                    </div>

                                    <textarea
                                        style={styles.textarea}
                                        placeholder="Tulis ulasan kamu disini..."
                                        value={reviewForm.comment}
                                        onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                        rows={3}
                                    />

                                    {reviewMessage && <p style={{ ...styles.reviewMsg, color: '#e91e8c' }}>{reviewMessage}</p>}

                                    <button
                                        style={{ ...styles.submitReviewBtn, opacity: submittingReview ? 0.7 : 1 }}
                                        onClick={submitReview}
                                        disabled={submittingReview}
                                    >
                                        <i className="fi fi-rr-paper-plane" style={{ marginRight: '8px' }}></i> Kirim Ulasan
                                    </button>
                                </div>
                            )}

                            {reviews.length === 0 ? (
                                <p style={styles.noReview}>Belum ada ulasan. Jadilah yang pertama!</p>
                            ) : (
                                reviews.map(review => (
                                    <div key={review.id} style={styles.reviewCard}>
                                        <div style={styles.reviewHeader}>
                                            <span style={styles.reviewUser}>
                                                <i className="fi fi-rr-user" style={{ color: '#e91e8c', marginRight: '6px' }}></i> {review.user?.name}
                                            </span>
                                            <span style={styles.reviewRating}>
                                                {[1, 2, 3, 4, 5].map(s => (
                                                    <span key={s} style={{ color: s <= review.rating ? '#ffc107' : '#ddd', marginRight: '2px' }}>★</span>
                                                ))}
                                            </span>
                                        </div>
                                        <p style={styles.reviewComment}>{review.comment}</p>
                                        <div style={styles.reviewFooter}>
                                            <span style={styles.reviewDate}>
                                                {new Date(review.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                            </span>
                                            {(user?.id === review.user_id || user?.role === 'admin') && (
                                                <button
                                                    style={styles.deleteReviewBtn}
                                                    onClick={() => deleteReview(review.id)}
                                                >
                                                    <i className="fi fi-rr-trash" style={{ marginRight: '4px' }}></i> Hapus
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </>
                )
            )}
        </div>
    );
}

// ==========================================
// 4. DESAIN STYLES FULL SCREEN & EDGE-TO-EDGE
// ==========================================
const styles = {
    container: {
        width: '193vh',
        minHeight: '100vh',
        backgroundColor: '#ffffff',
        padding: '0 24px',
        boxSizing: 'border-box',
        fontFamily: 'system-ui, -apple-system, sans-serif',
    },

    headerArea: {
        width: '100%',
        padding: '24px 0 10px 0',
        display: 'flex',
        justifyContent: 'flex-start',
    },

    backBtn: {
        background: 'none',
        border: 'none',
        fontSize: '13px',
        fontWeight: 'bold',
        cursor: 'pointer',
        color: '#e91e8c',
        display: 'flex',
        alignItems: 'center',
        textDecoration: 'none',
    },

    card: {
        display: 'flex',
        width: '100%',
        gap: '48px', // Jarak yang lebar antara gambar kue dan detail teks di kanan
        marginTop: '20px',
        marginBottom: '40px',
        flexWrap: 'wrap',
    },

    imageContainer: {
        width: '420px', // Proporsi lebar gambar agar mendominasi sisi kiri dengan manis
        height: '350px',
        borderRadius: '16px', // Membulat halus sesuai gambar acuan
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        backgroundColor: '#fbfbfb',
        flexShrink: 0,
    },

    image: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    },

    imagePlaceholder: {
        height: '100%',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '80px',
        backgroundColor: '#fff0f5',
    },

    info: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center', // Konten teks sejajar vertikal di samping gambar
        minWidth: '320px',
    },

    category: {
        color: '#e91e8c',
        fontSize: '11px',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        marginBottom: '6px',
    },

    name: {
        fontSize: '32px',
        fontWeight: '700',
        color: '#000000',
        marginBottom: '4px',
        letterSpacing: '-0.5px',
    },

    price: {
        fontSize: '22px',
        fontWeight: '700',
        color: '#e91e8c',
        marginBottom: '16px',
    },

    description: {
        color: '#777777',
        fontSize: '14px',
        lineHeight: '1.6',
        marginBottom: '20px',
        maxWidth: '550px',
    },

    meta: {
        display: 'flex',
        gap: '20px',
        color: '#888888',
        fontSize: '12px',
        marginBottom: '24px',
    },

    metaItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
    },

    quantityContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '24px',
    },

    label: {
        fontSize: '13px',
        fontWeight: 'bold',
        color: '#333333',
    },

    // Desain Box Selektor Kapsul Modern
    qtySelector: {
        display: 'inline-flex',
        alignItems: 'center',
        border: '1px solid #e2e8f0',
        borderRadius: '30px', // Menjadikan bentuk kapsul memanjang yang rapi
        padding: '3px 12px',
        backgroundColor: '#ffffff',
    },

    qtyBtn: {
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontSize: '16px',
        color: '#888888',
        padding: '0 8px',
        outline: 'none',
        fontWeight: 'bold',
    },

    qty: {
        fontSize: '13px',
        fontWeight: '600',
        color: '#333333',
        minWidth: '24px',
        textAlign: 'center',
    },

    addCartBtn: {
        width: '100%', // Menjadikan lebar tombol mengikuti container info
        padding: '15px',
        color: '#ffffff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 'bold',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(233, 30, 140, 0.2)',
        transition: 'background-color 0.2s ease',
    },

    divider: {
        border: 'none',
        borderTop: '1px solid #eaeaea',
        margin: '40px 0',
        width: '100%',
    },

    message: {
        color: '#2e7d32',
        fontSize: '13px',
        fontWeight: '500',
        marginBottom: '12px',
    },

    reviewSection: {
        width: '100%',
        maxWidth: '800px',
        margin: '0 auto',
    },

    reviewTitle: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#333333',
        marginBottom: '20px',
        textAlign: 'center',
    },

    reviewForm: {
        backgroundColor: '#f8f9fa',
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '32px',
        border: '1px solid #f1f1f1',
    },

    formTitle: {
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#333333',
        marginBottom: '12px',
    },

    starContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        marginBottom: '14px',
    },

    star: {
        fontSize: '24px',
        cursor: 'pointer',
        userSelect: 'none',
    },

    ratingLabel: {
        fontSize: '12px',
        color: '#666666',
        marginLeft: '6px',
        fontWeight: '600',
    },

    textarea: {
        width: '100%',
        padding: '12px 16px',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        backgroundColor: '#111111', // Area input gelap seperti di gambar
        color: '#ffffff', // Teks di dalam input berwarna putih
        fontSize: '13px',
        resize: 'vertical',
        boxSizing: 'border-box',
        marginBottom: '16px',
        outline: 'none',
    },

    reviewMsg: {
        fontSize: '12px',
        marginBottom: '10px',
    },

    submitReviewBtn: {
        padding: '10px 20px',
        backgroundColor: '#e91e8c',
        color: '#ffffff',
        border: 'none',
        borderRadius: '20px',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: 'bold',
        display: 'inline-flex',
        alignItems: 'center',
    },

    noReview: {
        color: '#999999',
        textAlign: 'center',
        padding: '40px 0',
        fontSize: '13px',
        fontStyle: 'italic',
    },

    reviewCard: {
        borderBottom: '1px solid #f1f1f1',
        paddingBottom: '20px',
        marginBottom: '20px',
    },

    reviewHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '8px',
    },

    reviewUser: {
        fontWeight: 'bold',
        fontSize: '13px',
        color: '#333333',
    },

    reviewRating: {
        fontSize: '14px',
    },

    reviewComment: {
        color: '#555555',
        fontSize: '13px',
        lineHeight: '1.6',
        marginBottom: '10px',
    },

    reviewFooter: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    reviewDate: {
        fontSize: '11px',
        color: '#aaaaaa',
    },

    deleteReviewBtn: {
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color: '#f44336',
        fontSize: '12px',
    },
};