package com.memo.service;

import com.memo.entity.Category;
import com.memo.entity.Memo;
import com.memo.repository.CategoryRepository;
import com.memo.repository.MemoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MemoService {

    private final MemoRepository memoRepo;
    private final CategoryRepository categoryRepo;

    public MemoService(MemoRepository memoRepo, CategoryRepository categoryRepo) {
        this.memoRepo = memoRepo;
        this.categoryRepo = categoryRepo;
    }

    public List<Memo> findAll(Long categoryId) {
        if (categoryId != null) {
            return memoRepo.findByCategoryId(categoryId);
        }
        return memoRepo.findAll();
    }

    public Memo create(String title, String content, Long categoryId) {
        Category category = categoryRepo.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("分类不存在"));
        Memo memo = new Memo();
        memo.setTitle(title);
        memo.setContent(content);
        memo.setCategory(category);
        return memoRepo.save(memo);
    }

    public void delete(Long id) {
        memoRepo.deleteById(id);
    }
}
