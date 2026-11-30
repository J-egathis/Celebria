-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS celebria_db;
USE celebria_db;

-- Create Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Templates table (for Digital Invites)
CREATE TABLE IF NOT EXISTS templates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subtitle VARCHAR(255),
    price VARCHAR(50) DEFAULT 'FREE',
    category VARCHAR(100) DEFAULT 'ALL',
    image_url VARCHAR(500),
    video_url VARCHAR(500),
    website_url VARCHAR(255) DEFAULT NULL,
    is_starred BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Published Invites table (for user customized invites)
CREATE TABLE IF NOT EXISTS published_invites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    template_id INT NOT NULL,
    url_slug VARCHAR(100) UNIQUE NOT NULL,
    customized_data JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (template_id) REFERENCES templates(id)
);

-- Turn off safe updates temporarily to allow cleanup
SET SQL_SAFE_UPDATES = 0;

-- Remove old test admin if it exists
DELETE FROM users WHERE email = 'admin@celebria.com';

-- Insert the admin user, OR if they already exist, update them to admin with the correct password
INSERT INTO users (username, email, password, role) 
VALUES ('admin', 'mani11@gmail.com', '$2b$10$D4HD09BRP.ouybHKClSOqODFzVmfd4bE2blAMPO4sUHQWkUCeC0Se', 'admin')
ON DUPLICATE KEY UPDATE 
    username = 'admin',
    password = '$2b$10$D4HD09BRP.ouybHKClSOqODFzVmfd4bE2blAMPO4sUHQWkUCeC0Se',
    role = 'admin';

-- Turn safe updates back on
SET SQL_SAFE_UPDATES = 1;
