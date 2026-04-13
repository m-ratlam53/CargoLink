package com.cargolink.booking;

import com.cargolink.driver.VehicleType;
import com.cargolink.user.Role;
import com.cargolink.user.User;
import com.cargolink.user.UserRepository;
import com.cargolink.util.HaversineUtil;
import com.cargolink.util.PricingUtil;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class BookingService {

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

        double distanceKm = HaversineUtil.distanceKm(
                request.getPickupLat(),
                request.getPickupLng(),
                request.getDropLat(),
                request.getDropLng());

        VehicleType vehicleType = recommendVehicle(request.getWeightKg());
        BigDecimal price = PricingUtil.calculatePrice(distanceKm, request.getWeightKg());

        Booking booking = new Booking();
        booking.setUser(customer);
        booking.setPickupLat(request.getPickupLat());
        booking.setPickupLng(request.getPickupLng());
        booking.setPickupAddress(request.getPickupAddress());
        booking.setDropLat(request.getDropLat());
        booking.setDropLng(request.getDropLng());
        booking.setDropAddress(request.getDropAddress());
        booking.setGoodsType(request.getGoodsType());
        booking.setWeightKg(request.getWeightKg());
        booking.setDistanceKm(distanceKm);
        booking.setPrice(price);
        booking.setVehicleType(vehicleType);
        booking.setBookingType(request.getBookingType());
        booking.setStatus(BookingStatus.BOOKED);

        if (request.getBookingType() == BookingType.SHARED) {
            applySharedMatching(booking);
        }

        Booking saved = bookingRepository.save(booking);
        return toResponse(saved);
    }

    public BookingResponse estimateBooking(BookingRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Request body cannot be null");
        }
        
        // Basic validation to prevent NPEs in primitive calculations
        if (request.getGoodsType() == null) request.setGoodsType(GoodsType.OTHER);
        if (request.getBookingType() == null) request.setBookingType(BookingType.FULL);
        
        try {
            // This method is intentionally "side-effect free" (no DB writes).
            double distanceKm = HaversineUtil.distanceKm(
                    request.getPickupLat(),
                    request.getPickupLng(),
                    request.getDropLat(),
                    request.getDropLng());

            VehicleType vehicleType = recommendVehicle(request.getWeightKg());
            BigDecimal basePrice = PricingUtil.calculatePrice(distanceKm, request.getWeightKg());

            BigDecimal estimatedPrice = basePrice;
            String sharedGroupId = null;

            if (request.getBookingType() == BookingType.SHARED) {
                double delta = 0.02; // ~2km rough bounding box depending on latitude
                List<Booking> candidates = bookingRepository.findSharedMatches(
                        request.getPickupLat(),
                        request.getPickupLng(),
                        request.getDropLat(),
                        request.getDropLng(),
                        delta);

                if (candidates != null && !candidates.isEmpty()) {
                    BigDecimal sumOfBasePrices = basePrice; // Start with the new booking's base price

                    for (Booking candidate : candidates) {
                        double candidateDistanceKm = HaversineUtil.distanceKm(
                                candidate.getPickupLat(), candidate.getPickupLng(),
                                candidate.getDropLat(), candidate.getDropLng());
                        BigDecimal candidateBasePrice = PricingUtil.calculatePrice(candidateDistanceKm, candidate.getWeightKg());
                        sumOfBasePrices = sumOfBasePrices.add(candidateBasePrice);
                    }

                    int groupSize = candidates.size() + 1; // New booking + all candidates
                    estimatedPrice = sumOfBasePrices.divide(
                            BigDecimal.valueOf(groupSize), 2, RoundingMode.HALF_UP);
                    
                    // For sharedGroupId, we can still use the first candidate's group ID if it exists
                    // or indicate that a new group would be formed.
                    Booking first = candidates.get(0);
                    sharedGroupId = first.getSharedGroupId() != null && !first.getSharedGroupId().isBlank()
                                    ? first.getSharedGroupId()
                                    : "NEW_GROUP_ESTIMATE"; // Placeholder for estimate
                }
            }

            BookingResponse resp = new BookingResponse();
            resp.setPickupAddress(request.getPickupAddress() != null ? request.getPickupAddress() : "Unknown");
            resp.setDropAddress(request.getDropAddress() != null ? request.getDropAddress() : "Unknown");
            resp.setPickupLat(request.getPickupLat());
            resp.setPickupLng(request.getPickupLng());
            resp.setDropLat(request.getDropLat());
            resp.setDropLng(request.getDropLng());
            resp.setGoodsType(request.getGoodsType());
            resp.setWeightKg(request.getWeightKg());
            resp.setDistanceKm(distanceKm);
            resp.setPrice(estimatedPrice);
            resp.setVehicleType(vehicleType);
            resp.setBookingType(request.getBookingType());
            resp.setStatus(BookingStatus.BOOKED);
            resp.setSharedGroupId(sharedGroupId);
            return resp;
        } catch (Exception e) {
            // Log the full error to the console for the developer
            System.err.println("ESTIMATION ERROR DETAILS:");
            e.printStackTrace();
            
            // Re-throw with a detailed message that our GlobalExceptionHandler will now catch and return to the UI
            throw new RuntimeException("Estimation logic failed: " + e.getClass().getSimpleName() + " - " + e.getMessage());
        }
    }

    public List<BookingResponse> getMyBookings() {
        User customer = getCurrentUser();
        List<Booking> bookings = bookingRepository.findByUser(customer, Sort.by(Sort.Direction.DESC, "createdAt"));
        return bookings.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public BookingResponse getBookingForTracking(Long id) {
        User user = getCurrentUser();
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

        if (user.getRole() == Role.CUSTOMER && !booking.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("You can only view your own bookings");
        }

        if (user.getRole() == Role.DRIVER && (booking.getDriver() == null ||
                !booking.getDriver().getId().equals(user.getId()))) {
            throw new IllegalStateException("You can only view your assigned bookings");
        }

        return toResponse(booking);
    }

    private void applySharedMatching(Booking newBooking) {
        double delta = 0.02; // ~2km rough bounding box depending on latitude
        List<Booking> candidates = bookingRepository.findSharedMatches(
                newBooking.getPickupLat(),
                newBooking.getPickupLng(),
                newBooking.getDropLat(),
                newBooking.getDropLng(),
                delta);

        if (!candidates.isEmpty()) {
            Booking first = candidates.get(0);
            String groupId = first.getSharedGroupId();
            boolean groupIdWasNew = groupId == null || groupId.isBlank();

            if (groupIdWasNew) {
                groupId = generateSharedGroupId();
                // Ensure the whole candidate set shares the same group id immediately
                // (not only the first candidate).
                for (Booking b : candidates) {
                    b.setSharedGroupId(groupId);
                }
            }

            // The new booking joins the group and should get a per-head price.
            newBooking.setSharedGroupId(groupId);
            newBooking.setStatus(BookingStatus.MATCHED);

            final String finalGroupId = groupId;
            List<Booking> groupBookings = groupIdWasNew
                    ? candidates
                    : bookingRepository.findAll().stream()
                    .filter(b -> finalGroupId.equals(b.getSharedGroupId()))
                    .collect(Collectors.toList());

            // Mark existing candidates as matched (already-matched bookings remain unchanged).
            for (Booking b : groupBookings) {
                b.setStatus(BookingStatus.MATCHED);
            }

            BigDecimal totalGroupPrice = groupBookings.stream()
                    .map(b -> b.getPrice() != null ? b.getPrice() : BigDecimal.ZERO)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .add(newBooking.getPrice()); // include the new booking's base price
            int groupSize = groupBookings.size() + 1;
            BigDecimal perHeadPrice = totalGroupPrice
                    .divide(BigDecimal.valueOf(groupSize), 2, RoundingMode.HALF_UP);

            for (Booking b : groupBookings) {
                b.setPrice(perHeadPrice);
            }
            // Explicitly save all updated group bookings to ensure persistence
            bookingRepository.saveAll(groupBookings);
            newBooking.setPrice(perHeadPrice);
        } else {
            newBooking.setSharedGroupId(generateSharedGroupId());
            newBooking.setStatus(BookingStatus.BOOKED);
        }
    }

    private String generateSharedGroupId() {
        return UUID.randomUUID().toString().substring(0, 8);
    }

    private VehicleType recommendVehicle(double weightKg) {
        if (weightKg <= 50.0) {
            return VehicleType.BIKE;
        } else if (weightKg <= 500.0) {
            return VehicleType.MINI_TRUCK;
        } else {
            return VehicleType.PICKUP_TRUCK;
        }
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
