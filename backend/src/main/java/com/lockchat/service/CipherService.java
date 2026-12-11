package com.lockchat.service;

import org.springframework.stereotype.Service;

@Service
public class CipherService {

    /**
     * XOR cipher. The same method encrypts and decrypts:
     * (data XOR key) XOR key = data.
     * The key must be at least as long as the data, so no key byte is reused.
     */
    public byte[] xor(byte[] data, byte[] key) {
        if (key.length < data.length) {
            throw new IllegalArgumentException("Key is shorter than the message");
        }
        byte[] out = new byte[data.length];
        for (int i = 0; i < data.length; i++) {
            out[i] = (byte) (data[i] ^ key[i]);
        }
        return out;
    }
}
