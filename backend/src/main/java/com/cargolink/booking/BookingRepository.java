package com.cargolink.booking;

import com.cargolink.user.User;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUser(User user, Sort sort);

    List<Booking> findByDriver(User driver, Sort sort);

    @Query("SELECT b FROM Booking b " +
            "WHERE b.bookingType = com.cargolink.booking.BookingType.SHARED " +
            "AND b.status = com.cargolink.booking.BookingStatus.BOOKED " +
            "AND b.driver IS NULL " +
            "AND ABS(b.pickupLat - :pickupLat) <= :delta " +
            "AND ABS(b.pickupLng - :pickupLng) <= :delta " +
            "AND ABS(b.dropLat - :dropLat) <= :delta " +
            "AND ABS(b.dropLng - :dropLng) <= :delta")
    List<Booking> findSharedMatches(@Param("pickupLat") double pickupLat,
                                    @Param("pickupLng") double pickupLng,
                                    @Param("dropLat") double dropLat,
                                    @Param("dropLng") double dropLng,
                                    @Param("delta") double delta);
}

