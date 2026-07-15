import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import '../../styles/style.css';

export default function Home() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [unreadChat, setUnreadChat] = useState(0);
    const [sortBy, setSortBy] = useState('terbaru');

    useEffect(() => {
        fetchProducts();
        fetchUnread();

        const interval = setInterval(fetchUnread, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await api.get('/products', {
                params: { 
                    search, 
                    sort: sortBy
                }
            });
            setProducts(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchUnread = async () => {
        try {
            const res = await api.get('/chats/unread');
            setUnreadChat(res.data.unread);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [search, sortBy]);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const formatRupiah = (price) => {
        return 'Rp ' + Number(price).toLocaleString('id-ID');
    };

    return (
        <div className="container">
            {/* Navbar */}
            <div className="navbar">
                <h2 className="logo" onClick={() => navigate('/home')}>Cake Shop</h2>
                <div className="navLinks">
                    <span className="navLink" onClick={() => navigate('/location')}>
                        <span className="navIcon"><i className="fi fi-rr-marker"></i></span> Lokasi
                    </span>
                    <span className="navLink" onClick={() => navigate('/orders')}>
                        <span className="navIcon"><i className="fi fi-rr-box"></i></span> Order
                    </span>
                    <span className="navLink" onClick={() => { setUnreadChat(0); navigate('/chat'); }}>
                        <span className="navIcon"><i className="fi fi-rr-comment"></i></span> Chat
                        {unreadChat > 0 && <span className="badge">{unreadChat}</span>}
                    </span>
                    <span className="navLink" onClick={() => navigate('/profile')}>
                        <span className="navIcon"><i className="fi fi-rr-user"></i></span> {user?.name}
                    </span>
                    <button className="cartBtn" onClick={() => navigate('/cart')}>
                        <span className="cartIcon"><i className="fi fi-rr-shopping-cart"></i></span> Cart
                    </button>
                    <button className="logoutBtn" onClick={handleLogout}>Logout</button>
                </div>
            </div>

            {/* Welcome & Search Section - Sejajar Kiri & Kanan Penuh */}
            <div className="welcomeSection">
                <div className="welcomeContent">
                    <p className="welcomeText">Selamat datang, {user?.name}</p>
                    <h1 className="mainTitle">Temukan kue favoritmu</h1>
                    <p className="subTitle">Pesan fresh, antar ke pintu rumahmu.</p>
                </div>
                <div className="searchContainer">
                    <input
                        className="searchInput"
                        type="text"
                        placeholder="Cari kue..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <span className="searchIcon"><i className="fi fi-rr-search"></i></span>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="mainContent">
                <div className="productSection">
                    <div className="productHeader">
                        <h2 className="productTitle">Semua Produk</h2>
                        <div className="sortContainer">
                            <span className="sortLabel">Urutkan:</span>
                            <select 
                                className="sortSelect"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="terbaru">Terbaru</option>
                                <option value="termurah">Harga Terendah</option>
                                <option value="termahal">Harga Tertinggi</option>
                                <option value="terlaris">Terlaris</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="productList">
                            {[1, 2, 3, 4].map((n) => (
                                <div key={n} className="productCard">
                                    <Skeleton height={140} width={180} style={{ borderRadius: '12px 0 0 12px' }} baseColor="#f5f5f5" highlightColor="#eaeaea" />
                                    <div className="productInfo">
                                        <Skeleton width={100} height={14} style={{ marginBottom: '8px' }} />
                                        <Skeleton width={220} height={20} style={{ marginBottom: '8px' }} />
                                        <Skeleton width={400} height={16} style={{ marginBottom: '8px' }} />
                                        <Skeleton width={60} height={12} />
                                    </div>
                                    <div className="productActions">
                                        <Skeleton width={100} height={24} />
                                        <Skeleton width={120} height={36} style={{ borderRadius: '20px', marginTop: '8px' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="empty">Produk tidak ditemukan <i className="fi fi-rr-sad"></i></div>
                    ) : (
                        <div className="productList">
                            {products.map(product => (
                                <div
                                    key={product.id}
                                    className="productCard"
                                    onClick={() => navigate(`/products/${product.id}`)}
                                >
                                    <div className="productImageContainer">
                                        {product.image ? (
                                            <img
                                                src={`http://localhost:8000/storage/${product.image}`}
                                                alt={product.name}
                                                className="productImage"
                                            />
                                        ) : (
                                            <div className="imagePlaceholder"><i className="fi fi-rr-cake-birthday"></i></div>
                                        )}
                                    </div>
                                    
                                    <div className="productInfo">
                                        <div className="productBadges">
                                            <span className="categoryBadge">{product.category?.name || 'Premium Cakes'}</span>
                                        </div>
                                        <h3 className="productName">{product.name}</h3>
                                        <p className="productDescription">{product.description}</p>
                                        <p className="productStock">Stok: {product.stock}</p>
                                    </div>

                                    <div className="productActions">
                                        <p className="productPrice">{formatRupiah(product.price)}</p>
                                        <button 
                                            className="addToCartBtn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(`/products/${product.id}`);
                                            }}
                                        >
                                            <span className="cartIconSmall"><i className="fi fi-rr-shopping-cart-add"></i></span> + Keranjang
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}