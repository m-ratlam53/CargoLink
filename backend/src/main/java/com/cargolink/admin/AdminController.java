package com.cargolink.admin;

import com.cargolink.booking.Booking;
import com.cargolink.booking.BookingRepository;
import com.cargolink.booking.BookingStatus;
import com.cargolink.driver.Driver;
import com.cargolink.driver.DriverRepository;
import com.cargolink.user.User;
import com.cargolink.user.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;

    public AdminController(BookingRepository bookingRepository,
                           UserRepository userRepository,
                           DriverRepository driverRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
    }

    @GetMapping("/bookings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Booking>> getAllBookings() {
        return ResponseEntity.ok(bookingRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @GetMapping("/drivers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Driver>> getAllDrivers() {
        return ResponseEntity.ok(driverRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getStats() {
        List<Booking> bookings = bookingRepository.findAll();
        List<User> users = userRepository.findAll();
        List<Driver> drivers = driverRepository.findAll();

        long totalBookings = bookings.size();
        long totalUsers = users.size();
        long totalDrivers = drivers.size();
        BigDecimal totalRevenue = BigDecimal.ZERO;
        BigDecimal platformEarnings = BigDecimal.ZERO;

        for (Booking booking : bookings) {
            if (booking.getStatus() == BookingStatus.DELIVERED && booking.getPrice() != null) {
                totalRevenue = totalRevenue.add(booking.getPrice());
                if (booking.getAdminCommission() != null) {
                    platformEarnings = platformEarnings.add(booking.getAdminCommission());
                } else {
                    // Fallback for bookings delivered before the commission fields were added
                    platformEarnings = platformEarnings.add(booking.getPrice().multiply(BigDecimal.valueOf(0.10)));
                }
            }
        }
        long activeBookings = bookings.stream()
                .filter(b -> b.getStatus() != BookingStatus.DELIVERED)
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalBookings", totalBookings);
        stats.put("totalUsers", totalUsers);
        stats.put("totalDrivers", totalDrivers);
        stats.put("totalRevenue", totalRevenue);
        stats.put("platformEarnings", platformEarnings);
        stats.put("activeBookings", activeBookings);

        return ResponseEntity.ok(stats);
    }
}

