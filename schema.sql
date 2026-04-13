-- Schema for CargoLink MySQL database

DROP DATABASE IF EXISTS cargolink;
CREATE DATABASE cargolink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cargolink;

-- Users table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20) NULL,
    phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    password VARCHAR(255) NOT NULL,
    role ENUM('CUSTOMER', 'DRIVER', 'ADMIN') NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Drivers table
CREATE TABLE drivers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    vehicle_type ENUM('BIKE', 'MINI_TRUCK', 'PICKUP_TRUCK') NOT NULL,
    capacity_kg INT NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_drivers_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Bookings table
CREATE TABLE bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    driver_id BIGINT NULL,
    pickup_lat DOUBLE NOT NULL,
    pickup_lng DOUBLE NOT NULL,
    pickup_address VARCHAR(255) NOT NULL,
    drop_lat DOUBLE NOT NULL,
    drop_lng DOUBLE NOT NULL,
    drop_address VARCHAR(255) NOT NULL,
    goods_type ENUM('ELECTRONICS', 'FURNITURE', 'FOOD', 'DOCUMENTS', 'OTHER') NOT NULL,
    weight_kg INT NOT NULL,
    distance_km DOUBLE NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    vehicle_type ENUM('BIKE', 'MINI_TRUCK', 'PICKUP_TRUCK') NOT NULL,
    booking_type ENUM('FULL', 'SHARED') NOT NULL,
    status ENUM('BOOKED', 'MATCHED', 'DRIVER_ASSIGNED', 'IN_TRANSIT', 'DELIVERED') NOT NULL,
    shared_group_id VARCHAR(50) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_bookings_driver FOREIGN KEY (driver_id) REFERENCES users(id),
    INDEX idx_bookings_user (user_id),
    INDEX idx_bookings_driver (driver_id),
    INDEX idx_bookings_shared_group (shared_group_id)
);

-- Seed data

-- Admin user (email: admin@cargolink.com, password: admin123)
-- Note: BCrypt hash generated externally for the password "admin123"
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@cargolink.com', '$2a$10$Yr/46918xCbdSF4.Lx79ieiduUHurXUzfCc0fFwx5lEGFi3gPl3TG', 'ADMIN');

-- Two driver users
INSERT INTO users (name, email, password, role) VALUES
('Ravi Driver', 'driver1@cargolink.com', '$2a$10$Yr/46918xCbdSF4.Lx79ieiduUHurXUzfCc0fFwx5lEGFi3gPl3TG', 'DRIVER'),
('Sita Driver', 'driver2@cargolink.com', '$2a$10$Yr/46918xCbdSF4.Lx79ieiduUHurXUzfCc0fFwx5lEGFi3gPl3TG', 'DRIVER');

-- Two customer users
INSERT INTO users (name, email, password, role) VALUES
('Amit Customer', 'customer1@cargolink.com', '$2a$10$Yr/46918xCbdSF4.Lx79ieiduUHurXUzfCc0fFwx5lEGFi3gPl3TG', 'CUSTOMER'),
('Priya Customer', 'customer2@cargolink.com', '$2a$10$Yr/46918xCbdSF4.Lx79ieiduUHurXUzfCc0fFwx5lEGFi3gPl3TG', 'CUSTOMER');

-- Drivers linked to driver users
INSERT INTO drivers (user_id, vehicle_type, capacity_kg, is_available) VALUES
((SELECT id FROM users WHERE email = 'driver1@cargolink.com'), 'BIKE', 50, TRUE),
((SELECT id FROM users WHERE email = 'driver2@cargolink.com'), 'MINI_TRUCK', 500, TRUE);

-- Sample bookings
-- Assume coordinates around Pune, India
INSERT INTO bookings (
    user_id, driver_id, pickup_lat, pickup_lng, pickup_address,
    drop_lat, drop_lng, drop_address, goods_type, weight_kg,
    distance_km, price, vehicle_type, booking_type, status, shared_group_id
) VALUES
-- 1. BOOKED, FULL
((SELECT id FROM users WHERE email = 'customer1@cargolink.com'), NULL,
 18.5204, 73.8567, 'Shivaji Nagar, Pune',
 18.5314, 73.8440, 'FC Road, Pune',
 'DOCUMENTS', 5, 3.0, 100 + (3.0 * 10) + (5 * 2), 'BIKE', 'FULL', 'BOOKED', NULL),

-- 2. MATCHED, SHARED (no driver yet)
((SELECT id FROM users WHERE email = 'customer1@cargolink.com'), NULL,
 18.5204, 73.8567, 'Shivaji Nagar, Pune',
 18.5912, 73.7408, 'Hinjawadi, Pune',
 'ELECTRONICS', 20, 14.2, 100 + (14.2 * 10) + (20 * 2), 'BIKE', 'SHARED', 'MATCHED', 'SHARE1234'),

-- 3. DRIVER_ASSIGNED
((SELECT id FROM users WHERE email = 'customer2@cargolink.com'),
 (SELECT id FROM users WHERE email = 'driver1@cargolink.com'),
 18.5080, 73.8280, 'Kothrud, Pune',
 18.5204, 73.8567, 'Shivaji Nagar, Pune',
 'FURNITURE', 80, 6.0, 100 + (6.0 * 10) + (80 * 2), 'MINI_TRUCK', 'FULL', 'DRIVER_ASSIGNED', NULL),

-- 4. IN_TRANSIT
((SELECT id FROM users WHERE email = 'customer1@cargolink.com'),
 (SELECT id FROM users WHERE email = 'driver2@cargolink.com'),
 18.5204, 73.8567, 'Shivaji Nagar, Pune',
 18.4940, 73.8194, 'Baner, Pune',
 'ELECTRONICS', 40, 8.0, 100 + (8.0 * 10) + (40 * 2), 'MINI_TRUCK', 'FULL', 'IN_TRANSIT', NULL),

-- 5. DELIVERED
((SELECT id FROM users WHERE email = 'customer2@cargolink.com'),
 (SELECT id FROM users WHERE email = 'driver2@cargolink.com'),
 18.5204, 73.8567, 'Shivaji Nagar, Pune',
 18.4637, 73.8681, 'Magarpatta, Pune',
 'DOCUMENTS', 10, 10.0, 100 + (10.0 * 10) + (10 * 2), 'BIKE', 'FULL', 'DELIVERED', NULL);

