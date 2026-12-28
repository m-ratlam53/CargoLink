# CargoLink – Shared Local Goods Transport System

CargoLink is a full-stack web application for booking local goods transport within a city, with support for **shared bookings**, **dynamic pricing**, **vehicle recommendation**, and **role-based dashboards** for **Customer**, **Driver**, and **Admin**.

Backend: Spring Boot 3 (Java) + Spring Security + JWT + Spring Data JPA + MySQL 8  
Frontend: React 18 + React Router v6 + Axios + Tailwind CSS + Leaflet.js + OpenStreetMap

## Prerequisites

- **Java 17+**
- **Node.js 20.19+ or 22.12+** and npm
- **MySQL 8+**

## 1. Database Setup (MySQL)

1. Start MySQL and create the CargoLink database by running the `schema.sql` file:

   ```bash
   mysql -u root -p < schema.sql
   ```

   This will:

   - Create the `cargolink` database
   - Create tables: `users`, `drivers`, `bookings`
   - Insert seed data: admin, 2 drivers, 2 customers, and 5 sample bookings

2. Copy `backend/.env.example` to `backend/.env`, then set `DB_USERNAME`, `DB_PASSWORD` and `JWT_SECRET` (at least 32 characters). The backend will not start without them. `.env` is git-ignored, so never commit it.

## 2. Backend Setup (Spring Boot)

1. Go to the backend folder:

   ```bash
   cd "backend"
   ```

2. Build and run with Maven:

   ```bash
   mvn spring-boot:run
   ```

   The backend will start on `http://localhost:8080`.

### Backend Highlights

- **JWT Authentication** with Spring Security.
- **BCrypt** password hashing.
- **Haversine formula** to compute distance between pickup and drop coordinates.
- **Pricing formula**:  
  `price = 50 + (distanceKm * 12) + (weightKg * 1.5)`, with a minimum of ₹100. Shared bookings get 20% off (see `PricingUtil.java`).
- **Vehicle recommendation**:
  - `weight <= 50` → BIKE
  - `weight <= 500` → MINI_TRUCK
  - `weight > 500` → PICKUP_TRUCK
- **Shared booking matching**:
  - Shared bookings on a similar route (pickup and drop both within ~2 km) join one group of up to 500 kg in total.
  - Matching never changes a price. A driver who accepts one booking takes the whole group.

### Key REST APIs

- **Auth**
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- **Customer**
  - `POST /api/bookings/create`
  - `POST /api/bookings/estimate`
  - `GET /api/bookings/my`
  - `GET /api/bookings/{id}/track` (also for the assigned driver)
- **Driver**
  - `GET /api/driver/profile`
  - `PUT /api/driver/availability?available=true|false`
  - `GET /api/driver/bookings/available`
  - `GET /api/driver/bookings/my-active`
  - `GET /api/driver/bookings/my-all`
  - `PUT /api/driver/bookings/{id}/accept`
  - `PUT /api/driver/bookings/{id}/status?status=IN_TRANSIT|DELIVERED`
- **Admin**
  - `GET /api/admin/bookings`
  - `GET /api/admin/users`
  - `GET /api/admin/drivers`
  - `GET /api/admin/stats`

## 3. Frontend Setup (React + Vite)

1. Go to the frontend folder:

   ```bash
   cd "frontend"
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:5173`.

## 4. Default Login Credentials

> All default passwords below are `admin123` (BCrypt-hashed in the database).

- **Admin**
  - Email: `admin@cargolink.com`
  - Password: `admin123`
  - Role: `ADMIN`

- **Drivers** 
  - Driver 1
    - Email: `driver1@cargolink.com`
    - Password: `admin123`
    - Role: `DRIVER`
  - Driver 2
    - Email: `driver2@cargolink.com`
    - Password: `admin123`
    - Role: `DRIVER`

- **Customers**
  - Customer 1
    - Email: `customer1@cargolink.com`
    - Password: `admin123`
    - Role: `CUSTOMER`
  - Customer 2
    - Email: `customer2@cargolink.com`
    - Password: `admin123`
    - Role: `CUSTOMER`

## 5. Frontend Pages & Flows

- **Home (`/`)**
  - Project intro with Login and Register buttons.
- **Register (`/register`)**
  - Register as `CUSTOMER` or `DRIVER`. Drivers must also provide `vehicleType` and `capacityKg`.
- **Login (`/login`)**
  - On success:
    - `CUSTOMER` → `/book`
    - `DRIVER` → `/driver`
    - `ADMIN` → `/admin`
- **Booking Form (`/book`, CUSTOMER only)**
  - Map-based pickup & drop selection using **Leaflet + OpenStreetMap**.
  - Goods type, weight (kg), booking type (Full or Shared).
  - On submit, calls `POST /api/bookings/create`, shows the price before confirming, then redirects to **My Bookings**.
- **My Bookings (`/my-bookings`, CUSTOMER only)**
  - List of bookings with status badges and prices.
  - Click any booking to open **Tracking**.
- **Tracking (`/track/:id`, CUSTOMER only)**
  - Shows booking details, driver info (if assigned), and shared group info.
  - Visual **StatusTimeline**: Booked → Load matching (shared only) → Driver Assigned → In Transit → Delivered.
- **Driver Dashboard (`/driver`, DRIVER only)**
  - Availability switch, and a list of loads that fit the vehicle with an **Accept** action.
  - My active bookings list with **Start trip** and **Mark Delivered** actions.
- **Admin Dashboard (`/admin`, ADMIN only)**
  - Stat cards: total bookings, users, drivers, revenue, active bookings.
  - Tabs: Bookings | Users | Drivers with tables.

## 6. CORS & API Base URL

- Backend CORS allows `http://localhost:5173` and `http://127.0.0.1:5173`. Set `CORS_ALLOWED_ORIGINS` in `backend/.env` (comma-separated) to change this.
- In development, API calls go to `http://localhost:8080`. For a production build, set `VITE_API_URL` to the backend address.
- JWT is sent in the `Authorization: Bearer <token>` header for all protected requests.
- Password hashes are never returned in API responses.

## 7. Notes & Customization

- If you change MySQL credentials, update `backend/.env`.
- If you change the DB name, update:
  - `backend/src/main/resources/application.properties`
  - `schema.sql` (optional, for database name).
- To reset data, re-run `schema.sql` against MySQL.
- You can tweak UI colors and spacing in:
  - `frontend/tailwind.config.cjs`
  - `frontend/src/index.css`

