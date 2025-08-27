// =================================================================
// API (Application Programming Interface) Module - VERSI PERBAIKAN
// Menggunakan localStorage sebagai database persisten di browser.
// =================================================================

// Data Sampel Pengguna (Users) - Hanya digunakan jika localStorage kosong
const sampleUsers = [
    {
        id: 1,
        nama: 'Admin User',
        email: 'admin@disperkim.garut.go.id',
        password: 'password', // Di aplikasi nyata, password harus di-hash
        nik: '1234567890123456',
        telepon: '081234567890',
        role: 'Super Admin',
        status: 'Aktif',
        created_at: '2024-01-15'
    },
    {
        id: 2,
        nama: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        nik: '1234567890123457',
        telepon: '081234567891',
        role: 'Operator',
        status: 'Aktif',
        created_at: '2024-01-16'
    }
];

// Data Sampel Pengaduan (Complaints) - Hanya digunakan jika localStorage kosong
const sampleComplaints = [
    {
        id: 'ADU001',
        judul: 'Jalan Berlubang di Jl. Merdeka',
        pelapor: 'Ahmad Suryadi',
        kategori: 'jalan',
        lokasi: 'Jl. Merdeka No. 123, Garut',
        status: 'baru',
        tanggal: '2024-01-20',
        deskripsi: 'Jalan berlubang besar yang membahayakan pengendara',
        telepon_pelapor: '081234567893',
        photos: ['photo1.jpg', 'photo2.jpg']
    },
    {
        id: 'ADU002',
        judul: 'Lampu Jalan Mati',
        pelapor: 'Siti Nurhaliza',
        kategori: 'lampu',
        lokasi: 'Jl. Sudirman, Garut',
        status: 'proses',
        tanggal: '2024-01-19',
        deskripsi: 'Lampu jalan sudah mati selama 3 hari',
        telepon_pelapor: '081234567894',
        photos: ['photo3.jpg']
    }
];

// --- TAMBAHAN: Data Sampel Notifikasi ---
const sampleNotifications = [
    {
        id: 1,
        title: "Pengaduan Baru Diterima",
        message: "Pengaduan 'Jalan Berlubang di Jl. Merdeka' (ADU001) telah diterima dan menunggu verifikasi.",
        type: "pengaduan",
        date: "2025-08-26T10:30:00",
        isRead: false
    },
    {
        id: 2,
        title: "Pendaftaran Pengguna Baru",
        message: "Pengguna baru 'Jane Smith' telah berhasil mendaftar ke sistem.",
        type: "info",
        date: "2025-08-25T15:00:00",
        isRead: false
    },
    {
        id: 3,
        title: "Pengaduan Telah Selesai",
        message: "Pengaduan 'Drainase Tersumbat' (ADU003) telah ditandai sebagai selesai.",
        type: "sukses",
        date: "2025-08-25T09:12:00",
        isRead: true
    },
    {
        id: 4,
        title: "Pembaruan Sistem Terjadwal",
        message: "Akan ada pemeliharaan sistem pada tanggal 30 Agustus 2025 pukul 01:00 WIB.",
        type: "peringatan",
        date: "2025-08-24T11:00:00",
        isRead: true
    }
];


// Helper function untuk mengelola localStorage
const db = {
    get: (key, sampleData) => {
        const data = localStorage.getItem(key);
        if (!data || data === '[]') { // Perbaikan: Cek juga jika data adalah array kosong
            localStorage.setItem(key, JSON.stringify(sampleData));
            return sampleData;
        }
        return JSON.parse(data);
    },
    save: (key, data) => {
        localStorage.setItem(key, JSON.stringify(data));
    }
};


// Objek API untuk diekspor
export const api = {
    // Fungsi untuk mendapatkan semua pengguna
    getUsers: () => {
        return new Promise(resolve => {
            setTimeout(() => {
                const users = db.get('disperkim_users', sampleUsers);
                resolve(users);
            }, 300); 
        });
    },

    // Fungsi untuk menambah pengguna baru
    addUser: (userData) => {
        return new Promise(async (resolve) => {
            const users = await api.getUsers();
            const newUser = {
                id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
                status: 'Aktif',
                created_at: new Date().toISOString().split('T')[0],
                ...userData
            };
            users.push(newUser);
            db.save('disperkim_users', users);
            resolve(newUser);
        });
    },

    // Fungsi untuk mendapatkan semua pengaduan
    getComplaints: () => {
        return new Promise(resolve => {
            setTimeout(() => {
                const complaints = db.get('disperkim_complaints', sampleComplaints);
                resolve(complaints);
            }, 300);
        });
    },

    // Fungsi untuk menambah pengaduan baru
    addComplaint: (complaintData) => {
        return new Promise(async (resolve) => {
            const complaints = await api.getComplaints();
            const lastIdNumber = complaints.length > 0 ? parseInt(complaints[complaints.length - 1].id.replace('ADU', '')) : 0;
            const newId = `ADU${String(lastIdNumber + 1).padStart(3, '0')}`;
            
            const newComplaint = {
                id: newId,
                status: 'baru',
                tanggal: new Date().toISOString().split('T')[0],
                photos: [], // Logika upload foto belum diimplementasikan
                ...complaintData
            };
            complaints.push(newComplaint);
            db.save('disperkim_complaints', complaints);
            resolve(newComplaint);
        });
    },
    
    // Fungsi untuk memverifikasi login
    login: (email, password) => {
        return new Promise(async (resolve, reject) => {
            const users = await api.getUsers();
            setTimeout(() => {
                const user = users.find(u => u.email === email && u.password === password);
                if (user) {
                    // Jangan kirim password ke frontend
                    const { password, ...userWithoutPassword } = user;
                    resolve(userWithoutPassword);
                } else {
                    reject('Email atau password salah.');
                }
            }, 500);
        });
    },

    // Fungsi untuk registrasi pengguna baru
    registerUser: (userData) => {
        return new Promise(async (resolve, reject) => {
            if (userData.password !== userData.confirmPassword) {
                return reject('Password dan konfirmasi password tidak cocok.');
            }

            const users = await api.getUsers();
            const emailExists = users.some(user => user.email === userData.email);

            if (emailExists) {
                return reject('Email sudah terdaftar. Silakan gunakan email lain.');
            }

            delete userData.confirmPassword;

            const newUser = {
                id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
                status: 'Aktif',
                role: 'User',
                created_at: new Date().toISOString().split('T')[0],
                ...userData
            };

            users.push(newUser);
            db.save('disperkim_users', users);
            
            const { password, ...userToReturn } = newUser;
            resolve(userToReturn);
        });
    },

    // --- FUNGSI BARU UNTUK NOTIFIKASI ---
    getNotifications: () => {
        return new Promise(resolve => {
            setTimeout(() => {
                const notifications = db.get('disperkim_notifications', sampleNotifications);
                // Urutkan notifikasi dari yang terbaru
                notifications.sort((a, b) => new Date(b.date) - new Date(a.date));
                resolve(notifications);
            }, 500); // delay 0.5 detik
        });
    }
};
