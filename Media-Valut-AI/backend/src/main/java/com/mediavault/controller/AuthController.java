package com.mediavault.controller;
import com.mediavault.dto.AuthDtos.*;
import com.mediavault.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController @RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    public AuthController(AuthService auth) { this.auth = auth; }
    @PostMapping("/register") public AuthResponse register(@Valid @RequestBody RegisterRequest r) { return auth.register(r); }
    @PostMapping("/login") public AuthResponse login(@Valid @RequestBody LoginRequest r) { return auth.login(r); }
    @GetMapping("/me") public UserProfile me(Authentication a) { var u = auth.getByEmail(a.getName()); return new UserProfile(u.getId(), u.getEmail(), u.getFullName(), u.getRole().name()); }
    @GetMapping("/ping") public Map<String,String> ping(){ return Map.of("status","ok"); }
}
