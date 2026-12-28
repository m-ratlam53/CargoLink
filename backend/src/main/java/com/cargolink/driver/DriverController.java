package com.cargolink.driver;

import com.cargolink.booking.BookingResponse;
import com.cargolink.booking.BookingStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/driver")
public class DriverController {

    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    @GetMapping("/profile")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<DriverProfileResponse> getProfile() {
        return ResponseEntity.ok(driverService.getProfile());
    }

    @PutMapping("/availability")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<DriverProfileResponse> setAvailability(@RequestParam boolean available) {
        return ResponseEntity.ok(driverService.setAvailability(available));
    }

    @GetMapping("/bookings/available")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<List<BookingResponse>> getAvailableBookings(
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude) {
        return ResponseEntity.ok(driverService.getAvailableBookings(latitude, longitude));
    }

    @GetMapping("/bookings/my-active")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<List<BookingResponse>> getMyActiveBookings() {
        return ResponseEntity.ok(driverService.getMyActiveBookings());
    }

    @GetMapping("/bookings/my-all")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<List<BookingResponse>> getMyAllBookings() {
        return ResponseEntity.ok(driverService.getMyAllBookings());
    }

    @PutMapping("/bookings/{id}/accept")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<BookingResponse> acceptBooking(@PathVariable Long id) {
        return ResponseEntity.ok(driverService.acceptBooking(id));
    }

    @PutMapping("/bookings/{id}/status")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<BookingResponse> updateStatus(@PathVariable Long id, @RequestParam BookingStatus status) {
        return ResponseEntity.ok(driverService.updateStatus(id, status));
    }
}

