-- Migration 002 (additive only): messaging, media library, profile pictures.
-- Safe to run more than once. Nothing is dropped or changed in existing tables except ONE new nullable column on users.
USE alicia_tourism_rwanda;

-- XAMPP uses MariaDB, which supports IF NOT EXISTS on columns.
-- (backend `npm run migrate` does the same check for MySQL 8 too.)
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image VARCHAR(255) NULL AFTER country;

CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  conversation_user_id INT NOT NULL,   -- the registered user this conversation belongs to
  sender_id INT NOT NULL,              -- the user OR an admin who wrote it
  body TEXT NULL,
  read_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_msg_conv (conversation_user_id, id),
  INDEX idx_msg_unread (conversation_user_id, read_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS message_attachments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  message_id INT NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  original_name VARCHAR(200) NOT NULL,
  mime_type VARCHAR(80) NOT NULL,
  kind ENUM('image','video') NOT NULL,
  size_bytes INT NOT NULL,
  FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
  INDEX idx_att_msg (message_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS media (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  description TEXT NULL,
  category VARCHAR(40) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  mime_type VARCHAR(80) NOT NULL,
  kind ENUM('image','video','file') NOT NULL,
  size_bytes INT NOT NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 0,
  uploaded_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_media_pub (is_published, category)
) ENGINE=InnoDB;
