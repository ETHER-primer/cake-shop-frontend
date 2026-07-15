import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { lazy, Suspense } from "react"; 

// Komponen Pendukung
import ProtectedRoute from './components/ProtectedRoute';
import PageLoader from "./components/PageLoader";
import AdminLogin from "./pages/admin/AdminLogin";

// Halaman Admin (Lazy Load) - HANYA 4 FILE SESUAI FOLDER ANDA
const AdminChat = lazy(() => import('./pages/admin/Chat'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminOrders = lazy(() => import('./pages/admin/Orders'));
const AdminProducts = lazy(() => import('./pages/admin/Products'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));

// Halaman Auth (Lazy Load)
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));

// Halaman User (Lazy Load)
const Cart = lazy(() => import('./pages/user/Cart'));
const Chat = lazy(() => import('./pages/user/Chat'));
const Checkout = lazy(() => import('./pages/user/Checkout'));
const Home = lazy(() => import('./pages/user/Home'));
const Location = lazy(() => import('./pages/user/Location'));
const Orders = lazy(() => import('./pages/user/Orders'));
const ProductDetail = lazy(() => import('./pages/user/ProductDetail'));
const Profile = lazy(() => import('./pages/user/Profile'));

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Suspense fallback={<PageLoader />}>
                    <Routes>
                        {/* Public */}
                        <Route path="/" element={<Navigate to="/login" />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/admin/login" element={<AdminLogin />} />
                        
                        {/* 🔑 2. ROUTE GOOGLE CALLBACK (Sambut kembalian dari backend) */}
                        <Route path="/auth/google/callback" element={<GoogleCallback />} />

                        {/* User routes */}
                        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
                        <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
                        <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
                        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                        <Route path="/location" element={<ProtectedRoute><Location /></ProtectedRoute>} />
                        <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                        <Route path="/products/:id" element={<ProtectedRoute><ProductDetail /></ProtectedRoute>} />

                        {/* Admin routes - Kembali Menggunakan Jalur Flat Tunggal */}
                        <Route path="/admin/dashboard" element={<ProtectedRoute adminOnly={true}><Dashboard /></ProtectedRoute>} />
                        <Route path="/admin/products" element={<ProtectedRoute adminOnly={true}><AdminProducts /></ProtectedRoute>} />
                        <Route path="/admin/orders" element={<ProtectedRoute adminOnly={true}><AdminOrders /></ProtectedRoute>} />
                        <Route path="/admin/chat" element={<ProtectedRoute adminOnly={true}><AdminChat /></ProtectedRoute>} />
                        <Route path="/admin/users" element={<ProtectedRoute adminOnly={true}><AdminUsers /></ProtectedRoute>} />
                    </Routes>
                </Suspense>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;