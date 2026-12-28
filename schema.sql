-- Schema for CargoLink MySQL database

DROP DATABASE IF EXISTS cargolink;
CREATE DATABASE cargolink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cargolink;

-- The backend stores times in UTC, so column defaults use UTC too

-- Users table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20) NULL UNIQUE,
    phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    password VARCHAR(255) NOT NULL,
    role ENUM('CUSTOMER', 'DRIVER', 'ADMIN') NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT (UTC_TIMESTAMP())
);

-- Drivers table
CREATE TABLE drivers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    vehicle_type ENUM('BIKE', 'MINI_TRUCK', 'PICKUP_TRUCK') NOT NULL,
    capacity_kg INT NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NULL DEFAULT (UTC_TIMESTAMP()),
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
    weight_kg DOUBLE NOT NULL,
    distance_km DOUBLE NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    vehicle_type ENUM('BIKE', 'MINI_TRUCK', 'PICKUP_TRUCK') NOT NULL,
    booking_type ENUM('FULL', 'SHARED') NOT NULL,
    status ENUM('BOOKED', 'MATCHED', 'DRIVER_ASSIGNED', 'IN_TRANSIT', 'DELIVERED') NOT NULL,
    shared_group_id VARCHAR(50) NULL,
    admin_commission DECIMAL(10,2) NULL,
    driver_earning DECIMAL(10,2) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT (UTC_TIMESTAMP()),
    updated_at TIMESTAMP NULL DEFAULT (UTC_TIMESTAMP()),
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
 'DOCUMENTS', 5, 3.0, GREATEST(100, 50 + (3.0 * 12) + (5 * 1.5)), 'BIKE', 'FULL', 'BOOKED', NULL),

-- 2. BOOKED, SHARED (waiting for a match, 20% shared discount)
((SELECT id FROM users WHERE email = 'customer1@cargolink.com'), NULL,
 18.5204, 73.8567, 'Shivaji Nagar, Pune',
 18.5912, 73.7408, 'Hinjawadi, Pune',
 'ELECTRONICS', 20, 14.2, 0.8 * GREATEST(100, 50 + (14.2 * 12) + (20 * 1.5)), 'BIKE', 'SHARED', 'BOOKED', 'SHARE1234'),

-- 3. DRIVER_ASSIGNED (driver2: 80 kg is too heavy for driver1's bike)
((SELECT id FROM users WHERE email = 'customer2@cargolink.com'),
 (SELECT id FROM users WHERE email = 'driver2@cargolink.com'),
 18.5080, 73.8280, 'Kothrud, Pune',
 18.5204, 73.8567, 'Shivaji Nagar, Pune',
 'FURNITURE', 80, 6.0, GREATEST(100, 50 + (6.0 * 12) + (80 * 1.5)), 'MINI_TRUCK', 'FULL', 'DRIVER_ASSIGNED', NULL),

-- 4. IN_TRANSIT
((SELECT id FROM users WHERE email = 'customer1@cargolink.com'),
 (SELECT id FROM users WHERE email = 'driver2@cargolink.com'),
 18.5204, 73.8567, 'Shivaji Nagar, Pune',
 18.4940, 73.8194, 'Baner, Pune',
 'ELECTRONICS', 40, 8.0, GREATEST(100, 50 + (8.0 * 12) + (40 * 1.5)), 'MINI_TRUCK', 'FULL', 'IN_TRANSIT', NULL),

-- 5. DELIVERED
((SELECT id FROM users WHERE email = 'customer2@cargolink.com'),
 (SELECT id FROM users WHERE email = 'driver2@cargolink.com'),
 18.5204, 73.8567, 'Shivaji Nagar, Pune',
 18.4637, 73.8681, 'Magarpatta, Pune',
 'DOCUMENTS', 10, 10.0, GREATEST(100, 50 + (10.0 * 12) + (10 * 1.5)), 'BIKE', 'FULL', 'DELIVERED', NULL);

