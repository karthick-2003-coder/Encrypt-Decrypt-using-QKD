package com.lockchat.service;

import com.lockchat.dto.DecryptRequest;
import com.lockchat.dto.DecryptResponse;
import com.lockchat.dto.EncryptRequest;
import com.lockchat.dto.EncryptResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Service
public class ChatService {

    private final KeyExchangeService keyExchangeService;
    private final CipherService cipherService;

    public ChatService(KeyExchangeService keyExchangeService, CipherService cipherService) {
        this.keyExchangeService = keyExchangeService;
        this.cipherService = cipherService;
    }

    public EncryptResponse encrypt(EncryptRequest request) {
        byte[] plain = request.message().getBytes(StandardCharsets.UTF_8);

        // One key bit for every message bit
        KeyExchangeService.BB84Result bb84 = keyExchangeService.generateKey(plain.length * 8);
        byte[] cipher = cipherService.xor(plain, bb84.keyBytes());

        return new EncryptResponse(
                Base64.getEncoder().encodeToString(cipher),
                Base64.getEncoder().encodeToString(bb84.keyBytes()),
                bb84.qubitsSent(),
                bb84.siftedBits());
    }

    public DecryptResponse decrypt(DecryptRequest request) {
        try {
            byte[] cipher = Base64.getDecoder().decode(request.encryptedMessage().trim());
            byte[] key = Base64.getDecoder().decode(request.sharedKey().trim());
            byte[] plain = cipherService.xor(cipher, key);
            return new DecryptResponse(new String(plain, StandardCharsets.UTF_8));
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid encrypted message or key");
        }
    }
}
