package com.cargolink.util;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class PricingUtilTest {

    @Test
    void appliesRatesAndMinimumFare() {
        assertEquals(new BigDecimal("185.00"), PricingUtil.calculatePrice(10, 10, false));
        assertEquals(new BigDecimal("100.00"), PricingUtil.calculatePrice(0.1, 1, false));
    }

    @Test
    void sharedBookingsGetTwentyPercentOff() {
        assertEquals(new BigDecimal("148.00"), PricingUtil.calculatePrice(10, 10, true));
    }

    @Test
    void commissionIsRoundedToPaise() {
        assertEquals(new BigDecimal("14.02"), PricingUtil.commission(new BigDecimal("140.15")));
    }
}
