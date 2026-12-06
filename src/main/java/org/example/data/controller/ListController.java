package org.example.data.controller;

import org.example.data.model.ListItemModel;
import org.example.data.model.ListModel;
import org.example.data.model.UserModel;
import org.example.data.repository.ListItemRepository;
import org.example.data.repository.ListRepository;
import jakarta.validation.Valid;
import org.example.data.repository.UserRepository;
import org.example.data.service.WishlistService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;

@RestController
@RequestMapping("/lists")
public class ListController {

    private final ListItemRepository itemRepository;
    private final ListRepository listRepository;
    private final WishlistService wishlistService;
    private final UserRepository userRepository;

    public ListController(ListRepository listRepository, ListItemRepository itemRepository,
                          WishlistService wishlistService, UserRepository userRepository) {
        this.listRepository = listRepository;
        this.itemRepository = itemRepository;
        this.wishlistService = wishlistService;
        this.userRepository = userRepository;
    }


    // получить все листы
    @GetMapping
    public List<ListModel> getAllLists() {
        return listRepository.findAll();
    }

    // создать лист
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ListModel createList(@Valid @RequestBody ListModel listModel, HttpServletRequest request) {
        Long currentUserId = (Long) request.getAttribute("userId");
        UserModel owner = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        listModel.setUser(owner); // владелец — только текущий пользователь
        return listRepository.save(listModel);
    }


    // удалить лист
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteList(@PathVariable Long id, HttpServletRequest request) {
        Long currentUserId = (Long) request.getAttribute("userId");

        ListModel list = listRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("List not found"));

        if (!list.getUser().getId().equals(currentUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not the owner of this list");
        }

        listRepository.deleteById(id);
    }


    @PutMapping("/{id}")
    public ListModel updateList(@PathVariable Long id,
                                @Valid @RequestBody ListModel incomingList,
                                HttpServletRequest request) {

        Long currentUserId = (Long) request.getAttribute("userId");

        ListModel existingList = listRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("List not found"));

        if (!existingList.getUser().getId().equals(currentUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not the owner of this list");
        }

        // Обновляем простые поля списка (например, имя)
        existingList.setName(incomingList.getName());
        // Сохраняем изменения списка (без элементов)
        listRepository.save(existingList);

        // Синхронизируем элементы списка с сервисом
        if (incomingList.getItems() != null) {
            wishlistService.updateWishlistItems(existingList, incomingList.getItems());
        }

        // Возвращаем обновлённый список с актуальными данными
        return existingList;
    }
    /*
    TODO далее может добавится поиск списка по названию, либо по уникальному коду,
        либо добавлять пользователей в друзья, что бы иметь доступ в спискам.
        Нужно как то ограничить списки пользователей друг от друга.
     */
}
