package com.cargolink.driver;

import com.cargolink.booking.Booking;
import com.cargolink.booking.BookingRepository;
import com.cargolink.booking.BookingResponse;
import com.cargolink.booking.BookingStatus;
import com.cargolink.user.Role;
import com.cargolink.user.User;
import com.cargolink.user.UserRepository;
import com.cargolink.util.HaversineUtil;
import com.cargolink.util.PricingUtil;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DriverService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    public DriverService(BookingRepository bookingRepository, UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
    }

    public DriverProfileResponse getProfile() {
        return DriverProfileResponse.from(getDriverProfile(getCurrentDriver()));
    }

    @Transactional
    public DriverProfileResponse setAvailability(boolean available) {
        Driver profile = getDriverProfile(getCurrentDriver());
        profile.setAvailable(available);
        return DriverProfileResponse.from(profile);
    }

    /** Open bookings this driver can carry. A shared group is listed only if all of it fits. */
    public List<BookingResponse> getAvailableBookings(Double driverLat, Double driverLng) {
        Driver profile = getDriverProfile(getCurrentDriver());
        if (!profile.isAvailable()) {
            return List.of();
        }

        List<Booking> open = bookingRepository.findOpenBookings();
        Map<String, Double> groupWeights = open.stream()
                .filter(b -> b.getSharedGroupId() != null)
                .collect(Collectors.groupingBy(Booking::getSharedGroupId,
                        Collectors.summingDouble(Booking::getWeightKg)));

        boolean hasLocation = driverLat != null && driverLng != null;
        Comparator<BookingResponse> order = hasLocation
                ? Comparator.comparing(BookingResponse::getDistanceToPickupKm)
                : Comparator.comparing(BookingResponse::getCreatedAt).reversed();

        return open.stream()
                .filter(b -> groupWeights.getOrDefault(b.getSharedGroupId(), b.getWeightKg())
                        <= profile.getCapacityKg())
                .map(b -> {
                    BookingResponse response = BookingResponse.from(b);
                    if (hasLocation) {
                        response.setDistanceToPickupKm(HaversineUtil.distanceKm(
                                driverLat, driverLng, b.getPickupLat(), b.getPickupLng()));
                    }
                    return response;
                })
                .sorted(order)
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getMyActiveBookings() {
        return getMyAllBookings().stream()
                .filter(b -> b.getStatus() == BookingStatus.DRIVER_ASSIGNED
                        || b.getStatus() == BookingStatus.IN_TRANSIT)
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getMyAllBookings() {
        User driver = getCurrentDriver();
        return bookingRepository.findByDriver(driver, Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(this::toDriverResponse)
                .collect(Collectors.toList());
    }

    /** Accepts a booking. For a shared booking the driver takes the whole group. */
    @Transactional
    public BookingResponse acceptBooking(Long bookingId) {
        User driver = getCurrentDriver();
        Driver profile = getDriverProfile(driver);
        if (!profile.isAvailable()) {
            throw new IllegalStateException("Set yourself as available before accepting bookings");
        }

        List<Booking> load = bookingRepository.findSharedGroupId(bookingId)
                .filter(groupId -> !groupId.isBlank())
                .map(bookingRepository::findGroupForUpdate)
                .orElseGet(() -> List.of(findForUpdate(bookingId)));

        Booking requested = load.stream()
                .filter(b -> b.getId().equals(bookingId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
        if (!requested.isOpen()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Booking is no longer available");
        }

        List<Booking> open = load.stream().filter(Booking::isOpen).toList();
        double totalWeight = open.stream().mapToDouble(Booking::getWeightKg).sum();
        if (totalWeight > profile.getCapacityKg()) {
            throw new IllegalStateException("Booking weight exceeds your vehicle capacity");
        }

        for (Booking b : open) {
            b.setDriver(driver);
            b.setStatus(BookingStatus.DRIVER_ASSIGNED);
        }
        bookingRepository.saveAll(open);
        return toDriverResponse(requested);
    }

    @Transactional
    public BookingResponse updateStatus(Long bookingId, BookingStatus status) {
        User driver = getCurrentDriver();
        Booking booking = findForUpdate(bookingId);

        if (booking.getDriver() == null || !booking.getDriver().getId().equals(driver.getId())) {
            throw new IllegalStateException("You are not assigned to this booking");
        }

        // Only DRIVER_ASSIGNED -> IN_TRANSIT -> DELIVERED is allowed
        BookingStatus current = booking.getStatus();
        boolean validTransition =
                (current == BookingStatus.DRIVER_ASSIGNED && status == BookingStatus.IN_TRANSIT)
                        || (current == BookingStatus.IN_TRANSIT && status == BookingStatus.DELIVERED);
        if (!validTransition) {
            throw new IllegalArgumentException("Cannot change status from " + current + " to " + status);
        }

        booking.setStatus(status);

        if (status == BookingStatus.DELIVERED) {
            BigDecimal commission = PricingUtil.commission(booking.getPrice());
            booking.setAdminCommission(commission);
            booking.setDriverEarning(booking.getPrice().subtract(commission));
        }
        return toDriverResponse(bookingRepository.save(booking));
    }

    private Booking findForUpdate(Long bookingId) {
        return bookingRepository.findByIdForUpdate(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
    }

    private BookingResponse toDriverResponse(Booking booking) {
        BookingResponse resp = BookingResponse.from(booking);
        resp.setAdminCommission(booking.getAdminCommission());
        resp.setDriverEarning(booking.getDriverEarning());
        return resp;
    }

    private Driver getDriverProfile(User user) {
        if (user.getDriver() == null) {
            throw new IllegalStateException("Driver profile not found for current user");
        }
        return user.getDriver();
    }

    private User getCurrentDriver() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));
        if (user.getRole() != Role.DRIVER) {
            throw new IllegalStateException("Only drivers can do this");
        }
        return user;
    }
}
