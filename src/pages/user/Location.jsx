import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useAuth } from '../../context/AuthContext';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// ====== IMPORT PACKAGES SKELETON ======
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

// Fix icon marker Leaflet yang tidak muncul di React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Koordinat lokasi toko
const STORE_LOCATION = {
    lat: -5.2045949,
    lng: 119.4969103,
    name: 'Cake Shop',
    address: 'UIN Alauddin Makassar, Jl. H. M. Yasin Limpo No.36, Gowa',
    phone: '081242308405',
    hours: 'Senin - Sabtu: 08.00 - 20.00',
};

export default function Location() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    // Buka Google Maps dengan koordinat presisi toko Cake Shop
    const openGoogleMaps = () => {
        const url = `https://www.google.com/maps/search/?api=1&query=${STORE_LOCATION.lat},${STORE_LOCATION.lng}`;
        window.open(url, '_blank');
    };

    return (
        <div style={styles.container}>
            {/* Navbar */}
            <div style={styles.navbar}>
                <h2 style={styles.logo} onClick={() => navigate('/home')}><i className="fi fi-rr-cake-birthday"></i> Cake Shop</h2>
                <div style={styles.navLinks}>
                    <span style={styles.navLink} onClick={() => navigate('/home')}><i className="fi fi-rr-home"></i> Home</span>
                    <span style={styles.navLinkActive}><i className="fi fi-rr-marker"></i> Lokasi</span>
                    <span style={styles.navLink} onClick={() => navigate('/orders')}><i className="fi fi-rr-box"></i> Pesanan</span>
                    <span style={styles.navLink} onClick={() => navigate('/cart')}><i className="fi fi-rr-shopping-cart"></i> Cart</span>
                    <span style={styles.navLink} onClick={() => navigate('/chat')}><i className="fi fi-rr-comment"></i> Chat</span>
                    
                    {/* Mengamankan nama profil di Navbar dengan Skeleton mikro jika context Auth sedang memuat */}
                    <span style={styles.navLink} onClick={() => navigate('/profile')}>
                        <i className="fi fi-rr-user"></i> {user ? user.name : <Skeleton width={60} inline baseColor="#f0f0f0" highlightColor="#f8f8f8" />}
                    </span>
                    
                    <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
                </div>
            </div>

            <div style={styles.content}>
                {/* Header */}
                <div style={styles.header}>
                    <h1 style={styles.title}><i className="fi fi-rr-marker"></i> Lokasi Toko Kami</h1>
                    <p style={styles.subtitle}>Kunjungi toko kami untuk mengambil pesanan atau membeli langsung!</p>
                </div>

                <div style={styles.mainContent}>
                    {/* Maps */}
                    <div style={styles.mapContainer}>
                        <MapContainer
                            center={[STORE_LOCATION.lat, STORE_LOCATION.lng]}
                            zoom={15}
                            style={{ height: '100%', width: '100%', borderRadius: '12px' }}
                        >
                            {/* TileLayer peta dari OpenStreetMap */}
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            />
                            {/* Marker titik lokasi toko */}
                            <Marker position={[STORE_LOCATION.lat, STORE_LOCATION.lng]}>
                                <Popup>
                                    <div style={{textAlign: 'center', fontFamily: 'sans-serif'}}>
                                        <strong style={{color: '#e91e8c'}}><i className="fi fi-rr-cake-birthday"></i> {STORE_LOCATION.name}</strong><br/>
                                        <span style={{fontSize: '12px', color: '#555'}}>{STORE_LOCATION.address}</span><br/>
                                        <small style={{color: '#888'}}>{STORE_LOCATION.hours}</small>
                                    </div>
                                </Popup>
                            </Marker>
                        </MapContainer>
                    </div>

                    {/* Info Toko */}
                    <div style={styles.infoPanel}>
                        {/* Detail toko */}
                        <div style={styles.infoCard}>
                            <h3 style={styles.infoTitle}><i className="fi fi-rr-cake-birthday"></i> {STORE_LOCATION.name}</h3>

                            <div style={styles.infoItem}>
                                <span style={styles.infoIcon}><i className="fi fi-rr-marker"></i></span>
                                <div>
                                    <p style={styles.infoValue}>{STORE_LOCATION.address}</p>
                                </div>
                            </div>

                            <div style={styles.infoItem}>
                                <span style={styles.infoIcon}><i className="fi fi-rr-phone-call"></i></span>
                                <div>
                                    <p style={styles.infoValue}>{STORE_LOCATION.phone}</p>
                                </div>
                            </div>

                            <div style={styles.infoItem}>
                                <span style={styles.infoIcon}><i className="fi fi-rr-clock"></i></span>
                                <div>
                                    <p style={styles.infoValue}>{STORE_LOCATION.hours}</p>
                                </div>
                            </div>
                        </div>

                        {/* Tombol navigasi */}
                        <div style={styles.actionCard}>
                            <h3 style={styles.actionTitle}><i className="fi fi-rr-car"></i> Navigasi ke Toko</h3>

                            {/* Buka Google Maps */}
                            <button style={styles.gmapsBtn} onClick={openGoogleMaps}>
                                <i className="fi fi-rr-map"></i> Buka di Google Maps
                            </button>
                        </div>

                        {/* Info pengambilan */}
                        <div style={styles.pickupCard}>
                            <h3 style={styles.pickupTitle}><i className="fi fi-rr-box"></i> Info Pengambilan</h3>
                            <p style={styles.pickupText}>
                                Tunjukkan <strong>nomor order</strong> kamu saat mengambil pesanan di toko.
                            </p>
                            <button
                                style={styles.ordersBtn}
                                onClick={() => navigate('/orders')}
                            >
                                <i className="fi fi-rr-box"></i> Lihat Pesanan Saya
                            </button>
                        </div>
                    </div>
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

    logo: {
        fontSize: '22px',
        color: '#e91e8c',
        margin: 0,
        cursor: 'pointer',
    },

    navLinks: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
    },

    navLink: {
        fontSize: '14px',
        color: '#666',
        cursor: 'pointer',
    },

    navLinkActive: {
        fontSize: '14px',
        color: '#e91e8c',
        fontWeight: 'bold',
        cursor: 'pointer',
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
    },

    header: {
        textAlign: 'center',
        marginBottom: '32px',
    },

    title: {
        fontSize: '28px',
        fontWeight: 'bold',
        color: '#1a1a2e',
        marginBottom: '8px',
    },

    subtitle: {
        color: '#666',
        fontSize: '16px',
    },

    mainContent: {
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: '24px',
        maxWidth: '1200px',
        margin: '0 auto',
    },

    mapContainer: {
        height: '500px',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    },

    infoPanel: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
    },

    infoCard: {
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    },

    infoTitle: {
        fontSize: '18px',
        fontWeight: 'bold',
        color: '#1a1a2e',
        marginBottom: '16px',
    },

    infoItem: {
        display: 'flex',
        gap: '12px',
        marginBottom: '16px',
        alignItems: 'center',
    },

    infoIcon: {
        fontSize: '20px',
        flexShrink: 0,
    },

    infoValue: {
        fontSize: '14px',
        color: '#333',
        fontWeight: '500',
        lineHeight: '1.4',
    },

    actionCard: {
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    },

    actionTitle: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#1a1a2e',
        marginBottom: '12px',
    },

    gmapsBtn: {
        width: '100%',
        padding: '12px',
        background: '#4285f4',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: '600',
    },

    pickupCard: {
        background: '#fff9f0',
        border: '1px solid #ffd591',
        borderRadius: '12px',
        padding: '24px',
    },

    pickupTitle: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#1a1a2e',
        marginBottom: '8px',
    },

    pickupText: {
        fontSize: '14px',
        color: '#666',
        lineHeight: '1.6',
        marginBottom: '12px',
    },

    ordersBtn: {
        width: '100%',
        padding: '12px',
        background: '#e91e8c',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: '600',
    },
};