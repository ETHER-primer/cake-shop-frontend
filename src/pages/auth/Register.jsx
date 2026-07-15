import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name:'', email:'', password:'', password_confirmation:'' });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await register(form);
            navigate('/home');
        } catch (err) {
            setError(err.response?.data?.message || 'Register gagal.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            {/* Left Side - Promotional */}
            <div style={styles.leftSide}>
                <div style={styles.logo}>Cake Shop</div>
                <div style={styles.decorativeSquare}><i className="fi fi-rr-cupcake" style={styles.bigIcon}></i></div>
                <div style={styles.welcomeContent}>
                    <h1 style={styles.welcomeTitle}>Bergabunglah bersama kami!</h1>
                    <p style={styles.welcomeDesc}>
                        Daftar sekarang dan nikmati kue-kue spesial yang dibuat dengan cinta untuk setiap momen bahagiamu.
                    </p>
                    <div style={styles.features}>
                        <div style={styles.featurePill}>
                            <span style={styles.featureIcon}><i className="fi fi-rr-truck-side"></i></span> Pengiriman segar ke pintu rumah
                        </div>
                        <div style={styles.featurePill}>
                            <span style={styles.featureIcon}><i className="fi fi-rr-palette"></i></span> Kue custom sesuai keinginan
                        </div>
                        <div style={styles.featurePill}>
                            <span style={styles.featureIcon}><i className="fi fi-rr-heart"></i></span> Simpan kue favoritmu
                        </div>
                    </div>
                </div>
                <div style={styles.copyright}>
                    © 2024 Cake Shop. Semua hak dilindungi.
                </div>
                <div style={styles.decorativeCircle}></div>
            </div>

            {/* Right Side - Register Form */}
            <div style={styles.rightSide}>
                <div style={styles.formContainer}>
                    <h2 style={styles.formTitle}>Buat Akun Baru</h2>
                    <p style={styles.formSubtitle}>Isi data dirimu untuk mulai berbelanja</p>
                    
                    {/* Error alert banner */}
                    {error && <div style={styles.error}>{error}</div>}
                    
                    <form onSubmit={handleSubmit} style={styles.form}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Nama Lengkap</label>
                            <div style={styles.inputWrapper}>
                                <span style={styles.inputIcon}><i className="fi fi-rr-user"></i></span>
                                <input
                                    style={styles.input}
                                    type="text"
                                    placeholder="Masukkan nama lengkap"
                                    value={form.name}
                                    onChange={e => setForm({...form, name: e.target.value})}
                                    required
                                />
                            </div>
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Email</label>
                            <div style={styles.inputWrapper}>
                                <span style={styles.inputIcon}><i className="fi fi-rr-envelope"></i></span>
                                <input
                                    style={styles.input}
                                    type="email"
                                    placeholder="user@gmail.com"
                                    value={form.email}
                                    onChange={e => setForm({...form, email: e.target.value})}
                                    required
                                />
                            </div>
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Password</label>
                            <div style={styles.inputWrapper}>
                                <span style={styles.inputIcon}><i className="fi fi-rr-lock"></i></span>
                                <input
                                    style={styles.input}
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={form.password}
                                    onChange={e => setForm({...form, password: e.target.value})}
                                    required
                                />
                                <button
                                    type="button"
                                    style={styles.eyeButton}
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <i className="fi fi-rr-eye-crossed"></i> : <i className="fi fi-rr-eye"></i>}
                                </button>
                            </div>
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Konfirmasi Password</label>
                            <div style={styles.inputWrapper}>
                                <span style={styles.inputIcon}><i className="fi fi-rr-lock"></i></span>
                                <input
                                    style={styles.input}
                                    type={showConfirm ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={form.password_confirmation}
                                    onChange={e => setForm({...form, password_confirmation: e.target.value})}
                                    required
                                />
                                <button
                                    type="button"
                                    style={styles.eyeButton}
                                    onClick={() => setShowConfirm(!showConfirm)}
                                >
                                    {showConfirm ? <i className="fi fi-rr-eye-crossed"></i> : <i className="fi fi-rr-eye"></i>}
                                </button>
                            </div>
                        </div>

                        <button 
                            style={styles.submitButton} 
                            type="submit" 
                            disabled={loading}
                        >
                            {loading ? 'Loading...' : 'Daftar'}
                        </button>
                    </form>

                    <p style={styles.loginLink}>
                        Sudah punya akun? <Link to="/login" style={styles.link}>Masuk sekarang</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        minHeight: '100vh',
        background: '#fff5f5',
    },
    
    // Left Side Styles
    leftSide: {
        flex: 1,
        background: 'linear-gradient(135deg, #fce4ec 0%, #f8bbd9 50%, #fce4ec 100%)',
        padding: '48px',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
    },
    
    logo: {
        fontSize: '24px',
        fontWeight: '700',
        color: '#4a3b3b',
        marginBottom: '40px',
    },
    
    decorativeSquare: {
        width: '280px',
        height: '280px',
        background: '   rgba(233, 30, 140, 0.2)',
        borderRadius: '32px',
        marginBottom: '40px',
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        display: 'flex',
    },

    bigIcon: {
    fontSize: '100px',      
    color: '#703050',         
    lineHeight: '1',
    },
    
    welcomeContent: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
    },
    
    welcomeTitle: {
        fontSize: '40px',
        fontWeight: '700',
        color: '#4a3b3b',
        marginBottom: '16px',
        lineHeight: '1.2',
    },
    
    welcomeDesc: {
        fontSize: '16px',
        color: '#8b7355',
        marginBottom: '40px',
        lineHeight: '1.6',
    },
    
    features: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
    },
    
    featurePill: {
        background: 'white',
        padding: '16px 24px',
        borderRadius: '24px',
        fontSize: '14px',
        color: '#4a3b3b',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    },
    
    featureIcon: {
        fontSize: '18px',
    },
    
    copyright: {
        fontSize: '12px',
        color: '#8b7355',
        marginTop: '40px',
    },
    
    decorativeCircle: {
        position: 'absolute',
        bottom: '-100px',
        right: '-100px',
        width: '400px',
        height: '400px',
        background: 'rgba(255, 228, 196, 0.6)',
        borderRadius: '50%',
    },
    
    // Right Side Styles
    rightSide: {
        flex: 1,
        background: '#fff9f5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px',
    },
    
    formContainer: {
        width: '100%',
        maxWidth: '400px',
    },
    
    formTitle: {
        fontSize: '32px',
        fontWeight: '700',
        color: '#4a3b3b',
        marginBottom: '8px',
    },
    
    formSubtitle: {
        fontSize: '14px',
        color: '#8b7355',
        marginBottom: '32px',
    },
    
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
    },
    
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    
    label: {
        fontSize: '14px',
        fontWeight: '500',
        color: '#141010',
    },
    
    inputWrapper: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
    },
    
    inputIcon: {
        position: 'absolute',
        left: '16px',
        fontSize: '16px',
        zIndex: 1,
    },
    
    input: {
        width: '100%',
        padding: '14px 16px 14px 48px',
        borderRadius: '12px',
        border: '1px solid #110f0e',
        background: 'black',
        fontSize: '14px',
        outline: 'none',
        transition: 'border-color 0.2s',
        boxSizing: 'border-box',
    },
    
    eyeButton: {
        position: 'absolute',
        right: '16px',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontSize: '16px',
        padding: '4px',
    },
    
    submitButton: {
        width: '100%',
        padding: '14px',
        background: '#e91e8c',
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        fontSize: '16px',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '8px',
        transition: 'background 0.2s',
    },
    
    error: {
        background: '#fee2e2',
        color: '#dc2626',
        padding: '12px',
        borderRadius: '8px',
        fontSize: '14px',
        textAlign: 'center',
        marginBottom: '16px',
    },
    
    divider: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        margin: '24px 0',
    },
    
    dividerLine: {
        flex: 1,
        height: '1px',
        background: '#e5d5c5',
    },
    
    dividerText: {
        fontSize: '13px',
        color: '#8b7355',
    },
    
    loginLink: {
        textAlign: 'center',
        fontSize: '14px',
        color: '#8b7355',
        marginTop: '24px',
    },
    
    link: {
        color: '#e91e8c',
        textDecoration: 'none',
        fontWeight: '600',
    },
};