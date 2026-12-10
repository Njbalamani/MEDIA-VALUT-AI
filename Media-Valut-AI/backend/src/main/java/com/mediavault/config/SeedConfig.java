package com.mediavault.config;
import com.mediavault.model.*;
import com.mediavault.repo.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SeedConfig {
    @Bean CommandLineRunner seed(UserRepository users, PasswordEncoder encoder) {
        return args -> {
            if (!users.existsByEmail("admin@mediavault.ai")) {
                users.save(User.builder().email("admin@mediavault.ai").fullName("Admin User")
                        .passwordHash(encoder.encode("Admin@123")).role(Role.ADMIN).build());
            }
            if (!users.existsByEmail("creator@mediavault.ai")) {
                users.save(User.builder().email("creator@mediavault.ai").fullName("Ari Creator")
                        .passwordHash(encoder.encode("Creator@123")).role(Role.CREATOR).build());
            }
        };
    }
}
