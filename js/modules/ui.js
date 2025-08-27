// =================================================================
// UI (User Interface) Module
// Berisi semua fungsi untuk memanulasi DOM dan tampilan.
// =================================================================

export const ui = {
    // Fungsi untuk menampilkan modal
    showModal: (modalId) => {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    },

    // Fungsi untuk menyembunyikan modal
    hideModal: (modalId) => {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
    },

    // Fungsi untuk menampilkan notifikasi
    showNotification: (message, type = 'info') => {
        const notification = document.getElementById('notification');
        const content = document.getElementById('notificationContent');
        if (notification && content) {
            content.textContent = message;
            // Perbaikan: Menambahkan kelas dasar 'notification' kembali
            notification.className = `notification notification-${type}`;
            notification.classList.add('show');

            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        }
    },
    
    // Fungsi untuk merender tabel pengguna
    renderUsersTable: (users) => {
        const tableBody = document.getElementById('usersTableBody');
        if (!tableBody) return;

        tableBody.innerHTML = users.map(user => `
            <tr>
                <td><input type="checkbox" value="${user.id}"></td>
                <td>${user.nama}</td>
                <td>${user.email}</td>
                <td>${user.nik || '-'}</td>
                <td>${user.telepon || '-'}</td>
                <td><span class="badge badge-info">${user.role}</span></td>
                <td><span class="badge badge-${user.status === 'Aktif' ? 'success' : 'danger'}">${user.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn btn-sm btn-warning" title="Reset Password">
                        <i class="fas fa-key"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    },

    // Fungsi untuk merender tabel pengaduan
    renderComplaintsTable: (complaints) => {
        const tableBody = document.getElementById('complaintsTableBody');
        if (!tableBody) return;

        tableBody.innerHTML = complaints.map(complaint => `
            <tr>
                <td>${complaint.id}</td>
                <td>${complaint.judul}</td>
                <td>${complaint.pelapor}</td>
                <td><span class="badge badge-info">${ui.getCategoryText(complaint.kategori)}</span></td>
                <td>${complaint.lokasi}</td>
                <td><span class="badge badge-${ui.getStatusBadgeClass(complaint.status)}">${ui.getStatusText(complaint.status)}</span></td>
                <td>${ui.formatDate(complaint.tanggal)}</td>
                <td>
                    <button class="btn btn-sm btn-primary" title="Detail">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-warning" title="Update Status">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-success" title="Cetak">
                        <i class="fas fa-print"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    },

    // --- Helper Functions ---
    formatDate: (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    },

    getStatusText: (status) => {
        const map = { baru: 'Baru Masuk', verifikasi: 'Diverifikasi', proses: 'Diproses', selesai: 'Selesai', ditolak: 'Ditolak' };
        return map[status] || status;
    },

    getStatusBadgeClass: (status) => {
        const map = { baru: 'info', verifikasi: 'warning', proses: 'warning', selesai: 'success', ditolak: 'danger' };
        return map[status] || 'info';
    },

    getCategoryText: (category) => {
        const map = { jalan: 'Jalan Rusak', drainase: 'Drainase', lampu: 'Lampu Jalan', trotoar: 'Trotoar', lainnya: 'Lainnya' };
        return map[category] || category;
    },

    // --- FUNGSI BARU UNTUK MERENDER NOTIFIKASI ---
    renderNotifications: (notifications) => {
        const container = document.getElementById('notificationsContent');
        if (!container) return;

        if (notifications.length === 0) {
            container.innerHTML = '<p style="text-align: center; padding: 2rem;">Tidak ada notifikasi.</p>';
            return;
        }

        const getIcon = (type) => {
            switch (type) {
                case 'pengaduan': return 'fa-exclamation-triangle';
                case 'sukses': return 'fa-check-circle';
                case 'peringatan': return 'fa-exclamation-circle';
                case 'info':
                default:
                    return 'fa-info-circle';
            }
        };

        container.innerHTML = notifications.map(notif => `
            <div class="notification-item ${notif.isRead ? 'is-read' : ''}">
                <div class="notification-icon ${notif.type}">
                    <i class="fas ${getIcon(notif.type)}"></i>
                </div>
                <div class="notification-body">
                    <h4 class="notification-title">${notif.title}</h4>
                    <p class="notification-message">${notif.message}</p>
                    <span class="notification-time">${new Date(notif.date).toLocaleString('id-ID')}</span>
                </div>
                <div class="notification-actions">
                    <button class="btn-icon" title="Tandai sudah dibaca">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn-icon delete" title="Hapus notifikasi">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
};
