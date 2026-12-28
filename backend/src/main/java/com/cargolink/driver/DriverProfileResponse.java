package com.cargolink.driver;

public record DriverProfileResponse(VehicleType vehicleType, int capacityKg, boolean available) {

    static DriverProfileResponse from(Driver driver) {
        return new DriverProfileResponse(driver.getVehicleType(), driver.getCapacityKg(), driver.isAvailable());
    }
}
