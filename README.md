# SantéConnect

> ⚠️ **Educational prototype – not HDS-compliant (French health data hosting standard). Do not use with real health data.**

**▶ Live demo (no server): https://valentin-auger-laboratoire.github.io/teleconsultation/**

SantéConnect is a PHP/MySQL telemedicine web app. A patient books one of the time slots a doctor has published, then both meet by video and chat. The doctor writes a prescription and issues an invoice, which the patient pays (simulated payment). The live demo is in English; the interface of the full PHP application is in French.

## Features

- **Separate patient and doctor areas**, with sign-up, login and role checks.
- **E-mail account verification**: a 6-digit code valid for 15 minutes, which can be resent.
- **Appointments**: the doctor publishes time slots, the patient books one (the slot then becomes unavailable) and the doctor confirms it.
- **Peer-to-peer video consultation** (PeerJS / WebRTC), with mic and camera toggles.
- **Live chat** scoped to each consultation.
- **Documents**: the patient uploads PDF, JPG or PNG files; the doctor downloads them.
- **Digital prescription**: saved for the patient of that consultation, shown in their area and sent by e-mail.
- **Billing**: the doctor enters an amount, the patient sees it live and makes a **simulated payment**.

## Live demo (static demo mode)

A static version is published on GitHub Pages from the `docs/` folder: **https://valentin-auger-laboratoire.github.io/teleconsultation/**. The regular PHP application is unchanged.

- On the home page, **Enter as patient (demo)** or **Enter as doctor (demo)** logs you straight into a fictitious account. Open a second tab with the other role to see the chat, the invoice and the video call live.
- `docs/` holds a copy of the front-end pages (HTML, CSS, JS) plus `demo-api.js`, which replaces every call to the PHP scripts with simulated responses. Fictitious data (doctors, slots, appointments, messages, invoices, documents) lives in the browser's `localStorage`; the logged-in user is per tab (`sessionStorage`). **No PHP file, configuration or secret** is in `docs/`.
- Tabs stay in sync through the `storage` event: confirmed appointments, chat messages, the invoice and the payment status show up instantly in the other tab.
- Video uses PeerJS and its public cloud server, with random IDs shared between tabs through `localStorage`. If the camera is denied or missing, a clear message is shown and the call still connects (you see the other participant if they have a camera).
- The prescription e-mail is shown in a preview window (nothing is sent), sign-up skips e-mail verification and payment stays simulated (no card fields).
- Every page shows a "Demo mode – fictitious data, no server, nothing is sent" banner with a **Reset the demo** button that clears the demo data.
- Uploaded files over 1 MB are accepted, but only their name is kept (`localStorage` is limited to a few MB).

To publish it: *Settings → Pages → Deploy from a branch*, branch `main`, folder `/docs`. To try it locally, serve `docs/` with any static server (e.g. `python -m http.server`) and open `http://localhost:8000/`.

## Architecture

```
Browser (HTML + Bootstrap 5 + JavaScript fetch)
   │  AJAX (JSON)                     │  WebRTC (PeerJS, Google STUN)
   ▼                                  ▼
PHP scripts (one file per action)     Peer-to-peer video patient ⇄ doctor
   │  config.php: session + shared PDO connection + fonctions.php
   ▼
MySQL / MariaDB (database.sql)
```

| File(s) | Role |
|---|---|
| `config.php`, `config.local.php` | Central configuration: reads `config.local.php` (not versioned), starts the session and opens the single PDO connection |
| `fonctions.php` | Escaping, JSON responses, session and role checks, consultation access, sign-up and login |
| `envoyer_mail.php` | Sends e-mails (verification code, prescription) with PHPMailer |
| `index.html`, `inscription.html`, `login.php`, `register-patient.php` | Patient area: login and sign-up |
| `index-medecin.html`, `register-medecin.html`, `login-medecin.php`, `register-medecin.php` | Doctor area: login and sign-up |
| `verification.php`, `valider_compte.php` | Account activation by code |
| `dashboard.html` / `dashboard-medecin.html` | Patient and doctor dashboards |
| `consultation.php` / `interface-medecin.php` | Consultation room (video, chat, documents, invoice) |
| `paiement.php`, `valider_paiement.php` | Invoice list and simulated payment |
| `get_*.php`, `save_*.php`, `confirm_rdv.php`, `delete_creneau.php`, `envoyer_message.php`, `recuperer_messages.php`, `sauvegarder-facture.php`, `sauvegarder_doc.php`, `upload_doc.php`, `telecharger_doc.php`, `effacer_messages.php`, `moi.php`, `logout.php` | AJAX endpoints, each protected by session and role |
| `uploads/` | Uploaded files: random names, direct access and execution blocked (`.htaccess`) |
| `database.sql` | Database schema and demo accounts |

