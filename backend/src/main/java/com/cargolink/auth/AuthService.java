package com.cargolink.auth;



import com.cargolink.driver.Driver;

import com.cargolink.driver.DriverRepository;

import com.cargolink.driver.VehicleType;

import com.cargolink.user.Role;

import com.cargolink.user.User;

import com.cargolink.user.UserRepository;

import com.cargolink.util.JwtUtil;

import org.springframework.security.authentication.AuthenticationManager;

import org.springframework.security.authentication.BadCredentialsException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.security.core.Authentication;

import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.security.core.userdetails.UserDetailsService;

import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;



@Service

public class AuthService {



    private final UserRepository userRepository;

    private final DriverRepository driverRepository;

    private final PasswordEncoder passwordEncoder;

    private final AuthenticationManager authenticationManager;

    private final UserDetailsService userDetailsService;

    private final JwtUtil jwtUtil;



    public AuthService(UserRepository userRepository,

                       DriverRepository driverRepository,

                       PasswordEncoder passwordEncoder,

                       AuthenticationManager authenticationManager,

                       UserDetailsService userDetailsService,

                       JwtUtil jwtUtil) {

        this.userRepository = userRepository;

        this.driverRepository = driverRepository;

        this.passwordEncoder = passwordEncoder;

        this.authenticationManager = authenticationManager;

        this.userDetailsService = userDetailsService;

        this.jwtUtil = jwtUtil;

    }



    /**

     * Normalizes input to digits only; accepts optional leading country code 91 for Indian numbers.

     * Returns exactly 10 digits or throws.

     */

    static String normalizeAndValidatePhone(String phone) {

        if (phone == null || phone.isBlank()) {

            throw new IllegalArgumentException("Phone is required");

        }

        String digits = phone.replaceAll("\\D", "");

        if (digits.length() == 12 && digits.startsWith("91")) {

            digits = digits.substring(2);

        }

        if (digits.length() != 10) {

            throw new IllegalArgumentException("Enter a valid 10-digit mobile number");

        }

        return digits;

    }



    @Transactional

    public void register(RegisterRequest request) {

        // Public sign-up must never create privileged accounts.

        if (request.getRole() == Role.ADMIN) {

            throw new IllegalArgumentException("Role must be CUSTOMER or DRIVER");

        }

        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        if (userRepository.findByEmail(email).isPresent()) {

            throw new IllegalArgumentException("Email already registered");

        }



        String phone = normalizeAndValidatePhone(request.getPhone());



        if (userRepository.existsByPhone(phone)) {

            throw new IllegalArgumentException("Mobile number already registered");

        }

        User user = new User();

        user.setName(request.getName().trim());

        user.setEmail(email);

        user.setPassword(passwordEncoder.encode(request.getPassword()));

        user.setRole(request.getRole() != null ? request.getRole() : Role.CUSTOMER);

        user.setPhone(phone);

        user.setPhoneVerified(false);



        User savedUser = userRepository.save(user);



        if (savedUser.getRole() == Role.DRIVER) {

            if (request.getVehicleType() == null || request.getCapacityKg() == null) {

                throw new IllegalArgumentException("Vehicle type and capacity are required for drivers");

            }

            validateVehicleCapacity(request.getVehicleType(), request.getCapacityKg());

            Driver driver = new Driver();

            driver.setUser(savedUser);

            driver.setVehicleType(request.getVehicleType());

            driver.setCapacityKg(request.getCapacityKg());

            driverRepository.save(driver);

        }

    }



    public AuthResponse login(AuthRequest request) {

        try {

            Authentication authentication = authenticationManager.authenticate(

                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())

            );

        } catch (BadCredentialsException ex) {

            throw new BadCredentialsException("Invalid email or password");

        }



        User user = userRepository.findByEmail(request.getEmail())

                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));



        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());

        String token = jwtUtil.generateToken(userDetails, user.getRole().name(), user.getName());

        return new AuthResponse(token, user.getRole().name(), user.getName());

    }

    private void validateVehicleCapacity(VehicleType type, Integer capacity) {

        if (capacity == null || capacity <= 0) {

            throw new IllegalArgumentException("Capacity must be a positive number");

        }

        switch (type) {

            case BIKE:

                if (capacity > 50) {

                    throw new IllegalArgumentException("Bike capacity cannot exceed 50kg");

                }

                break;

            case MINI_TRUCK:

                if (capacity < 51 || capacity > 500) {

                    throw new IllegalArgumentException("Mini Truck capacity must be between 51kg and 500kg");

                }

                break;

            case PICKUP_TRUCK:

                if (capacity < 500) {

                    throw new IllegalArgumentException("Pickup Truck capacity must be at least 500kg");

                }

                break;

        }

    }

}



