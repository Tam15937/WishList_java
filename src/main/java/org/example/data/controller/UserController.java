package org.example.data.controller;

import org.example.data.model.UserModel;
import org.example.data.repository.UserRepository;
import org.example.security.service.PasswordService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserRepository userRepository;
    private final PasswordService passwordService;

    public UserController(UserRepository userRepository, PasswordService passwordService) {
        this.userRepository = userRepository;
        this.passwordService = passwordService;
    }

    // получить свой профиль
    @GetMapping("/{id}")
    public UserModel getUserById(@PathVariable Long id, HttpServletRequest request) {
        Long currentUserId = (Long) request.getAttribute("userId");
        if (!id.equals(currentUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your profile");
        }
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // обновление своего профиля (имя и/или пароль)
    @PutMapping("/{id}")
    public UserModel updateUser(@PathVariable Long id,
                                @Valid @RequestBody UserModel userDetails,
                                HttpServletRequest request) {
        Long currentUserId = (Long) request.getAttribute("userId");
        if (!id.equals(currentUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your profile");
        }

        UserModel user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Если меняется имя, нужно обновить хеш
        if (userDetails.getName() != null && !userDetails.getName().equals(user.getName())) {
            String newNameHash = passwordService.hashUsername(userDetails.getName());

            // Проверяем, не занято ли новое имя
            if (userRepository.existsByNameHash(newNameHash)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "User with this name already exists");
            }

            user.setName(userDetails.getName());
            user.setNameHash(newNameHash);
        }

        // Если меняется пароль, хешируем его
        if (userDetails.getPasswordHash() != null) {
            user.setPasswordHash(passwordService.hashPassword(userDetails.getPasswordHash()));
        }

        return userRepository.save(user);
    }
}
