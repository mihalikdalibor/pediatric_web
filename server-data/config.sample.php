<?php
/**
 * Konfigurácia webu ambulancie.
 *
 * TENTO SÚBOR PATRÍ MIMO WEB ROOTU — teda o úroveň vyššie než priečinok,
 * ktorý hosting servíruje na doménu. Na Websupporte to býva takto:
 *
 *   /home/uzivatel/
 *       pedia-data/          ← sem patrí tento súbor a priečinky nižšie
 *           config.php
 *           users.json       (vznikne sám pri vytvorení účtu)
 *           backups/         (vznikne sám)
 *           limits/          (vznikne sám)
 *           sessions/        (vznikne sám)
 *           log/             (vznikne sám)
 *       web/                 ← web root, sem ide obsah priečinka dist/
 *           index.html
 *           content.json
 *           api/
 *
 * Premenujte na `config.php` a vyplňte.
 */

return [
    // Kam sa ukladajú zálohy, počítadlá a záznamy. Predvolene priečinok
    // tohto súboru — meniť netreba.
    'data_dir' => __DIR__,

    // Koreň webu, kam sa zapisuje content.json.
    // Ak necháte prázdne, použije sa DOCUMENT_ROOT, čo je väčšinou správne.
    /*
     * Koreň webu — sem sa zapisuje content.json.
     *
     * Bežne ho povie sám server. Náhradné riešenie zvládne obe rozloženia:
     * keď je tento priečinok VNÚTRI web rootu (pedia-data/ v /web), je
     * koreňom nadradený priečinok; keď leží vedľa neho, je to /web.
     */
    'site_root' => $_SERVER['DOCUMENT_ROOT']
        ?? (is_file(dirname(__DIR__) . '/index.html') ? dirname(__DIR__) : dirname(__DIR__) . '/web'),

    // Koľko posledných publikovaní sa má držať. 21. vytlačí najstaršie.
    'backups_keep' => 20,

    // ── Ochrana proti botom (Cloudflare Turnstile) ───────────────────────
    // Kľúče získate zadarmo na dash.cloudflare.com → Turnstile → Add site.
    // Nechajte prázdne a overovanie sa preskočí (len na testovanie!).
    'turnstile' => [
        'site_key'  => '',   // verejný, ide do stránky
        'secret'    => '',   // tajný, nesmie opustiť server
        // Domény, z ktorých smie token pochádzať (prázdne = nekontroluje sa).
        'hostnames' => [],
        // Kontrola, či token vznikol na očakávanom formulári. Vypínajte
        // len pri lokálnom testovaní s testovacími kľúčmi Cloudflare.
        'check_action' => true,
    ],

    // ── Odosielanie e-mailov ─────────────────────────────────────────────
    'smtp' => [
        'host'     => '',        // napr. smtp.websupport.sk
        'port'     => 587,       // 587 = STARTTLS, 465 = priame TLS
        'secure'   => 'tls',     // 'tls' | 'ssl' | '' (bez šifrovania)
        'username' => '',        // väčšinou celá e-mailová adresa
        'password' => '',
        'timeout'  => 15,
        'verify_tls' => true,
    ],

    // Schránka pre automatické potvrdenia odosielateľom formulára.
    'smtp_noreply' => [
        'host'     => '',
        'port'     => 465,
        'secure'   => 'ssl',
        'username' => '',
        'password' => '',
    ],

    'mail' => [
        // Kam chodia správy z kontaktného formulára.
        'to'        => 'ambulancia@mudrmihalikova.sk',
        'to_name'   => 'Detská ambulancia',
        // Odosielateľ musí byť adresa patriaca k SMTP účtu, inak ju
        // poštové servery označia za podvrh a správa skončí v spame.
        'from'      => '',
        'from_name' => 'Web detskej ambulancie',
        // Odosielateľ automatických potvrdení.
        'noreply_from' => '',
        'noreply_name' => 'Detská ambulancia',
        // Poslať upozornenie pri každom prihlásení do administrácie.
        'notify_login' => true,
    ],

    // ── Limity ───────────────────────────────────────────────────────────
    'limits' => [
        'login_attempts'   => 5,     // pokusov
        'login_window'     => 900,   // v okne 15 minút
        'login_lockout'    => 900,   // potom zámok na 15 minút
        'contact_per_hour' => 5,     // správ z jednej IP za hodinu
        'contact_min_fill' => 3,     // formulár vyplnený rýchlejšie = bot
    ],

    // Ak beží web za Cloudflare, doplňte 'CF-Connecting-IP', aby limity
    // videli skutočnú IP návštevníka a nie IP proxy.
    'trusted_ip_header' => '',
];
