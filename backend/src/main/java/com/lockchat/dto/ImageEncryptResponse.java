package com.lockchat.dto;

public record ImageEncryptResponse(
        String encryptedImage,
        String sharedKey,
        int width,
        int height) {
}