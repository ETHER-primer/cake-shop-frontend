import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Komponen untuk proteksi route berdasarkan role
export default function ProtectedRoute({ children, adminOnly = false }) {
    const { user, loading } = useAuth();

    // Tunggu sampai data user selesai diambil (misal dari localStorage atau API)
    if (loading) return <div style={styles.loading}>Loading...</div>;

    // Jika belum login → redirect ke halaman login
    if (!user) return <Navigate to="/login" />;

    // Jika route khusus admin tapi user bukan admin → redirect ke home
    if (adminOnly && user.role !== 'admin') return <Navigate to="/home" />;

    // Jika user adalah admin tapi mencoba akses halaman user → redirect ke dashboard
    if (!adminOnly && user.role === 'admin') return <Navigate to="/admin/dashboard" />;

    return children;
}

const styles = {
    loading: { display:'flex', justifyContent:'center', alignItems:'center', height:'100vh', fontSize:'18px' }
};