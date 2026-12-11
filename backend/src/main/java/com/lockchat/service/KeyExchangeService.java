package com.lockchat.service;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
public class KeyExchangeService {

    private final SecureRandom random = new SecureRandom();

    public record BB84Result(byte[] keyBytes, int qubitsSent, int siftedBits) {
    }

    public BB84Result generateKey(int keyBits) {
        byte[] key = new byte[(keyBits + 7) / 8];
        int keptBits = 0;
        int qubitsSent = 0;

        while (keptBits < keyBits) {
            int aliceBit = random.nextInt(2);
            int aliceBasis = random.nextInt(2);
            int bobBasis = random.nextInt(2);
            qubitsSent++;

            int bobBit = (aliceBasis == bobBasis) ? aliceBit : random.nextInt(2);

            if (aliceBasis == bobBasis) {
                if (bobBit == 1) {
                    key[keptBits / 8] |= (byte) (1 << (7 - keptBits % 8));
                }
                keptBits++;
            }
        }
        return new BB84Result(key, qubitsSent, keptBits);
    }
}