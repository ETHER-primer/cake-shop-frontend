import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

// ====== IMPORT PACKAGES SKELETON ======
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export default function Chat() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [chats, setChats] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    // useRef untuk scroll otomatis ke pesan terbaru
    const bottomRef = useRef(null);

    // Ambil riwayat chat saat halaman dibuka
    useEffect(() => {
        fetchChats();
        // Polling setiap 3 detik untuk cek pesan baru
        // Ini cara sederhana tanpa WebSocket
        const interval = setInterval(fetchChats, 3000);
        return () => clearInterval(interval); // cleanup saat halaman ditutup
    }, []);

    // Scroll ke bawah setiap kali ada pesan baru
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chats]);

const fetchChats = async () => {
        // Pastikan data user dari useAuth() sudah siap dan punya ID
        if (!user?.id) return; 

        try {
            // PERBAIKAN: Sekarang kita selipkan '?user_id=' milik user yang sedang login
            const res = await api.get(`/chats?user_id=${user.id}`);

            // Mengamankan data agar tidak crash jika format response backend sedikit berbeda
            if (Array.isArray(res.data)) {
                setChats(res.data);
            } else if (res.data?.data && Array.isArray(res.data.data)) {
                setChats(res.data.data);
            }
        } catch (err) {
            console.error("Gagal memuat chat user:", err);
        } finally {
            setLoading(false);
        }
    };

    // Kirim pesan baru
    const sendMessage = async () => {
        if (!message.trim()) return; // jangan kirim pesan kosong
        try {
            await api.post('/chats', { message, user_id: user.id });
            setMessage(''); // reset input setelah kirim
            fetchChats();   // refresh chat
        } catch (err) {
            console.error(err);
        }
    };

    // Kirim pesan dengan tekan Enter
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    // Format waktu pesan
    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString('id-ID', {
            hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div style={styles.container}>
            {/* Navbar - Tetap kokoh muncul pertama kali */}
            <div style={styles.navbar}>
                <button style={styles.backBtn} onClick={() => navigate('/home')}>← Kembali</button>
                <div style={styles.navCenter}>
                    <h2 style={styles.logo}><i className="fi fi-rr-comment"></i> Chat dengan Admin</h2>
                    <span style={styles.onlineStatus}><i className="fi fi-sr-circle" style={{fontSize: '10px', color: '#4caf50'}}></i> Online</span>
                </div>
                <div></div>
            </div>

            {/* Area chat */}
            <div style={styles.chatArea}>
                {loading ? (
                    // 1. TAMPILAN SKELETON BUBBLE CHAT (Simulasi balasan obrolan kiri dan kanan)
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '100%' }}>
                        {/* Contoh Bubble Chat dari Kiri (Admin) */}
                        <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-end', gap: '10px' }}>
                            <Skeleton circle width={35} height={35} baseColor="#989898" highlightColor="#303030" />
                            <Skeleton width={220} height={45} radius="16px 16px 16px 4px" baseColor="#989898" highlightColor="#303030" />
                        </div>
                        {/* Contoh Bubble Chat dari Kanan (User/Kamu) */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', gap: '10px' }}>
                            <Skeleton width={160} height={40} radius="16px 16px 4px 16px" baseColor="#989898" highlightColor="#303030" />
                            <Skeleton circle width={35} height={35} baseColor="#989898" highlightColor="#303030" />
                        </div>
                        {/* Contoh Bubble Chat Panjang dari Kiri (Admin) */}
                        <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-end', gap: '10px' }}>
                            <Skeleton circle width={35} height={35} baseColor="#989898" highlightColor="#303030" />
                            <Skeleton width={310} height={60} radius="16px 16px 16px 4px" baseColor="#989898" highlightColor="#303030" />
                        </div>
                    </div>
                ) : chats.length === 0 ? (
                    <div style={styles.empty}>
                        <p style={{fontSize:'48px'}}><i className="fi fi-rr-comment"></i></p>
                        <p>Belum ada pesan. Mulai percakapan!</p>
                    </div>
                ) : (
                    // 2. DATA CHAT ASLI
                    chats.map(chat => (
                        <div
                            key={chat.id}
                            style={{
                                ...styles.messageRow,
                                justifyContent: chat.sender_role === 'user' ? 'flex-end' : 'flex-start'
                            }}
                        >
                            {/* Avatar admin di kiri */}
                            {chat.sender_role === 'admin' && (
                                <div style={styles.adminAvatar}>A</div>
                            )}

                            <div style={{
                                ...styles.messageBubble,
                                background: chat.sender_role === 'user' ? '#e91e8c' : 'white',
                                color: chat.sender_role === 'user' ? 'white' : '#1a1a2e',
                                borderRadius: chat.sender_role === 'user'
                                    ? '16px 16px 4px 16px'
                                    : '16px 16px 16px 4px',
                            }}>
                                <p style={styles.messageText}>{chat.message}</p>
                                <div style={styles.messageMeta}>
                                    <span style={{
                                        ...styles.messageTime,
                                        color: chat.sender_role === 'user' ? 'rgba(255,255,255,0.7)' : '#999'
                                    }}>
                                        {formatTime(chat.created_at)}
                                    </span>
                                    {chat.sender_role === 'user' && (
                                        <span style={styles.readStatus}>
                                            {chat.is_read ? '✓✓' : '✓'}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Avatar user di kanan */}
                            {chat.sender_role === 'user' && (
                                <div style={styles.userAvatar}>
                                    {user?.name?.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                    ))
                )}
                {/* Ref untuk scroll otomatis ke bawah */}
                <div ref={bottomRef} />
            </div>

            {/* Input pesan */}
            <div style={styles.inputArea}>
                <textarea
                    style={styles.input}
                    placeholder="Tulis pesan... (Enter untuk kirim)"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    rows={1}
                />
                <button
                    style={{...styles.sendBtn, opacity: message.trim() ? 1 : 0.5}}
                    onClick={sendMessage}
                    disabled={!message.trim()}
                >
                    <i className="fi fi-rr-paper-plane"></i>
                </button>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: '#f9f9f9',
        minWidth: '160vh',
        position: 'fixed',
        left: 0,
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

    navCenter: {
        textAlign: 'center',
    },

    logo: {
        fontSize: '18px',
        color: '#1a1a2e',
        margin: 0,
    },

    onlineStatus: {
        fontSize: '12px',
        color: '#4caf50',
    },

    chatArea: {
        flex: 1,
        overflowY: 'auto',
        padding: '24px 32px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
    },

    messageRow: {
        display: 'flex',
        alignItems: 'flex-end',
        gap: '8px',
    },

    adminAvatar: {
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        background: '#3f51b5',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px',
        fontWeight: 'bold',
        flexShrink: 0,
    },

    userAvatar: {
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        background: '#e91e8c',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px',
        fontWeight: 'bold',
        flexShrink: 0,
    },

    messageBubble: {
        maxWidth: '60%',
        padding: '12px 16px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
    },

    messageText: {
        fontSize: '14px',
        lineHeight: '1.5',
        margin: 0,
        marginBottom: '4px',
    },

    messageMeta: {
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '4px',
    },

    messageTime: {
        fontSize: '11px',
    },

    readStatus: {
        fontSize: '11px',
        color: 'rgba(255,255,255,0.7)',
    },

    inputArea: {
        background: 'white',
        padding: '16px 32px',
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
        boxShadow: '0 -2px 8px rgba(0,0,0,0.06)',
    },

    input: {
        flex: 1,
        padding: '12px 16px',
        borderRadius: '24px',
        border: '1px solid #ddd',
        fontSize: '14px',
        resize: 'none',
        outline: 'none',
        fontFamily: 'inherit',
    },

    sendBtn: {
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        background: '#e91e8c',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        fontSize: '18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },

    empty: {
        textAlign: 'center',
        color: '#999',
        margin: 'auto',
    },

    loading: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
    },
};
