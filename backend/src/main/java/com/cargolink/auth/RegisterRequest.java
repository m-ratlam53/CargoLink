package com.cargolink.auth;



import com.cargolink.driver.VehicleType;

import com.cargolink.user.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;



public class RegisterRequest {

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name must be at most 100 characters")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email address")
    @Size(max = 150, message = "Email must be at most 150 characters")
    private String email;

    // BCrypt only uses the first 72 bytes
    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters")
    private String password;

    private Role role;

    private String phone;



    // Driver-specific fields

    private VehicleType vehicleType;

    private Integer capacityKg;



    public String getName() {

        return name;

    }



    public void setName(String name) {

        this.name = name;

    }



    public String getEmail() {

        return email;

    }



    public void setEmail(String email) {

        this.email = email;

    }



    public String getPassword() {

        return password;

    }



    public void setPassword(String password) {

        this.password = password;

    }



    public Role getRole() {

        return role;

    }



    public void setRole(Role role) {

        this.role = role;

    }



    public String getPhone() {

        return phone;

    }



    public void setPhone(String phone) {

        this.phone = phone;

    }



    public VehicleType getVehicleType() {

        return vehicleType;

    }



    public void setVehicleType(VehicleType vehicleType) {

        this.vehicleType = vehicleType;

    }



    public Integer getCapacityKg() {

        return capacityKg;

    }



    public void setCapacityKg(Integer capacityKg) {

        this.capacityKg = capacityKg;

    }

}


