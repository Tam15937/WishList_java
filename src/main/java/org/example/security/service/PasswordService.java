package org.example.security.service;

import at.favre.lib.crypto.bcrypt.BCrypt;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class PasswordService {

    private final BCrypt.Hasher bcryptHasher = BCrypt.withDefaults();
    private final BCrypt.Verifyer bcryptVerifyer = BCrypt.verifyer();

    public String hashPassword(String plainPassword) {
        String hash = bcryptHasher.hashToString(12, plainPassword.toCharArray());

        return hash;
    }

    public boolean verifyPassword(String plainPassword, String hashedPassword) {
        BCrypt.Result result = bcryptVerifyer.verify(plainPassword.toCharArray(), hashedPassword);
        return result.verified;
    }

    public String hashUsername(String username) {
        // Используем SHA-256 для имени вместо BCrypt
        try {
            java.security.MessageDigest digest = java.security.MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(username.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            String result = hexString.toString();
            return result;
        } catch (Exception e) {
            throw new RuntimeException("Error hashing username", e);
        }
    }
}