package com.cargolink.booking;

import com.cargolink.driver.VehicleType;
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

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class BookingService {

    /** ~2km rough bounding box depending on latitude. */
    private static final double MATCH_DELTA = 0.02;

    /** Combined weight limit for a shared group, so that it still fits one mini truck. */
    private static final double MAX_GROUP_WEIGHT_KG = 500.0;

    private static final int MAX_ADDRESS_LENGTH = 255;

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    public BookingService(BookingRepository bookingRepository, UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BookingResponse createBooking(BookingRequest request) {
        User customer = getCurrentUser();
        if (customer.getRole() != Role.CUSTOMER) {
            throw new IllegalStateException("Only customers can create bookings");
        }

        Booking booking = quote(request);
        booking.setUser(customer);
        if (booking.getBookingType() == BookingType.SHARED) {
            joinOrStartGroup(booking);
        }
        return BookingResponse.from(bookingRepository.save(booking));
    }

    /** Same calculation as {@link #createBooking}, without saving, so the quote is always the final price. */
    public BookingResponse estimateBooking(BookingRequest request) {
        Booking booking = quote(request);
        booking.setUser(getCurrentUser());
        return BookingResponse.from(booking);
    }

    public List<BookingResponse> getMyBookings() {
        User customer = getCurrentUser();
        return bookingRepository.findByUser(customer, Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(BookingResponse::from)
                .collect(Collectors.toList());
    }

    public BookingResponse getBookingForTracking(Long id) {
        User user = getCurrentUser();
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

        if (user.getRole() == Role.CUSTOMER && !booking.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("You can only view your own bookings");
        }

        if (user.getRole() == Role.DRIVER && (booking.getDriver() == null ||
                !booking.getDriver().getId().equals(user.getId()))) {
            throw new IllegalStateException("You can only view your assigned bookings");
        }

        return BookingResponse.from(booking);
    }

    private Booking quote(BookingRequest request) {
        double distanceKm = HaversineUtil.distanceKm(
                request.getPickupLat(),
                request.getPickupLng(),
                request.getDropLat(),
                request.getDropLng());
        if (distanceKm < 0.01) {
            throw new IllegalArgumentException("Pickup and drop must be different places");
        }

        Booking booking = new Booking();
        booking.setPickupLat(request.getPickupLat());
        booking.setPickupLng(request.getPickupLng());
        booking.setPickupAddress(fitAddress(request.getPickupAddress()));
        booking.setDropLat(request.getDropLat());
        booking.setDropLng(request.getDropLng());
        booking.setDropAddress(fitAddress(request.getDropAddress()));
        booking.setGoodsType(request.getGoodsType());
        booking.setWeightKg(request.getWeightKg());
        booking.setDistanceKm(distanceKm);
        booking.setPrice(PricingUtil.calculatePrice(
                distanceKm, request.getWeightKg(), request.getBookingType() == BookingType.SHARED));
        booking.setVehicleType(recommendVehicle(request.getWeightKg()));
        booking.setBookingType(request.getBookingType());
        booking.setStatus(BookingStatus.BOOKED);
        return booking;
    }

    /** Matching only decides who travels together. It never changes anyone's price. */
    private void joinOrStartGroup(Booking newBooking) {
        List<String> groupIds = bookingRepository.findNearbyOpenGroups(
                newBooking.getPickupLat(),
                newBooking.getPickupLng(),
                newBooking.getDropLat(),
                newBooking.getDropLng(),
                MATCH_DELTA);

        for (String groupId : groupIds) {
            // Lock the group, then check again: a driver may have accepted it in the meantime.
            List<Booking> group = bookingRepository.findGroupForUpdate(groupId);
            double totalWeight = newBooking.getWeightKg()
                    + group.stream().mapToDouble(Booking::getWeightKg).sum();
            boolean canJoin = totalWeight <= MAX_GROUP_WEIGHT_KG
                    && group.stream().allMatch(b -> b.isOpen() && isSameRoute(b, newBooking));
            if (!canJoin) {
                continue;
            }

            VehicleType vehicleType = recommendVehicle(totalWeight);
            for (Booking b : group) {
                b.setStatus(BookingStatus.MATCHED);
                b.setVehicleType(vehicleType);
            }
            newBooking.setSharedGroupId(groupId);
            newBooking.setStatus(BookingStatus.MATCHED);
            newBooking.setVehicleType(vehicleType);
            return;
        }

        newBooking.setSharedGroupId(UUID.randomUUID().toString().substring(0, 8));
    }

    private static boolean isSameRoute(Booking a, Booking b) {
        return Math.abs(a.getPickupLat() - b.getPickupLat()) <= MATCH_DELTA
                && Math.abs(a.getPickupLng() - b.getPickupLng()) <= MATCH_DELTA
                && Math.abs(a.getDropLat() - b.getDropLat()) <= MATCH_DELTA
                && Math.abs(a.getDropLng() - b.getDropLng()) <= MATCH_DELTA;
    }

    private static String fitAddress(String address) {
        String trimmed = address.trim();
        return trimmed.length() <= MAX_ADDRESS_LENGTH ? trimmed : trimmed.substring(0, MAX_ADDRESS_LENGTH);
    }

    private static VehicleType recommendVehicle(double weightKg) {
        if (weightKg <= 50.0) {
            return VehicleType.BIKE;
        } else if (weightKg <= 500.0) {
            return VehicleType.MINI_TRUCK;
        } else {
            return VehicleType.PICKUP_TRUCK;
        }
    }

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));
    }
}
