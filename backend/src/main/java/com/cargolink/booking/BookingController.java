package com.cargolink.booking;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping("/create")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<BookingResponse> createBooking(@Valid @RequestBody BookingRequest request) {
        return ResponseEntity.ok(bookingService.createBooking(request));
    }

    @PostMapping("/estimate")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<BookingResponse> estimateBooking(@Valid @RequestBody BookingRequest request) {
        return ResponseEntity.ok(bookingService.estimateBooking(request));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<BookingResponse>> getMyBookings() {
        return ResponseEntity.ok(bookingService.getMyBookings());
    }

    @GetMapping("/{id}/track")
    public ResponseEntity<BookingResponse> track(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getBookingForTracking(id));
    }
}

