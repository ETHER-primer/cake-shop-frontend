import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; // 🆕 Tambahan untuk navigasi sidebar
import api from '../../services/api';

export default function AdminChat() {
    const navigate = useNavigate();   // 🆕 Navigasi menu
    const location = useLocation();   // 🆕 Deteksi menu aktif
    
    const [isSidebarOpen, setIsSidebarOpen] = useState(false); // 🆕 State efek hover sidebar
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [chats, setChats] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const bottomRef = useRef(null);

    // 🆕 Daftar menu sidebar (Disamakan dengan Dashboard)
    const menuItems = [
        { path: '/admin/dashboard', name: 'Dashboard', icon: <i className="fi fi-rr-chart-histogram"></i> },
        { path: '/admin/users', name: 'Total Users', icon: <i className="fi fi-rr-users"></i> },
        { path: '/admin/products', name: 'Produk', icon: <i className="fi fi-rr-cake-birthday"></i> },
        { path: '/admin/orders', name: 'Pesanan', icon: <i className="fi fi-rr-box"></i> },
        { path: '/admin/chat', name: 'Chat Admin', icon: <i className="fi fi-rr-comment"></i> },
    ];

    useEffect(() => {
        fetchUsers();
        const interval = setInterval(fetchUsers, 5000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (selectedUser?.id) {
            fetchChats(selectedUser.id);
            const interval = setInterval(() => fetchChats(selectedUser.id), 3000);
            return () => clearInterval(interval);
        }
    }, [selectedUser]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chats]);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/chat-users');
            if (Array.isArray(res.data)) {
                setUsers(res.data);
            } else if (res.data?.data && Array.isArray(res.data.data)) {
                setUsers(res.data.data);
            }
        } catch (err) {
            console.error("Gagal memuat daftar user chat:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchChats = async (userId) => {
        if (!userId) return;
        try {
            const res = await api.get(`/chats?user_id=${userId}`);
            if (Array.isArray(res.data)) {
                setChats(res.data);
            } else if (res.data?.data && Array.isArray(res.data.data)) {
                setChats(res.data.data);
            }
        } catch (err) {
            console.error("Gagal memuat detail pesan:", err);
        }
    };

    const sendMessage = async () => {
        if (!message.trim() || !selectedUser?.id) return;
        
        const currentMessage = message;
        setMessage(''); 

        try {
            await api.post('/chats', {
                message: currentMessage,
                user_id: selectedUser.id 
            });
            fetchChats(selectedUser.id);
            fetchUsers(); 
        } catch (err) {
            console.error("Gagal mengirim balasan admin:", err);
            setMessage(currentMessage); 
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const formatTime = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleTimeString('id-ID', {
            hour: '2-digit', minute: '2-digit'
        });
    };

    const sidebarWidth = isSidebarOpen ? '260px' : '70px';

    return (
        <div style={styles.container}>
            {/* 🆕 SIDEBAR UTAMA ADMIN */}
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
                        justifyContent: isSidebarOpen ? 'flex-start' : 'flex-start',
                        padding: isSidebarOpen ? '15px 20px' : '15px 20px'
                    }}
                    onClick={handleLogout}
                    title={!isSidebarOpen ? 'Logout' : ''}
                >
                    <span style={styles.logoutIcon}><i className="fi fi-rr-sign-out-alt"></i></span>
                    {isSidebarOpen && <span style={styles.logoutText}>Logout</span>}
                </div>
            </div>

            {/* AREA UTAMA KANAN (TERMASUK HEADER & KONTEN CHAT) */}
            <div style={styles.mainContent}>
                {/* 🆕 HEADER ADMIN */}
                <header style={styles.header}>
                    <h1 style={styles.headerTitle}>Manajemen Chat Pelanggan</h1>
                    <div style={styles.adminProfile}>
                        <span style={styles.profileAvatar}>A</span>
                        <span style={styles.profileName}>Admin</span>
                    </div>
                </header>

                {/* AREA KONTEN UTAMA APLIKASI CHAT */}
                <div style={styles.contentContainer}>
                    {/* Panel daftar user (Sisi Kiri) */}
                    <div style={styles.userPanel}>
                        <h3 style={styles.panelTitle}><i className="fi fi-rr-comment"></i> Pesan Masuk</h3>
                        {loading ? (
                            <p style={styles.loadingText}>Loading...</p>
                        ) : users.length === 0 ? (
                            <p style={styles.emptyText}>Belum ada pesan masuk</p>
                        ) : (
                            users.map(u => (
                                <div
                                    key={u.id}
                                    style={{
                                        ...styles.userItem,
                                        background: selectedUser?.id === u.id ? '#f0f4ff' : 'white',
                                        borderLeft: selectedUser?.id === u.id ? '4px solid #e91e8c' : '4px solid transparent'
                                    }}
                                    onClick={() => setSelectedUser(u)}
                                >
                                    <div style={styles.userAvatar}>
                                        {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                    <div style={styles.userInfo}>
                                        <p style={styles.userName}>{u.name || 'Pelanggan Cake Shop'}</p>
                                        <p style={styles.userEmail}>{u.email || '-'}</p>
                                    </div>
                                    {u.unread_count > 0 && (
                                        <span style={styles.unreadBadge}>{u.unread_count}</span>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Panel utama percakapan chat (Sisi Kanan) */}
                    <div style={styles.chatPanel}>
                        {!selectedUser ? (
                            <div style={styles.selectUser}>
                                <p style={{fontSize:'48px', margin: '0 0 12px 0'}}><i className="fi fi-rr-comment"></i></p>
                                <p style={{margin: 0, color: '#64748b'}}>Pilih pelanggan di panel kiri untuk mulai membalas chat</p>
                            </div>
                        ) : (
                            <>
                                {/* Header chat */}
                                <div style={styles.chatHeader}>
                                    <div style={styles.userAvatar}>{selectedUser.name?.charAt(0).toUpperCase()}</div>
                                    <div style={{ textAlign: 'left' }}>
                                        <p style={styles.chatUserName}>{selectedUser.name}</p>
                                        <p style={styles.chatUserEmail}>{selectedUser.email}</p>
                                    </div>
                                </div>

                                {/* Area isi bubble pesan */}
                                <div style={styles.chatArea}>
                                    {chats.map((chat, idx) => (
                                        <div
                                            key={chat.id || idx}
                                            style={{
                                                ...styles.messageRow,
                                                justifyContent: chat.sender_role === 'admin' ? 'flex-end' : 'flex-start'
                                            }}
                                        >
                                            <div style={{
                                                ...styles.messageBubble,
                                                background: chat.sender_role === 'admin' ? '#e91e8c' : 'white',
                                                color: chat.sender_role === 'admin' ? 'white' : '#1a1a2e',
                                                borderRadius: chat.sender_role === 'admin'
                                                    ? '16px 16px 4px 16px'
                                                    : '16px 16px 16px 4px',
                                                border: chat.sender_role === 'admin' ? 'none' : '1px solid #e2e8f0'
                                            }}>
                                                <p style={styles.messageText}>{chat.message}</p>
                                                <span style={{
                                                    ...styles.messageTime,
                                                    color: chat.sender_role === 'admin' ? 'rgba(255,255,255,0.7)' : '#94a3b8'
                                                }}>
                                                    {formatTime(chat.created_at)}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={bottomRef} />
                                </div>

                                {/* Input penulisan pesan */}
                                <div style={styles.inputArea}>
                                    <textarea
                                        style={styles.input}
                                        placeholder="Tulis balasan... (Enter untuk kirim)"
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        rows={1}
                                    />
                                    <button
                                        style={{
                                            ...styles.sendBtn, 
                                            opacity: message.trim() ? 1 : 0.5,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                        onClick={sendMessage}
                                        disabled={!message.trim()}
                                    ><i className="fi fi-rr-paper-plane"></i></button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

const styles = {
    // LAYOUT WRAPPER UTAMA
    container: { 
        display: 'flex', 
        minHeight: '100vh',  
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
        /* Nilai paddingLeft sebaiknya dikontrol dinamis di JSX: isSidebarOpen ? '260px' : '70px' */
        transition: 'padding-left 0.3s ease',
        boxSizing: 'border-box'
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

    // KONTEN CHAT UTAMA & PANEL PENGGUNA
    contentContainer: {
        display: 'flex',
        height: 'calc(100vh - 70px)', 
        width: '100%',
        background: '#f8fafc'
    },
    userPanel: {
        width: '320px',
        background: 'white',
        borderRight: '1px solid #e2e8f0',
        overflowY: 'auto',
        flexShrink: 0
    },
    panelTitle: {
        padding: '20px 16px',
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#0f172a',
        borderBottom: '1px solid #e2e8f0',
        margin: 0,
        textAlign: 'left'
    },
    loadingText: { 
        padding: '20px', 
        color: '#94a3b8', 
        textAlign: 'center' 
    },
    emptyText: { 
        padding: '20px', 
        color: '#94a3b8', 
        textAlign: 'center', 
        fontSize: '14px' 
    },

    // DAFTAR PENGGUNA (LIST ITEM)
    userItem: { 
        display: 'flex', 
        alignItems: 'center', 
        gap: '12px', 
        padding: '16px', 
        cursor: 'pointer', 
        borderBottom: '1px solid #f1f5f9' 
    },
    userAvatar: { 
        width: '40px', 
        height: '40px', 
        borderRadius: '50%', 
        background: '#e91e8c', 
        color: 'white', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        fontWeight: 'bold', 
        flexShrink: 0 
    },
    userInfo: { 
        flex: 1, 
        minWidth: 0, 
        textAlign: 'left' 
    },
    userName: { 
        fontWeight: 'bold', 
        fontSize: '14px', 
        color: '#0f172a', 
        margin: '0 0 2px 0' 
    },
    userEmail: { 
        fontSize: '12px', 
        color: '#64748b', 
        margin: 0, 
        overflow: 'hidden', 
        textOverflow: 'ellipsis', 
        whiteSpace: 'nowrap' 
    },
    unreadBadge: { 
        background: '#e91e8c', 
        color: 'white', 
        borderRadius: '50%', 
        width: '20px', 
        height: '20px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        fontSize: '11px', 
        fontWeight: 'bold', 
        flexShrink: 0 
    },

    // PANEL CAKAPAN / CHAT INTERFACE
    chatPanel: { 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        background: '#f8fafc' 
    },
    selectUser: { 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        color: '#94a3b8' 
    },
    chatHeader: { 
        background: 'white', 
        padding: '16px 24px', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '12px', 
        borderBottom: '1px solid #e2e8f0' 
    },
    chatUserName: { 
        fontWeight: 'bold', 
        fontSize: '15px', 
        color: '#0f172a', 
        margin: 0 
    },
    chatUserEmail: { 
        fontSize: '12px', 
        color: '#64748b', 
        margin: 0 
    },
    chatArea: { 
        flex: 1, 
        overflowY: 'auto', 
        padding: '24px', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '12px' 
    },

    // BUBBLE PESAN
    messageRow: { 
        display: 'flex' 
    },
    messageBubble: { 
        maxWidth: '60%', 
        padding: '12px 16px', 
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)' 
    },
    messageText: { 
        fontSize: '14px', 
        lineHeight: '1.5', 
        margin: 0, 
        marginBottom: '4px', 
        textAlign: 'left' 
    },
    messageTime: { 
        fontSize: '11px', 
        display: 'block', 
        textAlign: 'right' 
    },

    // MEKANISME INPUT CHAT
    inputArea: { 
        background: 'white', 
        padding: '16px 24px', 
        display: 'flex', 
        gap: '12px', 
        alignItems: 'center', 
        borderTop: '1px solid #e2e8f0' 
    },
    input: { 
        flex: 1, 
        padding: '12px 16px', 
        borderRadius: '24px', 
        border: '1px solid #e2e8f0', 
        fontSize: '14px', 
        resize: 'none', 
        outline: 'none', 
        fontFamily: 'inherit' 
    },
    sendBtn: { 
        width: '48px', 
        height: '48px', 
        borderRadius: '50%', 
        background: '#e91e8c', 
        color: 'white', 
        border: 'none', 
        cursor: 'pointer', 
        fontSize: '18px' 
    }
};