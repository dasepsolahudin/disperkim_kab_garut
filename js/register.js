// =================================================================
// Register Page Entry Point
// =================================================================
import { setupRegisterPage } from './modules/auth.js';

// Menjalankan fungsi setup untuk halaman registrasi setelah DOM siap
document.addEventListener('DOMContentLoaded', () => {
    setupRegisterPage();
});
