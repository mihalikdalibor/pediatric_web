<?php
declare(strict_types=1);

/**
 * Minimalistický SMTP klient — bez composeru a bez externých knižníc,
 * aby sa dal nahrať na hosting jednoduchým FTP prenosom.
 *
 * Podporuje priame TLS (port 465) aj STARTTLS (port 587), prihlásenie
 * cez AUTH LOGIN aj PLAIN a správne kódovanie diakritiky.
 */
final class Smtp
{
    /** @var resource|null */
    private $conn = null;
    private array $cfg;
    private array $trace = [];

    public function __construct(array $cfg)
    {
        $this->cfg = array_replace([
            'host'       => '',
            'port'       => 587,
            'secure'     => 'tls',   // 'tls' = STARTTLS, 'ssl' = priame TLS, '' = bez šifrovania
            'username'   => '',
            'password'   => '',
            'timeout'    => 15,
            'verify_tls' => true,
        ], $cfg);
    }

    public static function configured(): bool
    {
        $cfg = pedia_config();
        return !empty($cfg['smtp']['host']) && !empty($cfg['mail']['to']);
    }

    /** @return string[] priebeh komunikácie — na diagnostiku */
    public function trace(): array
    {
        return $this->trace;
    }

    /**
     * Odošle e-mail. Vráti true/false; podrobnosti sú v trace().
     *
     * @param array{email?:string,name?:string} $replyTo
     */
    public function send(
        string $toEmail,
        string $toName,
        string $subject,
        string $textBody,
        string $fromEmail,
        string $fromName,
        array $replyTo = []
    ): bool {
        try {
            $this->connect();
            $this->handshake();
            $this->authenticate();

            $this->cmd('MAIL FROM:<' . $fromEmail . '>', [250]);
            $this->cmd('RCPT TO:<' . $toEmail . '>', [250, 251]);
            $this->cmd('DATA', [354]);

            $message = $this->buildMessage(
                $toEmail, $toName, $subject, $textBody, $fromEmail, $fromName, $replyTo
            );
            $this->write($message . "\r\n.\r\n");
            $this->expect([250]);

            $this->cmd('QUIT', [221, 250]);
            $this->close();
            return true;
        } catch (\RuntimeException $e) {
            $this->trace[] = 'CHYBA: ' . $e->getMessage();
            $this->close();
            return false;
        }
    }

    // ── Spojenie ─────────────────────────────────────────────────────────
    private function connect(): void
    {
        $host = (string) $this->cfg['host'];
        $port = (int) $this->cfg['port'];
        if ($host === '') {
            throw new \RuntimeException('SMTP server nie je nastavený.');
        }

        $prefix = ($this->cfg['secure'] === 'ssl') ? 'ssl://' : '';
        $ctx = stream_context_create([
            'ssl' => [
                'verify_peer'       => (bool) $this->cfg['verify_tls'],
                'verify_peer_name'  => (bool) $this->cfg['verify_tls'],
                'allow_self_signed' => !$this->cfg['verify_tls'],
            ],
        ]);

        $errno = 0;
        $errstr = '';
        $conn = @stream_socket_client(
            $prefix . $host . ':' . $port,
            $errno,
            $errstr,
            (int) $this->cfg['timeout'],
            STREAM_CLIENT_CONNECT,
            $ctx
        );
        if ($conn === false) {
            throw new \RuntimeException("Spojenie zlyhalo ($errno $errstr)");
        }
        stream_set_timeout($conn, (int) $this->cfg['timeout']);
        $this->conn = $conn;
        $this->expect([220]);
    }

    private function handshake(): void
    {
        $me = $this->heloName();
        $this->cmd('EHLO ' . $me, [250]);

        if ($this->cfg['secure'] === 'tls') {
            $this->cmd('STARTTLS', [220]);
            $ok = @stream_socket_enable_crypto(
                $this->conn,
                true,
                STREAM_CRYPTO_METHOD_TLS_CLIENT
            );
            if ($ok !== true) {
                throw new \RuntimeException('STARTTLS zlyhalo.');
            }
            // Po zašifrovaní sa EHLO musí zopakovať.
            $this->cmd('EHLO ' . $me, [250]);
        }
    }

    private function authenticate(): void
    {
        $user = (string) $this->cfg['username'];
        $pass = (string) $this->cfg['password'];
        if ($user === '') {
            return;
        }
        // AUTH LOGIN je najrozšírenejšie; pri odmietnutí skúsime PLAIN.
        try {
            $this->cmd('AUTH LOGIN', [334]);
            $this->cmd(base64_encode($user), [334]);
            $this->cmd(base64_encode($pass), [235]);
        } catch (\RuntimeException $e) {
            $this->cmd('AUTH PLAIN ' . base64_encode("\0" . $user . "\0" . $pass), [235]);
        }
    }

    private function heloName(): string
    {
        $h = $_SERVER['SERVER_NAME'] ?? '';
        if (!is_string($h) || $h === '') {
            $h = gethostname() ?: 'localhost';
        }
        return preg_replace('/[^A-Za-z0-9.\-]/', '', $h) ?: 'localhost';
    }

