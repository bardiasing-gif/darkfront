-- DARK FRONT Phase 20. Run once in the target MySQL/MariaDB database.
CREATE TABLE IF NOT EXISTS player_profiles (
  firebase_uid VARCHAR(128) NOT NULL PRIMARY KEY,
  email VARCHAR(254) NOT NULL DEFAULT '',
  display_name VARCHAR(80) NOT NULL DEFAULT '',
  profile_json JSON NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_player_profiles_updated_at (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
