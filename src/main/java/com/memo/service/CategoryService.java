package com.memo.service;

import com.memo.entity.Category;
import com.memo.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository repo;

    public CategoryService(CategoryRepository repo) {
        this.repo = repo;
    }

    public List<Category> findAll() {
        return repo.findAll();
    }

    public Category create(String name) {
        Category c = new Category(name);
        return repo.save(c);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}
