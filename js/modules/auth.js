// =================================================================
// AUTH (Authentication) Module - VERSI FINAL & FUNGSIONAL
// Menangani login, logout, dan manajemen sesi pengguna.
// =================================================================
import { api } from './api.js';
import { ui } from './ui.js'; // Diperlukan untuk menampilkan notifikasi

export function setupLoginPage() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (event) => {
            // Mencegah form dari reload halaman
            event.preventDefault(); 
            
            const email = event.target.email.value;
            const password = event.target.password.value;
            const loginButton = document.querySelector('.btn-login');

            if (!loginButton) return;

            // Menampilkan status loading pada tombol
            loginButton.textContent = 'Memproses...';
            loginButton.disabled = true;

            try {
                // Memanggil fungsi login dari api.js untuk verifikasi
                const user = await api.login(email, password);

                // Jika berhasil, simpan data pengguna ke sessionStorage
                sessionStorage.setItem('currentUser', JSON.stringify(user));

                // Arahkan ke halaman utama aplikasi (dashboard)
                window.location.href = 'index.html';

            } catch (error) {
                // Jika gagal, tampilkan notifikasi error yang halus
                ui.showNotification(error, 'danger');
                
                // Kembalikan tombol ke keadaan semula
                loginButton.textContent = 'Masuk';
                loginButton.disabled = false;
            }
        });
    }
}

export function checkSession() {
    const currentUser = sessionStorage.getItem('currentUser');
    if (!currentUser) {
        // Jika tidak ada data pengguna, arahkan kembali ke halaman login
        // Pengecekan ini untuk menghindari redirect berulang kali
        if (!window.location.pathname.endsWith('login.html') && !window.location.pathname.endsWith('welcome.html')) {
            alert('Anda harus login untuk mengakses halaman ini.');
            window.location.href = 'login.html';
        }
        return false;
    }
    return true; // Sesi valid
}

export function getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

export function logout() {
    if (confirm('Apakah Anda yakin ingin keluar?')) {
        // Hapus data pengguna dari session
        sessionStorage.removeItem('currentUser');
        // Arahkan kembali ke halaman login
        window.location.href = 'login.html';
    }
}