    // ── Správa ───────────────────────────────────────────────────────────
    private function buildMessage(
        string $toEmail, string $toName, string $subject, string $body,
        string $fromEmail, string $fromName, array $replyTo
    ): string {
        $headers = [
            'Date: ' . date('r'),
            'From: ' . $this->addr($fromEmail, $fromName),
            'To: ' . $this->addr($toEmail, $toName),
            'Subject: ' . $this->encodeHeader($subject),
            'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . $this->heloName() . '>',
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: 8bit',
            'Auto-Submitted: auto-generated',
        ];
        if (!empty($replyTo['email'])) {
            $headers[] = 'Reply-To: ' . $this->addr((string) $replyTo['email'], (string) ($replyTo['name'] ?? ''));
        }

        // Normalizácia na CRLF a „dot stuffing“ — riadok so samotnou bodkou
        // by inak predčasne ukončil telo správy.
        $body = str_replace(["\r\n", "\r", "\n"], ["\n", "\n", "\r\n"], $body);
        $body = preg_replace('/^\./m', '..', $body) ?? $body;

        return implode("\r\n", $headers) . "\r\n\r\n" . $body;
    }

    private function addr(string $email, string $name): string
    {
        $email = preg_replace('/[\r\n]/', '', $email) ?? '';
        if ($name === '') {
            return '<' . $email . '>';
        }
        return $this->encodeHeader($name) . ' <' . $email . '>';
    }

    /** RFC 2047 — aby diakritika v predmete neprišla rozsypaná. */
    private function encodeHeader(string $text): string
    {
        $text = preg_replace('/[\r\n]/', ' ', $text) ?? '';
        if (preg_match('/[\x80-\xFF]/', $text)) {
            return '=?UTF-8?B?' . base64_encode($text) . '?=';
        }
        return $text;
    }

    // ── Nízka úroveň ─────────────────────────────────────────────────────
    private function cmd(string $line, array $expect): string
    {
        $this->write($line . "\r\n");
        // Heslá nikdy nelogujeme.
        $this->trace[] = '> ' . (preg_match('/^(AUTH|[A-Za-z0-9+\/=]{16,})/', $line) ? '[skryté]' : $line);
        return $this->expect($expect);
    }

    private function write(string $data): void
    {
        if ($this->conn === null || @fwrite($this->conn, $data) === false) {
            throw new \RuntimeException('Zápis do spojenia zlyhal.');
        }
    }

    private function expect(array $codes): string
    {
        $reply = '';
        while ($this->conn !== null && ($line = @fgets($this->conn, 1024)) !== false) {
            $reply .= $line;
            // Viacriadková odpoveď má za kódom pomlčku; posledný riadok medzeru.
            if (strlen($line) >= 4 && $line[3] === ' ') {
                break;
            }
        }
        $this->trace[] = '< ' . trim($reply);
        $code = (int) substr(trim($reply), 0, 3);
        if (!in_array($code, $codes, true)) {
            throw new \RuntimeException('Server odpovedal: ' . trim($reply));
        }
        return $reply;
    }

    private function close(): void
    {
        if ($this->conn !== null) {
            @fclose($this->conn);
            $this->conn = null;
        }
    }

    // ── Pohodlný obal ────────────────────────────────────────────────────
    /** Odošle správu podľa konfigurácie; pri nenastavenom SMTP len zaloguje. */
    public static function notify(string $subject, string $body, array $replyTo = [], ?string $to = null): bool
    {
        $cfg = pedia_config();
        if (empty($cfg['smtp']['host'])) {
            pedia_log('mail', 'SMTP nenastavené, správa neodoslaná: ' . $subject);
            return false;
        }
        $mailer = new self($cfg['smtp']);
        $ok = $mailer->send(
            $to ?? (string) ($cfg['mail']['to'] ?? ''),
            (string) ($cfg['mail']['to_name'] ?? ''),
            $subject,
            $body,
            (string) ($cfg['mail']['from'] ?? $cfg['smtp']['username'] ?? ''),
            (string) ($cfg['mail']['from_name'] ?? 'Web ambulancie'),
            $replyTo
        );
        pedia_log('mail', ($ok ? 'OK: ' : 'ZLYHALO: ') . $subject);
        if (!$ok) {
            pedia_log('mail', implode(' | ', array_slice($mailer->trace(), -4)));
        }
        return $ok;
    }

    /** Je nastavená druhá schránka na automatické potvrdenia? */
    public static function noreplyConfigured(): bool
    {
        $cfg = pedia_config();
        return !empty($cfg['smtp_noreply']['host']);
    }

    /**
     * Automatické potvrdenie odosielateľovi formulára.
     *
     * Ide z osobitnej schránky no-reply@, aby sa prípadné odpovede „do prázdna“
     * nemiešali do hlavnej schránky ambulancie. Hlavička Reply-To smeruje na
     * ambulanciu, takže kto na potvrdenie predsa len odpovie, neodpisuje do stien.
     */
    public static function confirm(string $toEmail, string $toName, string $subject, string $body): bool
    {
        $cfg = pedia_config();
        if (!self::noreplyConfigured()) {
            pedia_log('mail', 'no-reply schránka nie je nastavená, potvrdenie neodoslané');
            return false;
        }

        $mailer = new self($cfg['smtp_noreply']);
        $ok = $mailer->send(
            $toEmail,
            $toName,
            $subject,
            $body,
            (string) ($cfg['mail']['noreply_from'] ?? $cfg['smtp_noreply']['username'] ?? ''),
            (string) ($cfg['mail']['noreply_name'] ?? 'Detská ambulancia'),
            ['email' => (string) ($cfg['mail']['to'] ?? ''), 'name' => (string) ($cfg['mail']['to_name'] ?? '')]
        );
        pedia_log('mail', ($ok ? 'potvrdenie OK: ' : 'potvrdenie ZLYHALO: ') . $toEmail);
        if (!$ok) {
            pedia_log('mail', implode(' | ', array_slice($mailer->trace(), -4)));
        }
        return $ok;
    }
}
