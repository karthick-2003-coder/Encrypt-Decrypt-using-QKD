package com.lockchat.controller;

import com.lockchat.dto.DecryptRequest;
import com.lockchat.dto.DecryptResponse;
import com.lockchat.dto.EncryptRequest;
import com.lockchat.dto.EncryptResponse;
import com.lockchat.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/encrypt")
    public EncryptResponse encrypt(@Valid @RequestBody EncryptRequest request) {
        return chatService.encrypt(request);
    }

    @PostMapping("/decrypt")
    public DecryptResponse decrypt(@Valid @RequestBody DecryptRequest request) {
        return chatService.decrypt(request);
    }
}
