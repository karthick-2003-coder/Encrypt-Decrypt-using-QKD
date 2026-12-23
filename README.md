# 🔐 Quantum Secure Chat — QKD Simulator

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3-green)
![React](https://img.shields.io/badge/React-Frontend-blue)
![MySQL](https://img.shields.io/badge/MySQL-Database-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)
![Status](https://img.shields.io/badge/Status-Active-brightgreen)
![Release](https://img.shields.io/github/v/release/karthick-2003-coder/Encrypt-Decrypt-using-QKD)
![CI](https://github.com/karthick-2003-coder/Encrypt-Decrypt-using-QKD/actions/workflows/ci.yml/badge.svg)

## 📖 Overview

Quantum Secure Chat is an open-source, full-stack
educational application that demonstrates Quantum
Key Distribution (QKD) using the BB84 protocol.

The project helps students, developers, and
cybersecurity enthusiasts understand quantum
key generation and message encryption through
an interactive web application.

## 🌐 Live Demo

[Launch Application](https://encrypt-decrypt-using-qkd.vercel.app)

## ✨ Features

- User registration and authentication
- JWT-based authentication
- BCrypt password hashing
- BB84 Quantum Key Distribution simulation
- Random bit and basis generation
- Quantum key sifting
- XOR-based message encryption and decryption
- Base64 encoding
- QR code support
- Responsive web interface

## 🛠️ Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- CSS

### Backend

- Java 21
- Spring Boot 3
- Spring Security
- Spring Data JPA
- Hibernate
- JWT
- Maven
- ZXing

### Database

- MySQL — Local development
- TiDB Cloud — Production

### Deployment

- Vercel — Frontend
- Render — Backend
- TiDB Cloud — Database

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Spring Boot REST API]
    C --> D[JWT Authentication]
    C --> E[BB84 QKD Simulator]
    E --> F[Encryption and Decryption]
    C --> G[(MySQL / TiDB)]
```

## ⚙️ Prerequisites

- Java JDK 21
- Node.js and npm
- Maven
- MySQL
- Git

## 🚀 Getting Started

Clone the repository:

```bash
git clone https://github.com/karthick-2003-coder/Encrypt-Decrypt-using-QKD.git
```

Navigate to the project directory:

```bash
cd Encrypt-Decrypt-using-QKD
```

Configure the database connection and JWT secret
using local environment variables.

Install the frontend dependencies and start the
Vite development server from the frontend directory:

```bash
npm install
npm run dev
```

Start the Spring Boot application from the
backend directory:

```bash
mvn spring-boot:run
```

Never commit database passwords, JWT secrets,
or other sensitive credentials.

## 🎓 Educational Purpose

This project is designed for:

- Computer Science students
- Cybersecurity learners
- Quantum computing enthusiasts
- Java full-stack developers
- Academic demonstrations

## ⚠️ Security Disclaimer

This application is an educational simulation
of the BB84 Quantum Key Distribution protocol.

It does not use real quantum hardware or a
physical quantum communication channel.

The XOR-based encryption implementation is
intended for demonstration purposes and is
not suitable for production-grade security
or protecting sensitive information.

## 🤝 Contributing

Contributions are welcome!

You can contribute by:

- Reporting bugs
- Improving documentation
- Adding automated tests
- Suggesting new features
- Improving the QKD simulation
- Enhancing accessibility and usability

Please open an issue or submit a pull request.

## 🗺️ Roadmap

- [ ] Automated unit and integration tests
- [ ] GitHub Actions CI workflow
- [ ] Interactive BB84 visualization
- [ ] Eavesdropping simulation
- [ ] Improved API documentation
- [ ] Additional educational examples

## 📄 License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Karthick P**

Java Full Stack Developer

[GitHub](https://github.com/karthick-2003-coder)

[Portfolio](https://karthick-portfolio-ochre-kappa.vercel.app/)

---

⭐ If you find this project useful, consider
giving it a star and contributing to its development.
