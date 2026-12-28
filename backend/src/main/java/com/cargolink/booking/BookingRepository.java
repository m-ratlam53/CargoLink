package com.cargolink.booking;

import com.cargolink.user.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    /** Loads a booking with a row lock, so concurrent driver updates run one at a time. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.id = :id")
    Optional<Booking> findByIdForUpdate(@Param("id") Long id);

    List<Booking> findByUser(User user, Sort sort);

    List<Booking> findByDriver(User driver, Sort sort);

    @Query("SELECT b FROM Booking b WHERE b.driver IS NULL AND b.status IN " +
            "(com.cargolink.booking.BookingStatus.BOOKED, com.cargolink.booking.BookingStatus.MATCHED)")
    List<Booking> findOpenBookings();

    /** Read on its own, without loading the booking, so the group can then be locked fresh. */
    @Query("SELECT b.sharedGroupId FROM Booking b WHERE b.id = :id")
    Optional<String> findSharedGroupId(@Param("id") Long id);

    /** Loads every booking of a shared group with row locks, always in the same order. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.sharedGroupId = :groupId ORDER BY b.id")
    List<Booking> findGroupForUpdate(@Param("groupId") String groupId);

    /** Groups with an open booking on a similar route, oldest first. */
    @Query("SELECT b.sharedGroupId FROM Booking b " +
            "WHERE b.bookingType = com.cargolink.booking.BookingType.SHARED " +
            "AND b.status IN (com.cargolink.booking.BookingStatus.BOOKED, com.cargolink.booking.BookingStatus.MATCHED) " +
            "AND b.driver IS NULL " +
            "AND b.sharedGroupId IS NOT NULL " +
            "AND ABS(b.pickupLat - :pickupLat) <= :delta " +
            "AND ABS(b.pickupLng - :pickupLng) <= :delta " +
            "AND ABS(b.dropLat - :dropLat) <= :delta " +
            "AND ABS(b.dropLng - :dropLng) <= :delta " +
            "GROUP BY b.sharedGroupId ORDER BY MIN(b.id)")
    List<String> findNearbyOpenGroups(@Param("pickupLat") double pickupLat,
                                      @Param("pickupLng") double pickupLng,
                                      @Param("dropLat") double dropLat,
                                      @Param("dropLng") double dropLng,
                                      @Param("delta") double delta);
}
