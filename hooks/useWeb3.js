import { useEffect, useCallback, useState } from 'react';
import { useAccount, useConnect, useDisconnect, useReadContract, useWriteContract } from 'wagmi';
import { ContractFunctionExecutionError, parseEther, isAddress } from 'viem';
import { ConnectButton } from '@rainbow-me/rainbowkit'; // Örn: Bağlantı butonu için Rainbowkit'i de kurabilirsin
// VEYA: import { useWeb3Modal } from '@web3modal/wagmi/react'; // Web3Modal da kullanabilirsin

// --- AKILLI SÖZLEŞME BİLGİLERİ ---
const API_BASE_URL = 'https://api.eqoschain.com';
const CONTRACT_ADDRESS = "0x97772E3693BC67836Bc5B5A2cDb4234a1581B19D"; // Senin sözleşme adresin
const CONTRACT_ABI = [
    "function boostWallet() payable",
    "function donateWallet(address payable targetWallet) payable",
    "function presalePurchase() payable",
    "event BoostInitiated(address indexed booster, uint256 totalValue, uint256 commissionRate)",
    "event DonationCompleted(address indexed donor, address indexed target, uint256 totalValue, uint256 netDonation, uint256 commission)"
];

// BNB fiyatını Mock Data olarak tutuyoruz
export const fetchBnbPrice = async () => 300; 
// --- SON ---


export const useWeb3 = () => {
    // Wagmi Hook'ları
    const { address, isConnected, connector } = useAccount(); 
    const { connect, connectors } = useConnect();
    const { disconnect } = useDisconnect();
    const { writeContractAsync } = useWriteContract();

    // Lokal State'ler
    const [profile, setProfile] = useState(null);
    const [proWallets, setProWallets] = useState([]);
    const [allProfiles, setAllProfiles] = useState([]); 

    // API Verilerini Çekme Fonksiyonları (API_BASE_URL ile çalışmaya devam eder)
    const fetchProfile = useCallback(async (walletAddress) => { /* ... (eski kodun içeriği) ... */ }, [API_BASE_URL]);
    const fetchAllData = useCallback(async (currentAddress) => { /* ... (eski kodun içeriği) ... */ }, [API_BASE_URL]);

    // 1. Cüzdan Bağlantısı (Artık tek tek cüzdan çağırmıyoruz, Wagmi hallediyor)
    const handleConnectWallet = useCallback(async (referrerCode = null) => {
        if (isConnected) return;
        
        // Bu noktada genellikle Web3Modal açılır.
        // Eğer modal kullanmıyorsan, doğrudan connect çağrısı ilk connector'ü dener.
        // Genelde en iyi uygulama, harici bir Web3Modal UI kütüphanesi kullanmaktır.
        
        // Şimdilik, sadece bağlantı durumunu kontrol ediyoruz
        // (Gerçek bağlantı, React/Next.js uygulamasının UI'ında bir <ConnectButton /> ile sağlanır)
        
        // Başarılı bir bağlantıdan sonra, Backend Login işlemi
        if (address) {
            try {
                const authResponse = await fetch(`${API_BASE_URL}/api/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ walletAddress: address, referrerCode: referrerCode })
                });

                if (authResponse.ok) {
                    await fetchProfile(address);
                    await fetchAllData(address); 
                }

            } catch (error) {
                console.error("Wallet connection failed:", error);
            }
        }
    }, [isConnected, address, fetchProfile, fetchAllData]);
    
    // 2. Sözleşme Çağrısı (Boost, Donate, Presale)
    const handleContractCall = useCallback(async (type, amountUSD, targetAddress = null) => {
        if (!isConnected || !address) {
            alert("Lütfen önce cüzdanınızı bağlayın.");
            return false;
        }

        try {
            const bnbPrice = await fetchBnbPrice(); 
            const bnbAmount = amountUSD / bnbPrice;
            const valueToSend = parseEther(bnbAmount.toFixed(8)); 
            
            let functionName;
            let args = [];
            
            if (type === 'Boost') {
                functionName = 'boostWallet';
            } else if (type === 'Presale') {
                functionName = 'presalePurchase';
            } else if (type === 'Donate') {
                if (!targetAddress || !isAddress(targetAddress)) throw new Error("Geçerli hedef adres girin.");
                functionName = 'donateWallet';
                args = [targetAddress];
            } else {
                throw new Error("Geçersiz ödeme türü.");
            }

            const hash = await writeContractAsync({
                address: CONTRACT_ADDRESS,
                abi: CONTRACT_ABI,
                functionName: functionName,
                args: args,
                value: valueToSend, 
            });

            alert(`İşlem gönderildi! Hash: ${hash}. Onay bekleniyor...`);
            await new Promise(resolve => setTimeout(resolve, 5000)); // 5 sn bekleme

            return true;

        } catch (error) {
            console.error("Sözleşme Etkileşim Hatası:", error);
            if (error instanceof ContractFunctionExecutionError) {
                alert(`İşlem Başarısız: ${error.shortMessage || "Detaylar için konsolu kontrol edin"}`);
            } else {
                 alert("Ödeme başarısız veya kullanıcı iptal etti.");
            }
            return false;
        }
    }, [address, isConnected, writeContractAsync]);

    useEffect(() => {
        // Wagmi durumu değiştiğinde Backend'e login ve data fetch işlemini yap
        if (isConnected && address) {
            handleConnectWallet();
            fetchProfile(address);
            fetchAllData(address);
        }
    }, [isConnected, address, handleConnectWallet, fetchProfile, fetchAllData]);


    return { 
        address, 
        isConnected, 
        profile, 
        proWallets,
        allProfiles,
        handleContractCall, // Efsane, tüm cüzdanlarda çalışan ödeme fonksiyonu
        disconnect, // Cüzdan bağlantısını kesmek için
        connectors // Cüzdan listesini UI'da göstermek için (Web3Modal entegrasyonu için gerekli)
    };
};

// Bu hook'un UI'da nasıl kullanılacağına dair bir örnek:
/*
import { useWeb3 } from './hooks/useWeb3';

function ConnectWalletComponent() {
    const { isConnected, handleConnectWallet, disconnect } = useWeb3();

    if (isConnected) {
        return <button onClick={disconnect}>Cüzdan Bağlantısını Kes</button>;
    }

    return (
        // Kullanıcıya cüzdan seçeneğini sunan UI (Web3Modal veya benzeri bir kütüphane kullanılması önerilir)
        <button onClick={handleConnectWallet}>Tüm Cüzdanları Bağla</button>
    );
}
*/
