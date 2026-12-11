package com.lockchat.dto;

import jakarta.validation.constraints.NotBlank;

public record DecryptRequest(
        @NotBlank String encryptedMessage,
        @NotBlank String sharedKey) {
}
