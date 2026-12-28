package com.cargolink.booking;

import com.cargolink.driver.VehicleType;

import java.math.BigDecimal;
import java.time.Instant;

public class BookingResponse {
    private Long id;
    private String pickupAddress;
    private String dropAddress;
    private double pickupLat;
    private double pickupLng;
    private double dropLat;
    private double dropLng;
    private GoodsType goodsType;
    private double weightKg;
    private double distanceKm;
    private BigDecimal price;
    private VehicleType vehicleType;
    private BookingType bookingType;
    private BookingStatus status;
    private String sharedGroupId;
    private BigDecimal adminCommission;
    private BigDecimal driverEarning;
    private String customerName;
    private String driverName;
    private String customerPhone;
    private String driverPhone;
    private Instant createdAt;
    private Instant updatedAt;
    /** Only set in the driver's list of available bookings. */
    private Double distanceToPickupKm;

    /** Everything both customer and driver may see. Phones are shared once a driver is assigned. */
    public static BookingResponse from(Booking booking) {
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
        if (booking.getDriver() != null) {
            resp.setDriverName(booking.getDriver().getName());
            resp.setCustomerPhone(booking.getUser().getPhone());
            resp.setDriverPhone(booking.getDriver().getPhone());
        }
        resp.setCreatedAt(booking.getCreatedAt());
        resp.setUpdatedAt(booking.getUpdatedAt());
        return resp;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Double getDistanceToPickupKm() {
        return distanceToPickupKm;
    }

    public void setDistanceToPickupKm(Double distanceToPickupKm) {
        this.distanceToPickupKm = distanceToPickupKm;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPickupAddress() {
        return pickupAddress;
    }

    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }

    public String getDropAddress() {
        return dropAddress;
    }

    public void setDropAddress(String dropAddress) {
        this.dropAddress = dropAddress;
    }

    public double getPickupLat() {
        return pickupLat;
    }

    public void setPickupLat(double pickupLat) {
        this.pickupLat = pickupLat;
    }

    public double getPickupLng() {
        return pickupLng;
    }

    public void setPickupLng(double pickupLng) {
        this.pickupLng = pickupLng;
    }

    public double getDropLat() {
        return dropLat;
    }

    public void setDropLat(double dropLat) {
        this.dropLat = dropLat;
    }

    public double getDropLng() {
        return dropLng;
    }

    public void setDropLng(double dropLng) {
        this.dropLng = dropLng;
    }

    public GoodsType getGoodsType() {
        return goodsType;
    }

    public void setGoodsType(GoodsType goodsType) {
        this.goodsType = goodsType;
    }

    public double getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(double weightKg) {
        this.weightKg = weightKg;
    }

    public double getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(double distanceKm) {
        this.distanceKm = distanceKm;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public VehicleType getVehicleType() {
        return vehicleType;
    }

    public void setVehicleType(VehicleType vehicleType) {
        this.vehicleType = vehicleType;
    }

    public BookingType getBookingType() {
        return bookingType;
    }

    public void setBookingType(BookingType bookingType) {
        this.bookingType = bookingType;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public void setStatus(BookingStatus status) {
        this.status = status;
    }

    public String getSharedGroupId() {
        return sharedGroupId;
    }

    public void setSharedGroupId(String sharedGroupId) {
        this.sharedGroupId = sharedGroupId;
    }

    public BigDecimal getAdminCommission() {
        return adminCommission;
    }

    public void setAdminCommission(BigDecimal adminCommission) {
        this.adminCommission = adminCommission;
    }

    public BigDecimal getDriverEarning() {
        return driverEarning;
    }

    public void setDriverEarning(BigDecimal driverEarning) {
        this.driverEarning = driverEarning;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getDriverName() {
        return driverName;
    }

    public void setDriverName(String driverName) {
        this.driverName = driverName;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public void setCustomerPhone(String customerPhone) {
        this.customerPhone = customerPhone;
    }

    public String getDriverPhone() {
        return driverPhone;
    }

    public void setDriverPhone(String driverPhone) {
        this.driverPhone = driverPhone;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}