- **Data model**: `utilisateurs` (users), `creneaux` (slots), `rendez_vous` (appointments; a confirmed appointment is also the consultation and holds the amount and `statut_paiement`), `messages` and `documents`.

## Installation (XAMPP)

1. Install [XAMPP](https://www.apachefriends.org/) (PHP 8.1+), then start **Apache** and **MySQL**.
2. Copy the project folder to `C:\xampp\htdocs\santeconnect`.
3. In phpMyAdmin (`http://localhost/phpmyadmin`), create an **empty** database named `santeconnect` (`utf8mb4_unicode_ci`), then import `database.sql` in the **Import** tab.
4. Copy `config.example.php` to `config.local.php` and fill it in.
5. Open `http://localhost/santeconnect/`.

> Video needs camera access, which browsers only allow over HTTPS or on `localhost`. For a remote demo, use an HTTPS tunnel (e.g. ngrok, installed separately).

## Configuration

All settings live in `config.local.php`. This file is **excluded from the repository** by `.gitignore`; start from `config.example.php`:

```php
return [
    'db'   => ['host' => 'localhost', 'name' => 'santeconnect', 'user' => 'root', 'pass' => ''],
    'smtp' => [
        'host' => 'smtp.gmail.com', 'port' => 587,
        'user' => 'ton.email@exemple.com', 'pass' => 'MOT_DE_PASSE_APPLICATION',
        'from' => 'ton.email@exemple.com', 'from_name' => 'SantéConnect',
    ],
    'mode_demo' => false,
];
```

- **SMTP**: with Gmail, use an [app password](https://support.google.com/accounts/answer/185833), never the account password.
- **`mode_demo`**: when set to `true`, the verification code is shown on the page if the e-mail cannot be sent. Handy locally without SMTP, but **never enable it online**.

## Demo accounts

These fictitious accounts are created by `database.sql` and already verified:

| Role | E-mail | Password |
|---|---|---|
| Doctor (Dr. Claire Martin, GP) | `medecin.demo@exemple.com` | `Medecin-Demo-2026` |
| Patient (Lucas Bernard) | `patient.demo@exemple.com` | `Patient-Demo-2026` |

Four free slots are created on the days following the import.

**Demo walkthrough**:
1. Log in as the patient and book a slot.
2. In another browser, log in as the doctor and click **Valider** (confirm), then **Lancer la Visio**.
3. On the patient side, click **Rejoindre**, then **Lancer l'appel**.
4. Chat, invoice, write a prescription, then pay (simulated payment).

## Security measures

- Passwords hashed with `password_hash()` / `password_verify()` (8 characters minimum).
- Verification code generated with `random_int()`, valid for 15 minutes, compared with `hash_equals()` and invalidated after 5 attempts. Login is refused until the account is verified.
- Session and role checked in **every** AJAX endpoint (401 if not logged in, 403 if the role is wrong). `session_regenerate_id()` on login; `HttpOnly` and `SameSite=Lax` cookies.
- **Isolation**: users can only access THEIR OWN consultations, messages, documents and invoices (404 otherwise).
- Endpoints that change data accept POST only.
- Prepared statements (PDO, no emulation) over a single shared connection.
- **Uploads**: PDF, JPG or PNG only (type checked on the file content with `finfo`), 5 MB max, random storage name. `uploads/` blocks direct access and script execution, and downloads go through `telecharger_doc.php`, which checks permissions.
- **Output escaping**: `htmlspecialchars()` in PHP (pages and e-mails); in JavaScript, data is inserted with `textContent` / `createElement`, never with `innerHTML`.
- SMTP over STARTTLS with SSL certificate verification.
- PeerJS IDs unique to each consultation: appointment id plus a random 128-bit key.
- No secrets in the repository: `config.local.php` is git-ignored.

## Known limitations

- **Educational prototype, not HDS- or GDPR-compliant**: no certified hosting, no encryption at rest, no access logs.
- Video relies on the public PeerJS server and a STUN server, with no TURN server, so it may fail behind strict firewalls.
- Chat and billing updates rely on polling every 2 to 5 s, not on WebSockets.
- Payment is **simulated**: no payment provider is connected.
- The "Planifier Suivi" (follow-up) button is a mock-up: nothing is saved.
- No dedicated CSRF token (protection relies on `SameSite=Lax` cookies and POST-only actions), no login rate limiting, no password reset.
- No appointment cancellation or profile editing.
- When the doctor ends the consultation, the chat is deleted; the invoice is kept.

## Credits and licences

- [PHPMailer](https://github.com/PHPMailer/PHPMailer) 7.0.2, licensed under **LGPL 2.1** (see `PHPMailer/LICENSE`).
- [Bootstrap](https://getbootstrap.com/) 5.3 and Bootstrap Icons (MIT), [PeerJS](https://peerjs.com/) 1.5 (MIT), loaded from a CDN.
