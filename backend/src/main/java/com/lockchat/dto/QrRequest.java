package com.lockchat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record QrRequest(
        @NotBlank @Size(max = 1000) String sharedKey) {
}