-- Script untuk mengupdate struktur tabel security_team
-- Backup data existing terlebih dahulu
CREATE TABLE security_team_backup AS SELECT * FROM security_team;

-- Drop foreign key constraint jika ada
-- ALTER TABLE security_team DROP FOREIGN KEY fk_security_team_user_id;

-- Tambah kolom nama langsung di security_team
ALTER TABLE security_team 
ADD COLUMN first_name VARCHAR(50) AFTER id,
ADD COLUMN last_name VARCHAR(50) AFTER first_name,
ADD COLUMN email VARCHAR(100) AFTER last_name,
ADD COLUMN phone VARCHAR(20) AFTER email,
ADD COLUMN profile_image VARCHAR(255) DEFAULT 'assets/user.png' AFTER hire_date;

-- Update data dari tabel users
UPDATE security_team st 
JOIN users u ON st.user_id = u.id 
SET 
  st.first_name = u.first_name,
  st.last_name = u.last_name,
  st.email = u.email,
  st.phone = u.phone,
  st.profile_image = u.profile_image;

-- Setelah data dipindahkan, hapus kolom user_id
ALTER TABLE security_team DROP COLUMN user_id;

-- Update data sample dengan data yang lebih lengkap
UPDATE security_team SET
  first_name = 'Agriawan',
  last_name = 'Wiranto', 
  email = 'agriawan.wiranto@security.com',
  phone = '+62812-3456-7890',
  emergency_contact = 'Emergency Contact 1',
  emergency_phone = '+62812-9999-0001',
  hire_date = '2020-01-15'
WHERE id = 1;

UPDATE security_team SET
  first_name = 'Budi',
  last_name = 'Santoso',
  email = 'budi.santoso@security.com', 
  phone = '+62813-4567-8901',
  emergency_contact = 'Emergency Contact 2',
  emergency_phone = '+62813-9999-0002',
  hire_date = '2021-03-20'
WHERE id = 2;

UPDATE security_team SET
  first_name = 'Sari',
  last_name = 'Dewi',
  email = 'sari.dewi@security.com',
  phone = '+62814-5678-9012', 
  emergency_contact = 'Emergency Contact 3',
  emergency_phone = '+62814-9999-0003',
  hire_date = '2022-06-10'
WHERE id = 3;

UPDATE security_team SET
  first_name = 'Ahmad',
  last_name = 'Rahman',
  email = 'ahmad.rahman@security.com',
  phone = '+62815-6789-0123',
  emergency_contact = 'Emergency Contact 4', 
  emergency_phone = '+62815-9999-0004',
  hire_date = '2021-09-05'
WHERE id = 4;

UPDATE security_team SET
  first_name = 'Maya',
  last_name = 'Putri',
  email = 'maya.putri@security.com',
  phone = '+62816-7890-1234',
  emergency_contact = 'Emergency Contact 5',
  emergency_phone = '+62816-9999-0005', 
  hire_date = '2022-02-28'
WHERE id = 5;
