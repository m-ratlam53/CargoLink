package com.cargolink.driver;

import com.cargolink.booking.Booking;
import com.cargolink.booking.BookingRepository;
import com.cargolink.booking.BookingResponse;
import com.cargolink.booking.BookingStatus;
import com.cargolink.user.Role;
import com.cargolink.user.User;
import com.cargolink.user.UserRepository;
import com.cargolink.util.HaversineUtil;
import java.math.BigDecimal;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DriverService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    public DriverService(BookingRepository bookingRepository, UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
    }

    public List<BookingResponse> getAvailableBookings(Double driverLat, Double driverLng) {
        User currentUser = getCurrentUser();
        if (currentUser.getRole() != Role.DRIVER) {
            throw new IllegalStateException("Only drivers can view available bookings");
        }

        Driver driverProfile = currentUser.getDriver();
        if (driverProfile == null) {
            throw new IllegalStateException("Driver profile not found for current user");
        }

        Integer driverCapacity = driverProfile.getCapacityKg();

        List<Booking> bookings = bookingRepository.findAll().stream()
                .filter(b -> (b.getStatus() == BookingStatus.BOOKED || b.getStatus() == BookingStatus.MATCHED)
                        && b.getDriver() == null
                        && b.getWeightKg() <= driverCapacity) // Capacity filtering
                .collect(Collectors.toList());
        List<BookingResponse> responses = bookings.stream()
                .map(booking -> {
                    BookingResponse response = toResponse(booking);
                    if (driverLat != null && driverLng != null) {
                        double distance = HaversineUtil.distanceKm(
                                driverLat, driverLng,
                                booking.getPickupLat(), booking.getPickupLng());
                        response.setDistanceKm(distance);
                    }
                    return response;
                })
                .collect(Collectors.toList());

        if (driverLat != null && driverLng != null) {
            responses.sort((b1, b2) -> Double.compare(b1.getDistanceKm(), b2.getDistanceKm()));
        }
        return responses;
    }

    public List<BookingResponse> getMyActiveBookings() {
        User driver = getCurrentUser();
        if (driver.getRole() != Role.DRIVER) {
            throw new IllegalStateException("Only drivers can view their active bookings");
        }

        List<Booking> bookings = bookingRepository.findByDriver(driver, Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .filter(b -> b.getStatus() == BookingStatus.DRIVER_ASSIGNED
                        || b.getStatus() == BookingStatus.IN_TRANSIT)
                .collect(Collectors.toList());
        return bookings.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<BookingResponse> getMyAllBookings() {
        User driver = getCurrentUser();
        if (driver.getRole() != Role.DRIVER) {
            throw new IllegalStateException("Only drivers can view their bookings");
        }

        List<Booking> bookings = bookingRepository.findByDriver(driver, Sort.by(Sort.Direction.DESC, "createdAt"));
        return bookings.stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public BookingResponse acceptBooking(Long bookingId) {
        User driver = getCurrentUser();
        if (driver.getRole() != Role.DRIVER) {
            throw new IllegalStateException("Only drivers can accept bookings");
        }

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

        if (booking.getDriver() != null) {
            throw new IllegalStateException("Booking already has a driver assigned");
        }

        booking.setDriver(driver);
        booking.setStatus(BookingStatus.DRIVER_ASSIGNED);

        Booking saved = bookingRepository.save(booking);
        return toResponse(saved);
    }

    @Transactional
    public BookingResponse updateStatus(Long bookingId, BookingStatus status) {
        User driver = getCurrentUser();
        if (driver.getRole() != Role.DRIVER) {
            throw new IllegalStateException("Only drivers can update booking status");
        }

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

        if (booking.getDriver() == null || !booking.getDriver().getId().equals(driver.getId())) {
            throw new IllegalStateException("You are not assigned to this booking");
        }

        if (status != BookingStatus.IN_TRANSIT && status != BookingStatus.DELIVERED) {
            throw new IllegalArgumentException("Invalid status transition");
        }

        booking.setStatus(status);

        if (status == BookingStatus.DELIVERED) {
            BigDecimal totalAmount = booking.getPrice();
            BigDecimal adminCommission = totalAmount.multiply(BigDecimal.valueOf(0.10));
            BigDecimal driverEarning = totalAmount.multiply(BigDecimal.valueOf(0.90));

            booking.setAdminCommission(adminCommission);
            booking.setDriverEarning(driverEarning);
        }
        Booking saved = bookingRepository.save(booking);
        return toResponse(saved);
    }

    private BookingResponse toResponse(Booking booking) {
        BookingResponse resp = new BookingResponse();
        resp.setId(booking.getId());
        resp.setPickupAddress(booking.getPickupAddress());
        resp.setDropAddress(booking.getDropAddress());
        resp.setPickupLat(booking.getPickupLat());
        resp.setPickupLng(booking.getPickupLng());
        resp.setDropLat(booking.getDropLat());
        resp.setDropLng(booking.getDropLng());
        resp.setGoodsType(booking.getGoodsType());
        resp.setWeightKg(booking.getWeightKg());
        resp.setDistanceKm(booking.getDistanceKm());
        resp.setPrice(booking.getPrice());
        resp.setVehicleType(booking.getVehicleType());
        resp.setBookingType(booking.getBookingType());
        resp.setStatus(booking.getStatus());
        resp.setSharedGroupId(booking.getSharedGroupId());
        resp.setAdminCommission(booking.getAdminCommission());
        resp.setDriverEarning(booking.getDriverEarning());
        resp.setCustomerName(booking.getUser().getName());
        resp.setDriverName(booking.getDriver() != null ? booking.getDriver().getName() : null);
        if (booking.getDriver() != null) {
            resp.setCustomerPhone(booking.getUser().getPhone());
            resp.setDriverPhone(booking.getDriver().getPhone());
        }
        resp.setCreatedAt(booking.getCreatedAt());
        return resp;
    }

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));
    }
}

