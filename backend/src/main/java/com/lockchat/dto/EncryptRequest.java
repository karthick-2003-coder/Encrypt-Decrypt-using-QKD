package com.lockchat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EncryptRequest(
        @NotBlank @Size(max = 1000) String message) {
}
