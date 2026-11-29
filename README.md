# Password Generator
Secure, Offline & Private Browser Generator

![Password Generator preview](images/preview.png)

Password Generator is a lightweight browser app for creating strong passwords, passphrases and PINs locally on your device.

Everything runs directly in your browser using the Web Crypto API (`crypto.getRandomValues`) — nothing is sent over the network, tracked or stored.

**[🔐 Open Password Generator](https://millaceedee.github.io/Password-Generator/)**

## What this project is

This project provides a fast, privacy-focused tool for generating credentials without relying on external servers or third-party extensions.

With Password Generator, you can create:
- **Passwords** with customizable length and character options (lowercase, uppercase, digits, symbols, and excluding ambiguous characters)
- **Passphrases** made of random pronounceable words, joined with randomly chosen symbols or digits (a new one for every gap)
- **PINs** for quick numeric codes

The app is useful for:
- creating unique account credentials
- offline or privacy-sensitive environments
- quick everyday password and PIN generation

## Features

- Generates passwords, passphrases and PINs locally in the browser
- Uses the Web Crypto API (`crypto.getRandomValues`) for cryptographic randomness
- Works offline with no backend or data storage
- Generate multiple results at once (1, 5 or 10)
- 5-level strength meter with estimated entropy in bits
- Educational crack-time estimates for online, single-GPU and large-cluster attacks, with a warning about their limits
- English / Finnish (`FI`) language support

## How it works

Password Generator is built as a static frontend web app using HTML, CSS and JavaScript. All generation happens client-side in the browser, so it is easy to host, audit, share and use offline.

## Source code

The source code is available in this repository and can be reviewed, modified or built upon for learning and personal use.

## About

Created as a simple, transparent and privacy-first credential generator with zero tracking or server dependencies.

## License

This project is licensed under the MIT License.

## Author

Created by **Millaceedee** in 2026.