-- LibraSys Database Schema
-- MySQL Database Structure

-- Create Database
CREATE DATABASE IF NOT EXISTS librasys;
USE librasys;

-- Table: kategori
CREATE TABLE kategori (
    id_kategori INT PRIMARY KEY AUTO_INCREMENT,
    nama_kategori VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table: anggota
CREATE TABLE anggota (
    id_anggota INT PRIMARY KEY AUTO_INCREMENT,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    no_telepon VARCHAR(20),
    alamat TEXT,
    foto_profil VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table: buku
CREATE TABLE buku (
    id_buku INT PRIMARY KEY AUTO_INCREMENT,
    judul VARCHAR(200) NOT NULL,
    id_kategori INT,
    stok INT DEFAULT 0,
    gambar VARCHAR(255),
    pengarang VARCHAR(100),
    penerbit VARCHAR(100),
    tahun_terbit YEAR,
    isbn VARCHAR(20),
    deskripsi TEXT,
    lokasi_rak VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_kategori) REFERENCES kategori(id_kategori) ON DELETE SET NULL
);

-- Table: peminjaman
CREATE TABLE peminjaman (
    id_peminjaman INT PRIMARY KEY AUTO_INCREMENT,
    id_anggota INT NOT NULL,
    id_buku INT NOT NULL,
    tgl_pinjam DATETIME NOT NULL,
    tgl_tenggat DATETIME NOT NULL,
    tgl_dikembalikan DATETIME NULL,
    status ENUM('dipinjam', 'dikembalikan') DEFAULT 'dipinjam',
    denda DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_anggota) REFERENCES anggota(id_anggota) ON DELETE CASCADE,
    FOREIGN KEY (id_buku) REFERENCES buku(id_buku) ON DELETE CASCADE
);

-- Insert Sample Data
-- Kategori
INSERT INTO kategori (nama_kategori) VALUES 
('Fiksi'),
('Non-Fiksi'),
('Teknologi'),
('Bisnis'),
('Psikologi'),
('Sejarah'),
('Biografi'),
('Self-Help'),
('Anak-anak'),
('Sains');

-- Anggota (Sample Users)
INSERT INTO anggota (nama, email, password, no_telepon, alamat) VALUES 
('Bilal Abdillah', 'bilal@example.com', '$2b$10$example_hashed_password', '081234567890', 'Jakarta'),
('Siti Nurhaliza', 'siti@example.com', '$2b$10$example_hashed_password', '081234567891', 'Bandung');

-- Buku (Sample Books)
INSERT INTO buku (judul, id_kategori, stok, pengarang, penerbit, tahun_terbit, isbn, deskripsi) VALUES 
('Atomic Habits', 8, 5, 'James Clear', 'Gramedia', 2018, '9780735211292', 'Cara membangun kebiasaan baik dan menghilangkan kebiasaan buruk'),
('Sapiens', 6, 3, 'Yuval Noah Harari', 'Gramedia', 2015, '9789792298783', 'Riwayat singkat umat manusia dari zaman prasejarah hingga kini'),
('Deep Work', 8, 4, 'Cal Newport', 'Gramedia', 2016, '9781455586691', 'Aturan untuk fokus dalam dunia yang mudah teralihkan'),
('Thinking Fast and Slow', 5, 2, 'Daniel Kahneman', 'Gramedia', 2011, '9780374533557', 'Dua sistem berpikir manusia: cepat dan lambat'),
('The Lean Startup', 4, 6, 'Eric Ries', 'Gramedia', 2011, '9780307887894', 'Metodologi untuk membangun startup yang sukses'),
('Educated', 7, 3, 'Tara Westover', 'Gramedia', 2018, '9780399590504', 'Memoar tentang pendidikan dan transformasi diri');

-- Sample Peminjaman
INSERT INTO peminjaman (id_anggota, id_buku, tgl_pinjam, tgl_tenggat, status) VALUES 
(1, 1, '2024-01-15 09:00:00', '2024-01-22 23:59:59', 'dipinjam'),
(1, 3, '2024-01-10 14:30:00', '2024-01-17 23:59:59', 'dikembalikan'),
(2, 2, '2024-01-12 11:15:00', '2024-01-19 23:59:59', 'dipinjam');

-- Indexes for better performance
CREATE INDEX idx_buku_kategori ON buku(id_kategori);
CREATE INDEX idx_peminjaman_anggota ON peminjaman(id_anggota);
CREATE INDEX idx_peminjaman_buku ON peminjaman(id_buku);
CREATE INDEX idx_peminjaman_status ON peminjaman(status);
CREATE INDEX idx_anggota_email ON anggota(email);

-- View for book availability
CREATE VIEW v_buku_tersedia AS
SELECT 
    b.id_buku,
    b.judul,
    k.nama_kategori,
    b.stok,
    b.pengarang,
    b.penerbit,
    b.tahun_terbit
FROM buku b
LEFT JOIN kategori k ON b.id_kategori = k.id_kategori
WHERE b.stok > 0;

-- View for borrowing statistics
CREATE VIEW v_statistik_peminjaman AS
SELECT 
    a.id_anggota,
    a.nama,
    COUNT(p.id_peminjaman) as total_peminjaman,
    COUNT(CASE WHEN p.status = 'dipinjam' THEN 1 END) as sedang_dipinjam,
    COUNT(CASE WHEN p.status = 'dikembalikan' THEN 1 END) as sudah_dikembalikan
FROM anggota a
LEFT JOIN peminjaman p ON a.id_anggota = p.id_anggota
GROUP BY a.id_anggota, a.nama;