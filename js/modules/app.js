// =================================================================
// APP Main Controller - VERSI PERBAIKAN
// Otak dari aplikasi yang menghubungkan semua modul.
// =================================================================
import { api } from './api.js';
import { ui } from './ui.js';
import { checkSession, getCurrentUser, logout } from './auth.js';

const app = {
    // Fungsi init utama, akan dijalankan oleh index.html
    init: () => {
        // Cek jika kita berada di halaman login atau aplikasi utama
        if (document.getElementById('loginForm') || document.getElementById('registerForm')) {
            // Ini halaman login atau register, jangan lakukan apa-apa
        } else {
            app.initializeApp();
        }
    },

    // Inisialisasi aplikasi utama setelah login
    initializeApp: async () => {
        if (!checkSession()) return; // Cek sesi, jika tidak valid, akan redirect ke login

        document.getElementById('appContainer').style.display = 'flex';
        
        await app.loadStaticComponents();
        app.populateUserInfo();
        app.setupEventListeners();
        
        const initialPage = window.location.hash.substring(1) || 'dashboard';
        await app.navigateToPage(initialPage);
    },

    // Memuat komponen HTML statis (sidebar, header, modals)
    loadStaticComponents: async () => {
        try {
            const [sidebarHTML, headerHTML, modalsHTML] = await Promise.all([
                fetch('components/sidebar.html').then(res => res.text()),
                fetch('components/header.html').then(res => res.text()),
                fetch('components/modals.html').then(res => res.text()),
            ]);
            document.getElementById('sidebar').innerHTML = sidebarHTML;
            document.getElementById('header').innerHTML = headerHTML;
            document.getElementById('modalsContainer').innerHTML = modalsHTML;
        } catch (error) {
            console.error("Gagal memuat komponen statis:", error);
            ui.showNotification("Gagal memuat komponen aplikasi.", "danger");
        }
    },
    
    // Mengisi info user di header
    populateUserInfo: () => {
        const user = getCurrentUser();
        if (user) {
            document.getElementById('userName').textContent = user.nama;
            document.getElementById('userRole').textContent = user.role;
            document.getElementById('dropdownUserName').textContent = user.nama;
            document.getElementById('dropdownUserEmail').textContent = user.email;
        }
    },

    // Pusat Kontrol Event Listener
    setupEventListeners: () => {
        // Event listener utama untuk navigasi dan aksi umum
        document.body.addEventListener('click', e => {
            // Toggle sidebar
            if (e.target.closest('#sidebarToggle')) {
                document.getElementById('sidebar').classList.toggle('collapsed');
                document.getElementById('mainContent').classList.toggle('expanded');
            }
            // Toggle dropdown user
            if (e.target.closest('#userMenu')) {
                document.getElementById('userDropdown').classList.toggle('show');
            }
            // Tombol logout
            if (e.target.closest('#logoutButton')) logout();
            // Tombol bantuan
            if (e.target.closest('#helpButton')) ui.showModal('helpModal');

            // Navigasi link di sidebar
            const navLink = e.target.closest('.nav-link');
            if (navLink) {
                e.preventDefault();
                const page = navLink.dataset.page;
                if (page !== (window.location.hash.substring(1))) {
                    window.location.hash = page;
                }

                // --- TAMBAHAN: Otomatis tutup sidebar setelah klik menu ---
                if (window.innerWidth < 992) { // Hanya tutup otomatis di layar kecil
                    document.getElementById('sidebar').classList.add('collapsed');
                    document.getElementById('mainContent').classList.add('expanded');
                }
            }
            
            // **PERBAIKAN: Menangani tombol simpan**
            if (e.target.id === 'saveUserButton') {
                app.handleSaveUser();
            }
            if (e.target.id === 'saveComplaintButton') {
                app.handleSaveComplaint();
            }
        });
        
        // Sembunyikan dropdown user jika klik di luar area
        document.addEventListener('click', e => {
            if (!e.target.closest('#userMenu')) {
                document.getElementById('userDropdown')?.classList.remove('show');
            }
        });

        // Listener untuk perubahan hash URL
        window.addEventListener('hashchange', () => {
            app.navigateToPage(window.location.hash.substring(1) || 'dashboard');
        });
    },

    // Navigasi antar halaman
    navigateToPage: async (page) => {
        const contentEl = document.getElementById('content');
        contentEl.innerHTML = '<p style="text-align:center; padding: 2rem;">Memuat...</p>';

        try {
            const response = await fetch(`pages/${page}.html`);
            if (!response.ok) throw new Error(`Halaman ${page}.html tidak ditemukan.`);
            
            contentEl.innerHTML = await response.text();

            const navLink = document.querySelector(`.nav-link[data-page="${page}"]`);
            if(navLink) {
                document.getElementById('pageTitle').textContent = navLink.textContent.trim();
                document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
                navLink.classList.add('active');
            } else {
                 document.getElementById('pageTitle').textContent = page.charAt(0).toUpperCase() + page.slice(1);
            }
            
            await app.loadPageSpecificScript(page);
        } catch (error) {
            console.error("Gagal navigasi:", error);
            contentEl.innerHTML = `<p style="text-align:center; padding: 2rem; color: var(--danger-color);">Error: ${error.message}.</p>`;
        }
    },

    // Memuat data dan skrip spesifik untuk halaman tertentu
    loadPageSpecificScript: async (page) => {
        try {
            switch (page) {
                case 'dashboard':
                    const [users, complaints] = await Promise.all([api.getUsers(), api.getComplaints()]);
                    document.getElementById('totalUsers').textContent = users.length;
                    document.getElementById('totalComplaints').textContent = complaints.length;
                    document.getElementById('resolvedComplaints').textContent = complaints.filter(c => c.status === 'selesai').length;
                    document.getElementById('pendingComplaints').textContent = complaints.filter(c => c.status === 'baru' || c.status === 'proses').length;
                    
                    document.getElementById('addUserBtn')?.addEventListener('click', () => ui.showModal('addUserModal'));
                    document.getElementById('addComplaintBtn')?.addEventListener('click', () => ui.showModal('addComplaintModal'));

                    // --- TAMBAHAN: Memanggil fungsi untuk merender grafik ---
                    app._renderDashboardChart(complaints);
                    break;
                case 'users':
                    const usersData = await api.getUsers();
                    ui.renderUsersTable(usersData);
                    document.getElementById('addUserModalBtn')?.addEventListener('click', () => ui.showModal('addUserModal'));
                    break;
                case 'complaints':
                    const complaintsData = await api.getComplaints();
                    ui.renderComplaintsTable(complaintsData);
                    break;
                
                // --- KASUS BARU UNTUK HALAMAN NOTIFIKASI ---
                case 'notifications':
                    const notificationsData = await api.getNotifications();
                    ui.renderNotifications(notificationsData);
                    break;

                // --- TAMBAHAN: Menyiapkan placeholder untuk halaman lain ---
                case 'infrastructure':
                case 'housing':
                case 'news':
                case 'announcements':
                    // Placeholder: Di masa depan, Anda bisa memanggil api dan ui untuk halaman ini
                    console.log(`Halaman '${page}' dimuat, fungsionalitas data belum diimplementasikan.`);
                    break;

                default:
                     console.log(`Tidak ada skrip spesifik untuk halaman '${page}'.`);
            }
        } catch (error) {
            console.error(`Gagal memuat skrip untuk halaman ${page}:`, error);
            ui.showNotification(`Gagal memuat data untuk ${page}.`, "danger");
        }
    },
    
    // **BARU: Fungsi untuk menangani penyimpanan pengguna baru**
    handleSaveUser: async () => {
        const form = document.getElementById('addUserForm');
        const formData = new FormData(form);
        const userData = Object.fromEntries(formData.entries());

        // Validasi sederhana
        if (!userData.nama || !userData.email || !userData.password) {
            ui.showNotification('Nama, Email, dan Password wajib diisi!', 'danger');
            return;
        }

        try {
            await api.addUser(userData);
            ui.hideModal('addUserModal');
            ui.showNotification('Pengguna baru berhasil ditambahkan!', 'success');
            form.reset();
            // Muat ulang data di halaman pengguna jika sedang aktif
            if (window.location.hash.substring(1) === 'users') {
                app.loadPageSpecificScript('users');
            }
        } catch (error) {
            ui.showNotification('Gagal menyimpan pengguna.', 'danger');
        }
    },
    
    // **BARU: Fungsi untuk menangani penyimpanan pengaduan baru**
    handleSaveComplaint: async () => {
        const form = document.getElementById('addComplaintForm');
        const formData = new FormData(form);
        const complaintData = Object.fromEntries(formData.entries());

        if (!complaintData.judul || !complaintData.pelapor || !complaintData.lokasi) {
             ui.showNotification('Judul, Pelapor, dan Lokasi wajib diisi!', 'danger');
            return;
        }

        try {
            await api.addComplaint(complaintData);
            ui.hideModal('addComplaintModal');
            ui.showNotification('Pengaduan baru berhasil ditambahkan!', 'success');
            form.reset();
            // Muat ulang data di halaman pengaduan jika sedang aktif
             if (window.location.hash.substring(1) === 'complaints') {
                app.loadPageSpecificScript('complaints');
            }
        } catch (error) {
            ui.showNotification('Gagal menyimpan pengaduan.', 'danger');
        }
    },
    
    // --- TAMBAHAN: Fungsi private untuk merender grafik di dasbor ---
    _renderDashboardChart: (complaints) => {
        const chartCanvas = document.getElementById('complaintsChart');
        if (!chartCanvas) return;

        // Proses data untuk mendapatkan jumlah pengaduan per bulan
        const monthlyData = {};
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

        complaints.forEach(c => {
            const month = new Date(c.tanggal).getMonth(); // 0 = Januari, 1 = Februari, dst.
            monthlyData[month] = (monthlyData[month] || 0) + 1;
        });

        const labels = [];
        const data = [];
        for (let i = 0; i < 12; i++) {
            labels.push(monthNames[i]);
            data.push(monthlyData[i] || 0);
        }
        
        // Hancurkan instance chart yang ada jika ada untuk mencegah duplikasi
        if(chartCanvas.chartInstance) {
            chartCanvas.chartInstance.destroy();
        }

        // Buat chart baru
        chartCanvas.chartInstance = new Chart(chartCanvas, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Jumlah Pengaduan',
                    data: data,
                    backgroundColor: 'rgba(0, 137, 123, 0.7)', // Warna hijau
                    borderColor: 'rgba(0, 137, 123, 1)',
                    borderWidth: 1,
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
};

// Jalankan aplikasi setelah DOM siap
document.addEventListener('DOMContentLoaded', app.init);
