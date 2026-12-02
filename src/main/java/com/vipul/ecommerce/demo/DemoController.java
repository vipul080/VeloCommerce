package com.vipul.ecommerce.demo;

import com.vipul.ecommerce.dto.LoginResponse;
import com.vipul.ecommerce.entity.User;
import com.vipul.ecommerce.exception.UserNotFoundException;
import com.vipul.ecommerce.repository.UserRepository;
import com.vipul.ecommerce.service.JwtService;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * One-click sign-in to the shared demo customer account, so visitors can try
 * the shop without registering. Exists only when app.demo.enabled=true.
 */
@RestController
@RequestMapping("/api/users")
@ConditionalOnProperty(name = "app.demo.enabled", havingValue = "true")
public class DemoController {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    public DemoController(UserRepository userRepository, JwtService jwtService) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    @PostMapping("/demo-login")
    public ResponseEntity<LoginResponse> demoLogin() {
        User user = userRepository.findByEmail(DemoDataSeeder.DEMO_EMAIL)
                .orElseThrow(() -> new UserNotFoundException("Demo user not found"));

        String token = jwtService.generateTokens(user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(new LoginResponse(token));
    }
}
