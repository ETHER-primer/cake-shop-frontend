import React from 'react';

export default function PageLoader() {
    return (
        <div style={styles.container}>
            <div style={styles.loaderBox}>
                {/* Spinner animasi lingkaran */}
                <div style={styles.spinner}></div>
                <h3 style={styles.text}><i className="fi fi-rr-cake-birthday"></i> Memuat Cake Shop...</h3>
                <p style={styles.subtext}>Mohon tunggu sebentar ya</p>
            </div>

            {/* Kode CSS Animasi Inject Langsung */}
            <style>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                @keyframes pulse {
                    0%, 100% { opacity: 0.6; }
                    50% { opacity: 1; }
                }
            `}</style>
        </div>
    );
}

const styles = {
    container: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: '#ffffff',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999, // Memastikan menutupi seluruh halaman
    },

    loaderBox: {
        textAlign: 'center',
    },

    spinner: {
        width: '50px',
        height: '50px',
        border: '5px solid #f3f3f3',
        borderTop: '5px solid #e91e8c', // Warna pink khas Cake Shop
        borderRadius: '50%',
        margin: '0 auto 20px auto',
        animation: 'spin 1s linear infinite',
    },

    text: {
        fontSize: '18px',
        fontWeight: 'bold',
        color: '#1a1a2e',
        margin: '0 0 8px 0',
        fontFamily: 'sans-serif',
    },

    subtext: {
        fontSize: '14px',
        color: '#888',
        margin: 0,
        fontFamily: 'sans-serif',
        animation: 'pulse 1.5s infinite ease-in-out',
    },
};