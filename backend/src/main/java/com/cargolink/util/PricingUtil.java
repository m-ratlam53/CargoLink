package com.cargolink.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class PricingUtil {

    /** Shared bookings pay this fraction of the normal price. Change here to adjust the discount. */
    private static final BigDecimal SHARED_PRICE_FACTOR = new BigDecimal("0.80");

    private static final BigDecimal COMMISSION_RATE = new BigDecimal("0.10");

    private PricingUtil() {
    }

    public static BigDecimal calculatePrice(double distanceKm, double weightKg, boolean shared) {
        // Base fare: ₹50, distance rate: ₹12 per km, weight rate: ₹1.5 per kg, minimum fare ₹100
        double price = Math.max(100.0, 50.0 + (distanceKm * 12.0) + (weightKg * 1.5));
        BigDecimal full = BigDecimal.valueOf(price);
        return (shared ? full.multiply(SHARED_PRICE_FACTOR) : full).setScale(2, RoundingMode.HALF_UP);
    }

    /** Platform share. The driver earns price minus this, so the two always add up to the price. */
    public static BigDecimal commission(BigDecimal price) {
        return price.multiply(COMMISSION_RATE).setScale(2, RoundingMode.HALF_UP);
    }
}
