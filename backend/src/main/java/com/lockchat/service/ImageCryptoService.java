package com.lockchat.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.security.SecureRandom;
import java.util.Iterator;

@Service
public class ImageCryptoService {

    // Pictures bigger than this are shrunk before encryption (about 1900 x 1050)
    private static final int MAX_PIXELS = 2_000_000;

    // Safety limit: files that decode to more pixels than this are refused (about 48 MP)
    private static final long MAX_INPUT_PIXELS = 50_000_000L;

    static {
        // Registers extra formats (WebP, CMYK JPEG) from the added libraries
        ImageIO.scanForPlugins();
    }

    private final SecureRandom random = new SecureRandom();
    private final CipherService cipherService;

    public ImageCryptoService(CipherService cipherService) {
        this.cipherService = cipherService;
    }

    public record EncryptedImage(byte[] png, byte[] key, int width, int height) {
    }

    public EncryptedImage encrypt(byte[] fileBytes) {
        BufferedImage image = shrinkIfNeeded(decode(fileBytes));
        byte[] pixels = toRgbBytes(image);

        byte[] key = new byte[pixels.length];
        random.nextBytes(key);

        byte[] encrypted = cipherService.xor(pixels, key);
        return new EncryptedImage(
                toPng(image.getWidth(), image.getHeight(), encrypted),
                key,
                image.getWidth(),
                image.getHeight());
    }

    public byte[] decrypt(byte[] encryptedPng, byte[] key) {
        BufferedImage image = decode(encryptedPng);
        if ((long) image.getWidth() * image.getHeight() > MAX_PIXELS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This is not an encrypted picture made by this app");
        }
        byte[] pixels = toRgbBytes(image);
        byte[] plain = cipherService.xor(pixels, key);
        return toPng(image.getWidth(), image.getHeight(), plain);
    }

    // Reads PNG, JPEG, BMP, GIF (and WebP with the added library)
    private BufferedImage decode(byte[] bytes) {
        try (MemoryCacheImageInputStream in =
                     new MemoryCacheImageInputStream(new ByteArrayInputStream(bytes))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(in);
            if (!readers.hasNext()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Unsupported file. Use PNG, JPEG, WebP, BMP or GIF");
            }
            ImageReader reader = readers.next();
            try {
                reader.setInput(in);
                long pixels = (long) reader.getWidth(0) * reader.getHeight(0);
                if (pixels > MAX_INPUT_PIXELS) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Picture is too large to process");
                }
                return reader.read(0);
            } finally {
                reader.dispose();
            }
        } catch (IOException | RuntimeException e) {
            if (e instanceof ResponseStatusException) {
                throw (ResponseStatusException) e;
            }
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not read the image");
        }
    }

    // Makes a big picture smaller so the key stays a manageable size
    private BufferedImage shrinkIfNeeded(BufferedImage image) {
        int w = image.getWidth();
        int h = image.getHeight();
        long pixels = (long) w * h;
        if (pixels <= MAX_PIXELS) {
            return image;
        }
        double scale = Math.sqrt((double) MAX_PIXELS / pixels);
        int newW = Math.max(1, (int) Math.floor(w * scale));
        int newH = Math.max(1, (int) Math.floor(h * scale));

        BufferedImage scaled = new BufferedImage(newW, newH, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = scaled.createGraphics();
        try {
            g.setColor(Color.WHITE);
            g.fillRect(0, 0, newW, newH);
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION,
                    RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            g.drawImage(image, 0, 0, newW, newH, null);
        } finally {
            g.dispose();
        }
        return scaled;
    }

    // Turns the image into a flat list of numbers: R, G, B, R, G, B, ...
    private byte[] toRgbBytes(BufferedImage image) {
        int w = image.getWidth();
        int h = image.getHeight();
        int[] argb = image.getRGB(0, 0, w, h, null, 0, w);
        byte[] out = new byte[w * h * 3];
        for (int i = 0; i < argb.length; i++) {
            out[3 * i] = (byte) (argb[i] >> 16);
            out[3 * i + 1] = (byte) (argb[i] >> 8);
            out[3 * i + 2] = (byte) argb[i];
        }
        return out;
    }

    // Builds a PNG picture back from the list of R, G, B numbers
    private byte[] toPng(int w, int h, byte[] rgb) {
        int[] argb = new int[w * h];
        for (int i = 0; i < argb.length; i++) {
            argb[i] = 0xFF000000
                    | ((rgb[3 * i] & 0xFF) << 16)
                    | ((rgb[3 * i + 1] & 0xFF) << 8)
                    | (rgb[3 * i + 2] & 0xFF);
        }
        BufferedImage image = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        image.setRGB(0, 0, w, h, argb, 0, w);
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            ImageIO.write(image, "png", out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not create the image");
        }
    }
}