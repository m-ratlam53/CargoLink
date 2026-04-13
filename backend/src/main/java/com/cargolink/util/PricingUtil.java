package com.cargolink.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class PricingUtil {

    private PricingUtil() {
    }

    public static BigDecimal calculatePrice(double distanceKm, double weightKg) {
        // Base fare: ₹50
        // Distance rate: ₹12 per km
        // Weight rate: ₹1.5 per kg
        double price = 50.0 + (distanceKm * 12.0) + (weightKg * 1.5);
        
        // Minimum fare ₹100
        if (price < 100.0) price = 100.0;
        
        return BigDecimal.valueOf(price).setScale(2, RoundingMode.HALF_UP);
    }
}

