package com.mediavault.dto;
import com.mediavault.model.Role;
import jakarta.validation.constraints.*;
public class AuthDtos {
    public record RegisterRequest(@Email @NotBlank String email, @NotBlank @Size(min=6) String password, @NotBlank String fullName, Role role) {}
    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}
    public record AuthResponse(String token, Long id, String email, String fullName, String role) {}
    public record UserProfile(Long id, String email, String fullName, String role) {}
}
