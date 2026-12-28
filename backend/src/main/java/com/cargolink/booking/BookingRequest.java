package com.cargolink.booking;

import jakarta.validation.constraints.*;

public class BookingRequest {
    @NotNull(message = "Pickup latitude is required")
    @DecimalMin(value = "-90", message = "Pickup latitude is invalid")
    @DecimalMax(value = "90", message = "Pickup latitude is invalid")
    private Double pickupLat;

    @NotNull(message = "Pickup longitude is required")
    @DecimalMin(value = "-180", message = "Pickup longitude is invalid")
    @DecimalMax(value = "180", message = "Pickup longitude is invalid")
    private Double pickupLng;

    @NotBlank(message = "Pickup address is required")
    private String pickupAddress;

    @NotNull(message = "Drop latitude is required")
    @DecimalMin(value = "-90", message = "Drop latitude is invalid")
    @DecimalMax(value = "90", message = "Drop latitude is invalid")
    private Double dropLat;

    @NotNull(message = "Drop longitude is required")
    @DecimalMin(value = "-180", message = "Drop longitude is invalid")
    @DecimalMax(value = "180", message = "Drop longitude is invalid")
    private Double dropLng;

    @NotBlank(message = "Drop address is required")
    private String dropAddress;

    @NotNull(message = "Goods type is required")
    private GoodsType goodsType;

    @NotNull(message = "Weight is required")
    @DecimalMin(value = "0.1", message = "Weight must be at least 0.1 kg")
    @DecimalMax(value = "10000", message = "Weight cannot exceed 10,000 kg")
    private Double weightKg;

    @NotNull(message = "Booking type is required")
    private BookingType bookingType;

    public Double getPickupLat() {
        return pickupLat;
    }

    public void setPickupLat(Double pickupLat) {
        this.pickupLat = pickupLat;
    }

    public Double getPickupLng() {
        return pickupLng;
    }

    public void setPickupLng(Double pickupLng) {
        this.pickupLng = pickupLng;
    }

    public String getPickupAddress() {
        return pickupAddress;
    }

    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }

    public Double getDropLat() {
        return dropLat;
    }

    public void setDropLat(Double dropLat) {
        this.dropLat = dropLat;
    }

    public Double getDropLng() {
        return dropLng;
    }

    public void setDropLng(Double dropLng) {
        this.dropLng = dropLng;
    }

    public String getDropAddress() {
        return dropAddress;
    }

    public void setDropAddress(String dropAddress) {
        this.dropAddress = dropAddress;
    }

    public GoodsType getGoodsType() {
        return goodsType;
    }

    public void setGoodsType(GoodsType goodsType) {
        this.goodsType = goodsType;
    }

    public Double getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(Double weightKg) {
        this.weightKg = weightKg;
    }

    public BookingType getBookingType() {
        return bookingType;
    }

    public void setBookingType(BookingType bookingType) {
        this.bookingType = bookingType;
    }
}

