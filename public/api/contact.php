<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';
require_once __DIR__ . '/lib/Smtp.php';

/**
 * Kontaktný formulár.
 *
 * Vrstvy ochrany, každá zachytí iný typ zneužitia:
 *   1. honeypot — pole, ktoré človek nevidí, ale bot ho vyplní
 *   2. minimálny čas vyplnenia — formulár odoslaný za sekundu píše stroj
 *   3. Turnstile — overenie na strane servera
 *   4. limit na IP — aby sa schránka nedala použiť na rozosielanie spamu
 */

pedia_require_method('POST');
RateLimit::sweep();

$cfg = pedia_config();
$ip = pedia_client_ip();
$in = pedia_input();

// ── 1. Honeypot ──────────────────────────────────────────────────────────
if (pedia_str($in, 'website', 200) !== '') {
    pedia_log('contact', 'honeypot');
    // Botovi odpovieme ako pri úspechu, nech nevie, že ho poznáme.
    pedia_ok(['delivered' => true]);
}

// ── 2. Čas vyplnenia ─────────────────────────────────────────────────────
$elapsed = (int) ($in['elapsed'] ?? 0);
if ($elapsed >= 0 && $elapsed < (int) $cfg['limits']['contact_min_fill']) {
    pedia_log('contact', 'príliš rýchle odoslanie');
    pedia_fail('Formulár bol odoslaný príliš rýchlo. Skúste to prosím znova.', 400, 'too_fast');
}

// ── 3. Turnstile ─────────────────────────────────────────────────────────
if (!Turnstile::verify(pedia_str($in, 'turnstile', 4096), $ip, 'kontakt')) {
    pedia_fail('Overenie, že nie ste robot, zlyhalo. Skúste to prosím znova.', 400, 'captcha');
}

// ── 4. Limit na IP ───────────────────────────────────────────────────────
$limiter = new RateLimit('contact:' . $ip);
$hit = $limiter->hit((int) $cfg['limits']['contact_per_hour'], 3600, 3600);
if (!$hit['allowed']) {
    pedia_fail(
        'Z tejto siete bolo odoslaných priveľa správ. Skúste to o hodinu, alebo nám zavolajte.',
        429,
        'rate_limited'
    );
}

// ── Obsah ────────────────────────────────────────────────────────────────
$name    = pedia_str($in, 'name', 120);
$email   = pedia_str($in, 'email', 160);
$phone   = pedia_str($in, 'phone', 40);
$topic   = pedia_str($in, 'topic', 80);
$message = pedia_str($in, 'message', 4000);
$consent = ($in['consent'] ?? false) === true;

$errors = [];
if (mb_strlen($name) < 2) {
    $errors['name'] = 'Uveďte prosím meno.';
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Uveďte platnú e-mailovú adresu.';
}
if ($phone !== '' && !preg_match('/^[0-9+\s()\/-]{6,}$/', $phone)) {
    $errors['phone'] = 'Telefónne číslo nevyzerá správne.';
}
if (mb_strlen($message) < 10) {
    $errors['message'] = 'Napíšte prosím aspoň pár viet.';
}
if (!$consent) {
    $errors['consent'] = 'Bez súhlasu so spracovaním údajov správu odoslať nevieme.';
}
if ($errors !== []) {
    pedia_fail('Formulár obsahuje chyby.', 422, 'validation', ['fields' => $errors]);
}

if (!Smtp::configured()) {
    pedia_log('contact', 'SMTP nie je nastavené');
    pedia_fail(
        'Odosielanie e-mailov zatiaľ nie je nastavené. Zavolajte nám prosím telefonicky.',
        503,
        'smtp_missing'
    );
}

// ── Odoslanie ────────────────────────────────────────────────────────────
$body = "Nová správa z kontaktného formulára na webe.\n\n"
    . "Meno:     $name\n"
    . "E-mail:   $email\n"
    . ($phone !== '' ? "Telefón:  $phone\n" : '')
    . ($topic !== '' ? "Téma:     $topic\n" : '')
    . "Odoslané: " . date('d.m.Y H:i') . "\n"
    . "IP:       $ip\n\n"
    . "-----------------------------------------\n\n"
    . $message . "\n\n"
    . "-----------------------------------------\n"
    . "Odpovedať sa dá priamo na túto správu.\n";

$subject = 'Web — správa od ' . $name . ($topic !== '' ? ' (' . $topic . ')' : '');

$ok = Smtp::notify($subject, $body, ['email' => $email, 'name' => $name]);

if (!$ok) {
    pedia_fail(
        'Správu sa nepodarilo odoslať. Skúste to prosím neskôr, alebo nám zavolajte.',
        502,
        'send_failed'
    );
}

pedia_log('contact', "odoslané od $email");

/*
 * Potvrdenie odosielateľovi z no-reply@.
 *
 * Beží až po úspešnom doručení do ambulancie a jeho zlyhanie sa NESMIE
 * prejaviť na výsledku — podstatná správa už dorazila a človek by inak
 * dostal chybu za niečo, čo sa ho netýka.
 */
$confirmed = false;
if (Smtp::noreplyConfigured()) {
    // Texty berieme z publikovaného obsahu, aby sa dali meniť v CMS.
    $content = pedia_read_json(rtrim((string) $cfg['site_root'], '/') . '/content.json');
    $formCfg = $content['contact']['form'] ?? [];

    $confirmSubject = (string) ($formCfg['confirmSubject'] ?? 'Prijali sme vašu správu');
    $confirmText = (string) ($formCfg['confirmText']
        ?? "Dobrý deň,\n\nďakujeme za vašu správu — prijali sme ju a ozveme sa vám počas ordinačných hodín.\n\nAk ide o súrnu vec, zavolajte nám prosím.");

    $clinic = $content['clinic'] ?? [];
    $phone = (string) ($clinic['phone'] ?? '');
    $doctor = (string) ($clinic['doctor'] ?? 'Detská ambulancia');

    $confirmBody = str_replace('{meno}', $name, $confirmText) . "\n\n"
        . "─────────────────────────────────────────\n"
        . "Kópia vašej správy:\n\n"
        . ($topic !== '' ? "Téma: $topic\n\n" : '')
        . $message . "\n"
        . "─────────────────────────────────────────\n\n"
        . $doctor . ($phone !== '' ? "\nTelefón: $phone" : '') . "\n\n"
        . "Táto správa je automatická, neodpovedajte na ňu.\n";

    $confirmed = Smtp::confirm($email, $name, $confirmSubject, $confirmBody);
}

pedia_ok(['delivered' => true, 'confirmed' => $confirmed]);
