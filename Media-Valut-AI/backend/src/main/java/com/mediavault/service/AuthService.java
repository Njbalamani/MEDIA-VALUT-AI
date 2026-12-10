package com.mediavault.service;
import com.mediavault.dto.AuthDtos.*;
import com.mediavault.model.*;
import com.mediavault.repo.UserRepository;
import com.mediavault.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@Service
public class AuthService {
    private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt; private final AuditService audit;
    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt, AuditService audit) { this.users=users; this.encoder=encoder; this.jwt=jwt; this.audit=audit; }
    public AuthResponse register(RegisterRequest r) {
        if (users.existsByEmail(r.email())) throw new ResponseStatusException(CONFLICT, "Email already registered");
        Role role = r.role()==null ? Role.CREATOR : r.role();
        if (role == Role.ADMIN) role = Role.CREATOR; // prevent public admin escalation
        User u = users.save(User.builder().email(r.email().toLowerCase()).fullName(r.fullName()).passwordHash(encoder.encode(r.password())).role(role).build());
        audit.log(u.getEmail(), "REGISTER", "User registered");
        return new AuthResponse(jwt.generate(u.getEmail(), u.getRole().name()), u.getId(), u.getEmail(), u.getFullName(), u.getRole().name());
    }
    public AuthResponse login(LoginRequest r) {
        User u = users.findByEmail(r.email().toLowerCase()).orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "Invalid credentials"));
        if (!encoder.matches(r.password(), u.getPasswordHash())) throw new ResponseStatusException(UNAUTHORIZED, "Invalid credentials");
        audit.log(u.getEmail(), "LOGIN", "User logged in");
        return new AuthResponse(jwt.generate(u.getEmail(), u.getRole().name()), u.getId(), u.getEmail(), u.getFullName(), u.getRole().name());
    }
    public User getByEmail(String email) { return users.findByEmail(email).orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "User not found")); }
}
