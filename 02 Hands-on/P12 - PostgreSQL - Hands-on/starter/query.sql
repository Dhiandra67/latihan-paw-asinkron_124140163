-- =====================================================
-- Hands-on P12: Basis Data PostgreSQL
-- Nama : Rasya Dhiandra Bangsawan
-- NIM  : 124140163
-- =====================================================

-- 1. Membuat basis data dan menjalankan schema.sql dan seed.sql
--    (dijalankan dari terminal, bukan dari dalam file ini):
--    psql -U postgres -c "CREATE DATABASE krs_124140163;"
--    psql -U postgres -d krs_124140163 -f schema.sql
--    psql -U postgres -d krs_124140163 -f seed.sql


-- 2. Menambahkan diri ke tabel mahasiswa, lalu mengambil 3 matkul ke krs
INSERT INTO mahasiswa (nim, nama) VALUES ('124140163', 'Rasya Dhiandra Bangsawan');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m, matkul k
WHERE m.nim = '124140163'
  AND k.kode IN ('IF25-22014', 'IF25-21012', 'IF25-21020');


-- 3. KRS lengkap semester 3 dengan JOIN tiga tabel
SELECT m.nama AS mahasiswa, k.nama AS matkul, k.sks
FROM krs r
JOIN mahasiswa m ON m.id = r.mahasiswa_id
JOIN matkul k ON k.id = r.matkul_id
WHERE r.semester = 3
ORDER BY m.nama, k.nama;


-- 4. Total SKS per mahasiswa yang di atas 6 (GROUP BY dan HAVING)
SELECT m.nama, SUM(k.sks) AS total_sks
FROM krs r
JOIN mahasiswa m ON m.id = r.mahasiswa_id
JOIN matkul k ON k.id = r.matkul_id
GROUP BY m.id, m.nama
HAVING SUM(k.sks) > 6
ORDER BY total_sks DESC;