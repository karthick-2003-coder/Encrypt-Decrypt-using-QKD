package com.lockchat.dto;

import jakarta.validation.constraints.NotBlank;

public record ImageDecryptRequest(
        @NotBlank String encryptedImage,
        @NotBlank String sharedKey) {
}