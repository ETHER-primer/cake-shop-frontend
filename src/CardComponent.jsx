import React, { useState } from 'react';

const CardComponent = ({ imageUrl }) => { 
    // State lokal untuk melacak apakah kartu ini sedang di-hover atau tidak
    const [isHovered, setIsHovered] = useState(false);

    const styles = {
        imageContainer: {
            height: '180px',
            overflow: 'hidden', // Memotong gambar yang membesar agar tidak keluar dari kotak
            background: '#f5f5f5',
            borderRadius: '12px', // Menyesuaikan dengan gaya radius dashboard Anda
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
        },
        image: {
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease', // Animasi transisi halus selama 0.5 detik
            transform: isHovered ? 'scale(1.05)' : 'scale(1)', // Membesar 5% saat di-hover
        }
    };

    return (
        <div style={styles.imageContainer}>
            <img 
                src={imageUrl} 
                alt="Aset Dashboard" 
                style={styles.image}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            />
        </div>
    );
};

export default CardComponent;