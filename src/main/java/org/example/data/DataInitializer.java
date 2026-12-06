package org.example.data;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.example.data.model.ListItemModel;
import org.example.data.model.ListModel;
import org.example.data.model.UserModel;
import org.example.data.repository.ListItemRepository;
import org.example.data.repository.ListRepository;
import org.example.data.repository.UserRepository;

import org.example.security.service.PasswordService;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
@ConditionalOnProperty(name = "app.init-data", havingValue = "true", matchIfMissing = false)
@Slf4j
public class DataInitializer {

    private final UserRepository userRepository;
    private final ListRepository listRepository;
    private final ListItemRepository itemRepository;
    private final PasswordService passwordService;

    public DataInitializer(UserRepository userRepository,
                           ListRepository listRepository,
                           ListItemRepository itemRepository,
                           PasswordService passwordService) {
        this.userRepository = userRepository;
        this.listRepository = listRepository;
        this.itemRepository = itemRepository;
        this.passwordService = passwordService;
    }

    @PostConstruct
    @Transactional
    public void init() {
        // Если admin уже есть, данные созданы при прошлом старте — volume пережил рестарт
        if (userRepository.existsByNameHash(passwordService.hashUsername("admin"))) {
            return;
        }

        log.info("Creating admin user: admin");

        UserModel admin = new UserModel();
        admin.setName("admin");

        // Хешируем пароль (BCrypt) и имя (SHA-256)
        admin.setPasswordHash(passwordService.hashPassword("admin"));
        admin.setNameHash(passwordService.hashUsername("admin"));

        // Генерируем начальный токен
        admin.setAuthToken(generateInitialToken());
        admin.setTokenExpiry(LocalDateTime.now().plusYears(1));
        admin.setLastLogin(LocalDateTime.now());
        admin.setActive(false);

        UserModel savedAdmin = userRepository.save(admin);
        log.info("Admin user saved with id {}", savedAdmin.getId());

        // Создаем тестовые списки и элементы
        for (int i = 0; i < 2; i++) {
            ListModel list = new ListModel();
            list.setName(String.format("admin_list_%d", i));
            list.setUser(admin);
            listRepository.save(list);

            for (int j = 0; j < 10; j++) {
                ListItemModel item = new ListItemModel();
                item.setName(String.format("admin_item_%d", j));
                item.setList(list);
                boolean taken = (j % 4) < 2; // первые два не взяты, следующие два взяты и т.д.
                item.setTaken(taken);
                if (taken) {
                    item.setTakenByUser(admin);
                } else {
                    item.setTakenByUser(null);
                }
                itemRepository.save(item);
            }
        }

        // Дополнительно можно создать тестовых пользователей
        createTestUser("user1", "password123");
        createTestUser("user2", "password456");
    }


    private void createTestUser(String username, String password) {
        if (userRepository.existsByNameHash(passwordService.hashUsername(username))) {
            return; // Пользователь уже существует
        }

        UserModel user = new UserModel();
        user.setName(username);

        String hashedPassword = passwordService.hashPassword(password);
        user.setPasswordHash(hashedPassword);

        String nameHash = passwordService.hashUsername(username);
        user.setNameHash(nameHash);

        user.setAuthToken(generateInitialToken());
        user.setTokenExpiry(LocalDateTime.now().plusYears(1));
        user.setLastLogin(LocalDateTime.now());
        user.setActive(false);

        userRepository.save(user);

        // Создаем тестовый список для пользователя
        ListModel list = new ListModel();
        list.setName(username + "_wishlist");
        list.setUser(user);
        listRepository.save(list);

        // Добавляем несколько элементов
        for (int i = 0; i < 5; i++) {
            ListItemModel item = new ListItemModel();
            item.setName(String.format("%s_item_%d", username, i));
            item.setList(list);
            item.setTaken(i % 2 == 0); // Каждый второй взят
            if (item.isTaken()) {
                item.setTakenByUser(user);
            }
            itemRepository.save(item);
        }
    }

    private String generateInitialToken() {
        return "init-token-" + System.currentTimeMillis() + "-" + Math.random();
    }
}