// components/Header.js

import React from 'react';

const Header = ({ currentView, setView, isConnected, connectors }) => {
    // Navigasyon sekmeleri ve görünüm değiştirme fonksiyonu
    const views = [
        { key: 'myprofile', label: 'My Profile' },
        { key: 'profiles', label: 'Profiles' },
        { key: 'prowallet', label: 'Pro Wallet' },
        { key: 'refwallet', label: 'RefWallet' } // 💥 YENİ SEKMEYİ EKLEDİK 💥
    ];

    return (
        <header className="header-container">
            <div className="header-top">
                {/* 💥 EQOSChain Yazısı Yerine LOGO GÖRSEL ALANI 💥 */}
                <img 
                    src="/eqoschain_logo.png" // public klasörüne koyacağın logo
                    alt="EQOSChain Logo" 
                    className="site-logo"
                    onClick={() => setView('myprofile')} // Logoya tıklayınca ana profile dönsün
                />
                
                {/* 💥 CÜZDAN BAĞLANTI ALANI (Wagmi Connector Listesi) 💥 */}
                <div className="wallet-connector-area">
                    {/* UI'da Bağlan butonu veya cüzdan listesi buraya gelecek (Rainbowkit veya Web3Modal) */}
                    {isConnected ? (
                        <button className="btn-primary">Bağlı: {address.slice(0, 6)}...</button>
                    ) : (
                        // Buraya Web3Modal'ı tetikleyen bir buton gelecek
                        <button className="btn-primary" onClick={() => {/* Bağlantı modalını aç */}}>
                            Cüzdan Bağla (Tüm Cüzdanlar)
                        </button>
                    )}
                </div>
            </div>
            
            {/* Sekme Navigasyonu */}
            <nav className="navbar-tabs">
                {views.map(view => (
                    <button
                        key={view.key}
                        className={`tab-button ${currentView === view.key ? 'active' : ''}`}
                        onClick={() => setView(view.key)}
                    >
                        {view.label}
                    </button>
                ))}
            </nav>
        </header>
    );
};

export default Header;