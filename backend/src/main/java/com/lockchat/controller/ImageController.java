package com.lockchat.controller;

import com.lockchat.dto.ImageDecryptRequest;
import com.lockchat.dto.ImageEncryptResponse;
import com.lockchat.service.ImageCryptoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.Base64;

@RestController
@RequestMapping("/api/image")
public class ImageController {

    private final ImageCryptoService imageCryptoService;

    public ImageController(ImageCryptoService imageCryptoService) {
        this.imageCryptoService = imageCryptoService;
    }

    @PostMapping("/encrypt")
    public ImageEncryptResponse encrypt(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please upload an image");
        }
        ImageCryptoService.EncryptedImage result = imageCryptoService.encrypt(file.getBytes());
        return new ImageEncryptResponse(
                Base64.getEncoder().encodeToString(result.png()),
                Base64.getEncoder().encodeToString(result.key()),
                result.width(),
                result.height());
    }

    @PostMapping("/decrypt")
    public ResponseEntity<byte[]> decrypt(@Valid @RequestBody ImageDecryptRequest request) {
        try {
            byte[] png = Base64.getDecoder().decode(request.encryptedImage().trim());
            byte[] key = Base64.getDecoder().decode(request.sharedKey().trim());
            byte[] plain = imageCryptoService.decrypt(png, key);
            return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG).body(plain);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid encrypted image or key");
        }
    }
}