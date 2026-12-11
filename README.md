# Encrypt-Decrypt-using-QKD

A full-stack web app that encrypts and decrypts **messages and images** with a key produced by a **BB84 quantum key distribution simulation**. Keys can be shared as text, as a file, or as a QR code.

> This is a software simulation for learning. It does not use quantum hardware and is not a replacement for real-world cryptography.

## Features

- Register and log in (passwords hashed with BCrypt, login with JWT)
- **Messages:** encrypt a text message, get the encrypted text, the shared key and a QR code of the key, then decrypt it again
- **Images:** encrypt a picture into coloured noise and decrypt it back with the key (PNG, JPEG, WebP, BMP, GIF)
- Download the key as a text file and the QR code as a PNG
- Sender and Receiver panels that follow the Alice and Bob story of BB84

## How it works

1. For every round, Alice picks a random bit and a random basis. Bob measures it with his own random basis.
2. When both bases match, Bob reads the bit correctly. When they differ, his result is a random guess.
3. Alice and Bob compare bases only and keep the matching rounds (sifting). About half of the rounds are kept.
4. The kept bits form the shared key. The data is XOR-ed with the key (one key bit for every data bit).
5. Messages are returned as Base64 text. Images are encrypted pixel by pixel (R, G, B values) and returned as a PNG.

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Java 21, Spring Boot, Spring Security, Spring Data JPA (Hibernate) |
| Database | MySQL |
| Auth | JWT, BCrypt |
| QR codes | ZXing |
| Images | Java ImageIO (WebP and CMYK JPEG through TwelveMonkeys) |

## API

| Method | URL | What it does |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in and get a JWT |
| GET | `/api/me` | Show the logged-in user (needs a token) |
| POST | `/api/chat/encrypt` | Make a key with BB84 and encrypt a message |
| POST | `/api/chat/decrypt` | Decrypt a message with its key |
| POST | `/api/qr` | Make a QR code PNG of a key |
| POST | `/api/image/encrypt` | Encrypt a picture |
| POST | `/api/image/decrypt` | Decrypt a picture |

All URLs except `/api/auth/**` need the header `Authorization: Bearer <token>`.

## Run it on your computer

You need: Java 21, Maven, MySQL, and Node.js.

**1. Backend**

1. Start MySQL. The app creates a database named `lockchat` by itself.
2. In `backend/src/main/resources`, copy `application-local.properties.example` to a new file named `application-local.properties`.
3. Open it and fill in your MySQL password and a long random text for `jwt.secret` (at least 32 characters).
4. Run:

```
cd backend
mvn spring-boot:run
```

The API runs on http://localhost:8080.

**2. Frontend**

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173, register an account, and log in.

## Project structure

```
Encrypt-Decrypt-using-QKD
├── backend    Spring Boot API (controller, service, repository, security)
└── frontend   React app (pages, components, api.js)
```

## Limits and notes

- It is a simulation: there is no eavesdropper (Eve) and the key is shown to the user instead of travelling over a quantum channel.
- The key is as long as the data and must be used only once. A new key is made for every encryption.
- Pictures over about 2 million pixels are resized before encryption, so the decrypted picture has the resized size.
- Decrypting a picture needs the encrypted **PNG** made by this app.

## Ideas for later

- Simulate an eavesdropper and detect her by comparing a sample of the key bits
- Save message history per user in MySQL
- Add automated tests

## Author

Karthick