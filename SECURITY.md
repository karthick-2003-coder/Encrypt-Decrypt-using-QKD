# Security Policy

## Overview

Quantum Secure Chat is an open-source educational
application that demonstrates the BB84 Quantum
Key Distribution (QKD) protocol.

Security feedback and responsible vulnerability
disclosure are encouraged.

## Supported Versions

Security fixes are intended for the latest
maintained version of the project.

| Version | Security Support |
| --- | --- |
| Latest main branch | Best effort |
| Older versions | Not guaranteed |

## Reporting a Vulnerability

If you discover a security vulnerability,
please report it privately using GitHub's
private vulnerability reporting feature.

Visit the repository's Security tab and select
"Report a vulnerability".

Please do not disclose security vulnerabilities
through public GitHub issues.

Include the following information:

- Description of the vulnerability
- Affected component or feature
- Steps to reproduce the issue
- Potential security impact
- Suggested solution, if available

Do not include real user credentials, personal
information, or sensitive production data.

## Vulnerability Scope

Security reports may include:

- Authentication and authorization issues
- JWT token handling vulnerabilities
- SQL injection
- Cross-site scripting (XSS)
- Sensitive information exposure
- Insecure API endpoints
- Dependency vulnerabilities
- Database security issues
- Improper input validation
- CORS misconfiguration

## Security Practices

The project uses the following security mechanisms:

- Spring Security
- JWT-based authentication
- BCrypt password hashing

Contributors should also follow these practices:

- Store sensitive credentials in environment variables.
- Validate user input.
- Keep dependencies updated.
- Apply appropriate access controls.
- Never commit secrets to the repository.

## Responsible Disclosure

Security reports will be reviewed on a
best-effort basis.

Please allow the maintainer reasonable time
to investigate and address reported issues
before publicly disclosing them.

Do not access, modify, or delete other users'
data while investigating vulnerabilities.

## Educational Security Disclaimer

This application simulates the BB84 Quantum
Key Distribution protocol using classical
software.

It does not use actual quantum hardware or
a physical quantum communication channel.

The XOR-based encryption implementation is
provided for educational and demonstration
purposes only.

This application is not production-grade
quantum encryption software and must not
be used to protect sensitive, confidential,
financial, or personal information.

No guarantee of quantum security is provided.

## Maintainer

Karthick P

GitHub:
https://github.com/karthick-2003-coder

## License

This project is licensed under the MIT License.

---

Thank you for helping improve the security
of Quantum Secure Chat.
