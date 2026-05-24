package com.memo.controller;

import com.memo.entity.Memo;
import com.memo.service.MemoService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/memos")
public class MemoController {

    private final MemoService service;

    public MemoController(MemoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Memo> list(@RequestParam(required = false) Long categoryId) {
        return service.findAll(categoryId);
    }

    @PostMapping
    public Memo create(@RequestBody Map<String, Object> body) {
        String title = (String) body.get("title");
        String content = (String) body.get("content");
        Long categoryId = body.get("categoryId") != null
                ? Long.valueOf(body.get("categoryId").toString()) : null;
        return service.create(title, content, categoryId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
