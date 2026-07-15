import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';

export default function AdminProducts() {
    const navigate = useNavigate();
    const location = useLocation();

    // State untuk data produk
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [message, setMessage] = useState('');
    const [form, setForm] = useState({
        name: '', description: '', price: '', stock: '', category_id: '', image: null
    });

    // State untuk kontrol Sidebar Interaktif (Hover)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Menu list yang disinkronkan secara konsisten
    const menuItems = [
        { path: '/admin/dashboard', name: 'Dashboard', icon: <i className="fi fi-rr-chart-histogram"></i> },
        { path: '/admin/users', name: 'Total Users', icon: <i className="fi fi-rr-users"></i> },
        { path: '/admin/products', name: 'Produk', icon: <i className="fi fi-rr-cake-birthday"></i> },
        { path: '/admin/orders', name: 'Pesanan', icon: <i className="fi fi-rr-box"></i> },
        { path: '/admin/chat', name: 'Chat Admin', icon: <i className="fi fi-rr-comment"></i> },
    ];

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await api.get('/products');
            // Penanganan jika response dibungkus data array langsung atau properti objek
            if (Array.isArray(res.data)) {
                setProducts(res.data);
            } else if (res.data?.products) {
                setProducts(res.data.products);
            } else if (res.data?.data) {
                setProducts(res.data.data);
            }
        } catch (err) {
            console.error("Gagal mengambil produk:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            if (Array.isArray(res.data)) {
                setCategories(res.data);
            } else if (res.data?.data) {
                setCategories(res.data.data);
            }
        } catch (err) {
            console.error("Gagal mengambil kategori:", err);
        }
    };

    const resetForm = () => {
        setForm({ name:'', description:'', price:'', stock:'', category_id:'', image:null });
        setEditProduct(null);
        setShowForm(false);
    };

    const handleEdit = (product) => {
        setForm({
            name:        product.name,
            description: product.description || '',
            price:       product.price,
            stock:       product.stock,
            category_id: product.category_id || '',
            image:       null, 
        });
        setEditProduct(product);
        setShowForm(true);
    };

    const BACKEND_BASE_URL = 'http://localhost:8000';

    const handleSubmit = async () => {
        const formData = new FormData();
        formData.append('name', form.name);
        formData.append('description', form.description);
        formData.append('price', form.price);
        formData.append('stock', form.stock);
        formData.append('category_id', form.category_id);
        if (form.image) formData.append('image', form.image, form.image.name);

        try {
            if (editProduct) {
                formData.append('_method', 'PUT');
                await api.post(`/products/${editProduct.id}?_method=PUT`, formData);
                setMessage(<><i className="fi fi-rr-check-circle"></i> Produk berhasil diupdate!</>);
            } else {
                await api.post('/products', formData);
                setMessage(<><i className="fi fi-rr-check-circle"></i> Produk berhasil ditambahkan!</>);
            }
            resetForm();
            fetchProducts();
        } catch (err) {
            console.log('Error detail:', err.response?.data);
            setMessage(<><i className="fi fi-rr-cross-circle"></i> Gagal menyimpan produk.</>);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Yakin ingin menghapus produk ini?')) return;
        try {
            await api.delete(`/products/${id}`);
            setMessage(<><i className="fi fi-rr-check-circle"></i> Produk berhasil dihapus!</>);
            fetchProducts();
        } catch {
            setMessage(<><i className="fi fi-rr-cross-circle"></i> Gagal menghapus produk.</>);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const formatRupiah = (price) => 'Rp ' + Number(price).toLocaleString('id-ID');

    const getImageUrl = (image) => {
        if (!image) return '';

        let normalizedPath = String(image).trim().replace(/\\/g, '/');
        if (/^https?:\/\//i.test(normalizedPath)) return normalizedPath;

        normalizedPath = normalizedPath.replace(/^\/+/, '');
        normalizedPath = normalizedPath.replace(/^public\//, '');
        normalizedPath = normalizedPath.replace(/^storage\//, '');
        normalizedPath = normalizedPath.replace(/^storage\/app\/public\//, '');
        normalizedPath = normalizedPath.replace(/^public\/storage\//, '');

        return `${BACKEND_BASE_URL}/storage/${normalizedPath}`;
    };

    const sidebarWidth = isSidebarOpen ? '260px' : '70px';

    return (
        <div style={styles.container}>
            {/* 1. SIDEBAR UTAMA ADMIN (DENGAN EFEK HOVER KONSISTEN) */}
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

            {/* 2. AREA KONTEN UTAMA (Mengunci lebar kanan agar layout stabil) */}
            <div style={styles.mainContent}>
                {/* Header Atas */}
                <header style={styles.header}>
                    <h1 style={styles.headerTitle}>Manajemen Katalog Produk</h1>
                    <div style={styles.adminProfile}>
                        <span style={styles.profileAvatar}>A</span>
                        <span style={styles.profileName}>Admin</span>
                    </div>
                </header>

                {/* Body Konten */}
                <main style={styles.bodyContent}>
                    <div style={styles.contentWrapper}>
                        <div style={styles.topHeader}>
                            <h2 style={styles.subTitle}>Daftar Menu Kue & Roti</h2>
                            <button style={styles.addBtn} onClick={() => setShowForm(true)}>+ Tambah Produk Baru</button>
                        </div>

                        {message && <div style={styles.messageBox}>{message}</div>}

                        {/* Form tambah/edit produk */}
                        {showForm && (
                            <div style={styles.formCard}>
                                <h3 style={styles.formTitle}>{editProduct ? <><i className="fi fi-rr-pencil"></i> Edit Rincian Produk</> : <><i className="fi fi-rr-add"></i> Daftarkan Produk Baru</>}</h3>
                                <input style={styles.input} placeholder="Nama Produk" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                                <textarea style={styles.textarea} placeholder="Deskripsi kue..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} />
                                <div style={styles.row}>
                                    <input style={styles.input} placeholder="Harga" type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
                                    <input style={styles.input} placeholder="Stok" type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} />
                                </div>
                                <select style={styles.select} value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
                                    <option value="">Pilih Kategori Menu</option>
                                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                </select>
                                <div style={styles.fileContainer}>
                                    <label style={styles.fileLabel}>Unggah Foto Produk:</label>
                                    <input type="file" accept="image/*" style={styles.fileInput} onChange={e => setForm({...form, image: e.target.files[0]})} />
                                </div>
                                <div style={styles.formBtns}>
                                    <button style={styles.saveBtn} onClick={handleSubmit}><i className="fi fi-rr-disk"></i> Simpan Produk</button>
                                    <button style={styles.cancelBtn} onClick={resetForm}>Batal</button>
                                </div>
                            </div>
                        )}

                        {/* Tabel Utama Daftar Produk */}
                        <div style={styles.tableCard}>
                            {loading ? (
                                <div style={styles.loading}>Loading produk...</div>
                            ) : (
                                <table style={styles.table}>
                                    <thead>
                                        <tr style={styles.tableHeader}>
                                            <th style={{...styles.th, width: '80px'}}>Foto</th>
                                            <th style={styles.th}>Nama Kue</th>
                                            <th style={styles.th}>Kategori</th>
                                            <th style={styles.th}>Harga</th>
                                            <th style={styles.th}>Stok</th>
                                            <th style={styles.th}>Rating</th>
                                            <th style={{...styles.th, textAlign: 'center', width: '180px'}}>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" style={styles.emptyCell}>Belum ada produk terdaftar di katalog ini.</td>
                                            </tr>
                                        ) : (
                                            products.map(product => (
                                                <tr key={product.id} style={styles.tableRow}>
                                                    <td style={styles.td}>
                                                        {product.image ? (
                                                            <img src={getImageUrl(product.image)} alt={product.name} style={styles.productImg} />
                                                        ) : (
                                                            <div style={styles.imgPlaceholder}><i className="fi fi-rr-cake-birthday"></i></div>
                                                        )}
                                                    </td>
                                                    <td style={{...styles.td, fontWeight: '600', color: '#1e293b'}}>{product.name}</td>
                                                    <td style={styles.td}><span style={styles.categoryBadge}>{product.category?.name || 'Umum'}</span></td>
                                                    <td style={{...styles.td, color: '#059669', fontWeight: '600'}}>{formatRupiah(product.price)}</td>
                                                    <td style={styles.td}>
                                                        <span style={{
                                                            ...styles.stockBadge,
                                                            backgroundColor: product.stock > 5 ? '#eff6ff' : '#fef2f2',
                                                            color: product.stock > 5 ? '#2563eb' : '#dc2626'
                                                        }}>
                                                            {product.stock} pcs
                                                        </span>
                                                    </td>
                                                    <td style={{...styles.td, color: '#eab308', fontWeight: '500'}}>⭐ {Number(product.average_rating || 0).toFixed(1)}</td>
                                                    <td style={styles.td}>
                                                        <div style={styles.actionGroup}>
                                                            <button style={styles.editBtn} onClick={() => handleEdit(product)}><i className="fi fi-rr-pencil"></i> Edit</button>
                                                            <button style={styles.deleteBtn} onClick={() => handleDelete(product.id)}><i className="fi fi-rr-trash"></i> Hapus</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

const styles = {
    // LAYOUT WRAPPER UTAMA
    container: { 
        display: 'flex', 
        minHeight: '100vh', 
        minWidth: '160vh',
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
        transition: 'padding-left 0.3s ease', 
        boxSizing: 'border-box' 
    },
    bodyContent: { 
        flex: 1, 
        padding: '30px', 
        overflowY: 'auto',
        boxSizing: 'border-box'
    },
    contentWrapper: { 
        width: '100%', 
        display: 'flex', 
        flexDirection: 'column' 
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
    
    // GLOBAL HEADER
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

    // TOP SUB-HEADER
    topHeader: { 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '24px' 
    },
    subTitle: { 
        fontSize: '18px', 
        fontWeight: '700', 
        color: '#1e293b', 
        margin: 0 
    },
    addBtn: { 
        padding: '10px 20px', 
        background: '#e91e8c', 
        color: 'white', 
        border: 'none', 
        borderRadius: '8px', 
        cursor: 'pointer', 
        fontWeight: '600', 
        fontSize: '14px', 
        boxShadow: '0 2px 4px rgba(233,30,140,0.2)' 
    },
    messageBox: { 
        padding: '12px 16px', 
        background: '#f0fdf4', 
        borderLeft: '4px solid #16a34a', 
        color: '#15803d', 
        borderRadius: '6px', 
        marginBottom: '20px', 
        fontSize: '14px', 
        fontWeight: '500' 
    },
    
    // FORM MANAJEMEN PRODUK (FORM CARD)
    formCard: { 
        background: 'white', 
        borderRadius: '12px', 
        padding: '24px', 
        marginBottom: '24px', 
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', 
        border: '1px solid #e2e8f0' 
    },
    formTitle: { 
        fontSize: '16px', 
        fontWeight: '600', 
        color: '#000000', 
        margin: '0 0 16px 0' 
    },
    input: { 
        width: '100%', 
        padding: '12px 14px', 
        borderRadius: '8px', 
        border: '1px solid #cbd5e1', 
        fontSize: '14px', 
        marginBottom: '14px', 
        boxSizing: 'border-box', 
        outline: 'none', 
        color: '#ffffff'
    },
    textarea: { 
        width: '100%', 
        padding: '12px 14px', 
        borderRadius: '8px', 
        border: '1px solid #cbd5e1', 
        fontSize: '14px', 
        marginBottom: '14px', 
        resize: 'vertical', 
        boxSizing: 'border-box', 
        outline: 'none', 
        color: '#ffffff', 
        fontFamily: 'inherit' 
    },
    row: { 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '14px' 
    },
    select: { 
        width: '100%', 
        padding: '12px 14px', 
        borderRadius: '8px', 
        border: '1px solid #cbd5e1', 
        fontSize: '14px', 
        marginBottom: '16px', 
        backgroundColor: '#fff', 
        outline: 'none', 
        color: '#334155' 
    },
    fileContainer: { 
        marginBottom: '20px', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '6px' 
    },
    fileLabel: { 
        fontSize: '13px', 
        color: '#64748b', 
        fontWeight: '500' 
    },
    fileInput: { 
        fontSize: '14px', 
        color: '#64748b' 
    },
    formBtns: { 
        display: 'flex', 
        gap: '12px' 
    },
    saveBtn: { 
        padding: '10px 24px', 
        background: '#e91e8c', 
        color: 'white', 
        border: 'none', 
        borderRadius: '8px', 
        cursor: 'pointer', 
        fontWeight: '600' 
    },
    cancelBtn: { 
        padding: '10px 24px', 
        background: '#f1f5f9', 
        color: '#475569', 
        border: 'none', 
        borderRadius: '8px', 
        cursor: 'pointer', 
        fontWeight: '500' 
    },
    
    // TABEL DATA PRODUK (TABLE CARD)
    tableCard: { 
        background: 'white', 
        borderRadius: '12px', 
        overflow: 'hidden', 
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', 
        border: '1px solid #e2e8f0',
        
    },
    table: { 
        width: '100%', 
        borderCollapse: 'collapse', 
        textAlign: 'left' 
    },
    tableHeader: { 
        backgroundColor: '#f8fafc', 
        borderBottom: '1px solid #e2e8f0' 
    },
    th: { 
        padding: '14px 20px', 
        fontSize: '13px', 
        color: '#64748b', 
        fontWeight: '600' 
    },
    tableRow: { 
        borderBottom: '1px solid #f1f5f9', 
        transition: 'background-color 0.2s',
        '&:hover': { backgroundColor: '#f8fafc' } 
    },
    td: { 
        padding: '14px 20px', 
        fontSize: '14px', 
        color: '#475569', 
        verticalAlign: 'middle' 
    },
    emptyCell: { 
        padding: '40px 20px', 
        textAlign: 'center', 
        color: '#94a3b8', 
        fontSize: '14px' 
    },

    // BADGE, GAMBAR, & UNIT AKSESORIS TABEL
    productImg: { 
        width: '45px', 
        height: '45px', 
        borderRadius: '8px', 
        objectFit: 'cover', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)' 
    },
    imgPlaceholder: { 
        width: '45px', 
        height: '45px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        fontSize: '20px', 
        background: '#f1f5f9', 
        borderRadius: '8px' 
    },
    categoryBadge: { 
        backgroundColor: '#f1f5f9', 
        color: '#475569', 
        padding: '4px 8px', 
        borderRadius: '6px', 
        fontSize: '12px', 
        fontWeight: '500' 
    },
    stockBadge: { 
        padding: '4px 8px', 
        borderRadius: '6px', 
        fontSize: '12px', 
        fontWeight: '600' 
    },
    actionGroup: { 
        display: 'flex', 
        gap: '8px', 
        justifyContent: 'center' 
    },
    editBtn: { 
        padding: '6px 14px', 
        background: '#eff6ff', 
        color: '#2563eb', 
        border: '1px solid #bfdbfe', 
        borderRadius: '6px', 
        cursor: 'pointer', 
        fontSize: '13px', 
        fontWeight: '500' 
    },
    deleteBtn: { 
        padding: '6px 14px', 
        background: '#fef2f2', 
        color: '#dc2626', 
        border: '1px solid #fecaca', 
        borderRadius: '6px', 
        cursor: 'pointer', 
        fontSize: '13px', 
        fontWeight: '500' 
    },
    loading: { 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        padding: '60px', 
        color: '#64748b', 
        fontSize: '15px' 
    }
};