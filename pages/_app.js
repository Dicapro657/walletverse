// Projenin ana dizininde /pages/_app.js veya App.js

import { createConfig, http, WagmiProvider } from 'wagmi';
import { bsc, bscTestnet } from 'wagmi/chains'; // Binance Smart Chain'i (BSC) kullanıyoruz
import { metaMask, walletConnect, safe } from '@wagmi/connectors';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; 

// 🚨 KRİTİK NOT: WalletConnect Cloud'dan aldığın ID'yi buraya eklemelisin.
// Bu ID, mobil cüzdanların (Phantom, Trust, vb.) QR kodla bağlanmasını sağlar.
const WALLETCONNECT_PROJECT_ID = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_WALLETCONNECT_PROJECT_ID_HERE'; 

// TanStack Query Client (Wagmi'nin verileri önbelleğe alması için gerekli)
const queryClient = new QueryClient();

// Wagmi Konfigürasyonu: Cüzdanları ve Ağları Tanımlıyoruz
const config = createConfig({
  chains: [bsc, bscTestnet], 
  connectors: [
    metaMask(), // Metamask, Binance/Bitget (EIP-6963) gibi tarayıcı eklentileri
    walletConnect({ projectId: WALLETCONNECT_PROJECT_ID, showQrModal: true }), // WalletConnect (Mobil ve Diğer)
    safe(), // Gnosis Safe desteği (opsiyonel)
  ],
  transports: {
    [bsc.id]: http(),
    [bscTestnet.id]: http(),
  },
});

export default function MyApp({ Component, pageProps }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <Component {...pageProps} />
      </QueryClientProvider>
    </WagmiProvider>
  );
}

// 📌 Yapılacaklar: 
// 1. Next.js kullanıyorsan bu kodu pages/_app.js içine koy.
// 2. process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID'yi Vercel/ortam değişkenlerine ekle.
