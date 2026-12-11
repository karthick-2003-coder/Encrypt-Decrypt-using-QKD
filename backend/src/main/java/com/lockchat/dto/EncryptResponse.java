package com.lockchat.dto;

public record EncryptResponse(
        String encryptedMessage,
        String sharedKey,
        int qubitsSent,
        int siftedKeyBits) {
}
