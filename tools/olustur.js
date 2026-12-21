'use strict';
// AND web sitesinin sayfalarını üretir: index.html (İngilizce), tr/index.html
// (Türkçe), 404.html ve sitemap.xml. İki dil aynı şablondan çıkar, yapıları
// hiç ayrışmaz; metinler aşağıdaki M (sayfa) ve R (ana ekran kopyası)
// tablolarındadır. Kopyanın metinleri AND'ın çeviri kataloğundan (AND
// deposunda dil/ceviriler) alındı; uygulamanın ana ekranı değişirse burası da
// güncellenmeli. Kullanım: node tools/olustur.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pencere, IKONLAR } = require('./pencere');
const { gelistiriciSayfasi, YOL: GELISTIRICI_YOL } = require('./gelistirici');

const KOK = path.resolve(__dirname, '..');
// Sitenin ana adresi (Vercel): kanonik bağlantılar, paylaşım görselleri,
// sitemap.xml ve robots.txt buna göre yazılır. GitHub Pages aynı dosyaları
// and-community.github.io'da da sunar; kanonik adres arama motorlarına
// asıl adresi bildirir. Başka bir ana adres için:
// SITE_URL=https://ornek.org node tools/olustur.js
const SITE = (process.env.SITE_URL || 'https://and-community.vercel.app').replace(/\/+$/, '');
const ORG = 'https://github.com/AND-community';
const DEPO = `${ORG}/AND`;
const DOSYA = `${DEPO}/blob/main`;
// AND'ın Instagram hesapları: her sayfa kendi dilindeki hesaba bağlanır.
const INSTAGRAM = { en: 'https://www.instagram.com/andcomunity.en/', tr: 'https://www.instagram.com/andcomunity.tr/' };
const SURUM = 'v1.3.9';
const GUNCELLEME = '2026-12-22';
const IMZA_ANAHTARI = '40f36782755018ac90475013594691b41886813ab842148d537b4f44fddd89a4';

const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const a = (href, metin, ek = '') => `<a href="${e(href)}"${ek}>${metin}</a>`;
// kod, metindeki `komut` parçalarını <code> yapar; metnin geri kalanı kaçırılır
// (bağlantı içeren metinler zaten HTML'dir, onlarda yalnızca dönüşüm yapılır).
const kod = (s) => (s.includes('<a ') ? s : e(s)).replace(/`([^`]+)`/g, '<code>$1</code>');

// AND'ın logosu (küre) ve ondan üretilen simgeler: node tools/simge-uret.js
const SIMGELER = `<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/assets/img/logo.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">`;
const MARKA = '<img src="/assets/img/logo.png" width="28" height="28" alt=""><span class="hap" translate="no">AND</span>';
const dosyaSurum = (yol) => crypto.createHash('sha256').update(fs.readFileSync(path.join(KOK, yol))).digest('hex').slice(0, 8);
const CSS_YOL = `/assets/css/site.css?v=${dosyaSurum('assets/css/site.css')}`;
const JS_YOL = `/assets/js/site.js?v=${dosyaSurum('assets/js/site.js')}`;

// AND'ın yerleşik temaları (internal/ui/theme.go Presets): vurgu, seçim
// zemini, kişi adı ve rozet renkleri; site.css'teki tema blokları aynı
// değerleri kullanır.
const TEMALAR = [
  { id: 'klasik', tr: 'Klasik', en: 'Classic', renk: ['#5f5fff', '#5f00ff', '#5fffd7', '#0087ff'] },
  { id: 'turkuaz', tr: 'Turkuaz', en: 'Turquoise', renk: ['#5fd7d7', '#005f5f', '#ffaf87', '#af87ff'] },
  { id: 'gece-moru', tr: 'Gece Moru', en: 'Night Purple', renk: ['#875fff', '#5f00af', '#5fffd7', '#5fafff'] },
  { id: 'kehribar', tr: 'Kehribar', en: 'Amber', renk: ['#ffaf00', '#875f00', '#d7af87', '#87d7ff'] },
  { id: 'orman', tr: 'Orman', en: 'Forest', renk: ['#87d787', '#005f00', '#ffd7af', '#87d7ff'] },
  { id: 'gul', tr: 'Gül', en: 'Rose', renk: ['#ff87af', '#af005f', '#ffd7af', '#87d7ff'] },
  { id: 'okyanus', tr: 'Okyanus', en: 'Ocean', renk: ['#00afff', '#005f87', '#87ffd7', '#ffaf5f'] },
  { id: 'gun-batimi', tr: 'Gün Batımı', en: 'Sunset', renk: ['#ff875f', '#af0000', '#ffd787', '#af87ff'] },
  { id: 'lavanta', tr: 'Lavanta', en: 'Lavender', renk: ['#d7afff', '#5f5faf', '#afd7d7', '#ffafd7'] },
  { id: 'mono', tr: 'Mono', en: 'Mono', renk: ['#eeeeee', '#585858', '#d0d0d0', '#bcbcbc'] },
];

// ui.LogoArt
const LOGO = [
  ' █████╗ ███╗   ██╗██████╗',
  '██╔══██╗████╗  ██║██╔══██╗',
  '███████║██╔██╗ ██║██║  ██║',
  '██╔══██║██║╚██╗██║██║  ██║',
  '██║  ██║██║ ╚████║██████╔╝',
  '╚═╝  ╚═╝╚═╝  ╚═══╝╚═════╝',
];

// og.html'deki amblem: bloklar vurgu, gölgeler seçim renginde.
function amblem() {
  return LOGO.map((s) => s.replace(/█+|[^█ ]+/g, (m) => (m[0] === '█' ? `<span class="d">${m}</span>` : `<span class="g">${m}</span>`))).join('\n');
}

// ─── Ağ çizimi ("Nasıl çalışır") ────────────────────────────────────────────

const k = (s) => `<span class="k">${s}</span>`;
const s_ = (s) => `<span class="s">${s}</span>`;
const n_ = (s) => `<span class="n">${s}</span>`;
const m_ = (s) => `<span class="m">${s}</span>`;

function cizim(dil) {
  if (dil === 'en') {
    return [
      k('╭───────╮') + m_('  signed  ') + s_('╭────────╮') + '        ' + s_('╭────────╮'),
      k('│  you  │') + k(' ───────▶ ') + s_('│') + ' node A ' + s_('│') + k(' ─────▶ ') + s_('│') + ' node C ' + s_('│'),
      k('╰───┬───╯') + '          ' + s_('╰───') + k('┬') + s_('────╯') + '        ' + s_('╰────────╯'),
      '    ' + k('│') + ' '.repeat(18) + k('│'),
      '    ' + k('│') + ' '.repeat(18) + k('▼'),
      '    ' + k('│') + ' '.repeat(14) + s_('╭────────╮') + '        ' + s_('╭────────╮'),
      '    ' + k('╰────────────▶ ') + s_('│') + ' node B ' + s_('│') + n_(' ┄┄┄┄▶  ') + s_('│') + ' node D ' + s_('│'),
      ' '.repeat(19) + s_('╰────────╯') + n_('  sync  ') + s_('╰────────╯'),
      ' '.repeat(37) + m_('was offline'),
    ].join('\n');
  }
  return [
    k('╭───────╮') + m_('  imza    ') + s_('╭─────────╮') + '         ' + s_('╭─────────╮'),
    k('│  sen  │') + k(' ───────▶ ') + s_('│') + ' düğüm A ' + s_('│') + k(' ──────▶ ') + s_('│') + ' düğüm C ' + s_('│'),
    k('╰───┬───╯') + '          ' + s_('╰────') + k('┬') + s_('────╯') + '         ' + s_('╰─────────╯'),
    '    ' + k('│') + ' '.repeat(19) + k('│'),
    '    ' + k('│') + ' '.repeat(19) + k('▼'),
    '    ' + k('│') + ' '.repeat(14) + s_('╭─────────╮') + '         ' + s_('╭─────────╮'),
    '    ' + k('╰────────────▶ ') + s_('│') + ' düğüm B ' + s_('│') + n_(' ┄┄┄┄┄▶  ') + s_('│') + ' düğüm D ' + s_('│'),
    ' '.repeat(19) + s_('╰─────────╯') + n_(' senkron ') + s_('╰─────────╯'),
    ' '.repeat(39) + m_('çevrimdışıydı'),
  ].join('\n');
}

// ─── Sayfa metinleri ────────────────────────────────────────────────────────

const M = {
  en: {
    dil: 'en', yerel: 'en_US', yol: '/', diger: { dil: 'tr', yol: '/tr/', ad: 'Türkçe' },
    baslik: 'AND: a serverless peer-to-peer core',
    aciklama: 'AND is a free, open-source peer-to-peer core with cryptographic identity, sandboxed .and WebAssembly plugins, encrypted direct channels and passwordless web login for desktop, Android and terminal. No accounts and no central server.',
    ogResim: '/assets/img/og.png',
    ogAlt: 'The AND emblem and the line: a peer-to-peer core with no server in the middle.',
    atla: 'Skip to content', ana: 'AND home', navEtiket: 'Main', altNavEtiket: 'Footer', gelistiriciAdi: 'Developers',
    nav: [['features', 'Core'], ['how-it-works', 'How it works'], ['get-and', 'Get AND'], ['security', 'Security'], ['questions', 'Questions']],
    h1: 'A peer-to-peer core with no server in the middle.',
    ozet: 'AND turns your computer or phone into an independent node. Cryptographic identity, encrypted peer-to-peer sync, sandboxed .and WebAssembly plugins and passwordless web login run directly on your device — no accounts, no cloud backend and no central server.',
    cta1: 'Get AND', cta2: 'Source code on GitHub',
    cekirdekOzetBaslik: 'Core capabilities',
    cekirdekOzet: ['libp2p P2P', 'Ed25519 Identity', 'WASM/WASI .and', 'and:// Web Login', '5 Platforms', 'GNU AGPL-3.0'],
    ekranBaslik: 'AND’s desktop shell',
    ekranNot: 'This is AND’s desktop shell, drawn in HTML with the app’s own colours and text. Explore the core’s plugins, network node, cryptographic identity, themes and modules, or run the full-screen terminal interface with `and --terminal`.',
    tema: 'Theme',
    temaAciklama: 'The same ten themes as in AND’s Settings › Appearance. The one you pick colours this page and the window above, and this browser remembers it.',
    menu: 'Menu',
    ag: {
      etiket: 'A network of computers running AND, connected to each other with nothing in the middle. A signed record you emit hops from node to node until peers have it.',
      orta: 'no server', sen: 'you',
      not: 'Each dot is a device running the AND core. The middle stays empty.',
    },
    ozellik: {
      id: 'features', baslik: 'What’s in the core',
      giris: 'AND keeps the core compact and verifies everything locally on your device — modular capabilities plug right in on top.',
      liste: [
        ['Peer-to-peer core (`libp2p`)', 'Public DHT and local mDNS discovery, TLS 1.3 and Noise encrypted streams, NAT hole-punching and relay fallback, automatic offline sync and a local SQLite store with nothing central in between.'],
        ['Cryptographic identity', 'An Ed25519 key pair generated from 128 bits of randomness on your device and locked with Argon2id and AES-256-GCM. Only your 32-character recovery code can restore it.'],
        ['Sign in with AND (`and://`)', `Websites ask your local node instead of storing passwords or tracking e-mail addresses. Each site receives a distinct Ed25519 key signed locally; ${a(GELISTIRICI_YOL.en, 'add the button to your site')}.`],
        ['Cross-platform native core', 'One Go core powers native windows on Windows (WebView2 + tray), Linux (CGo-free GTK3/WebKit2GTK, embedded PTY, optional AppIndicator3 tray and single-instance focus), macOS (`AND.app`), Android APK, unsigned iOS IPA, and the terminal interface (`and --terminal`).'],
        ['Encrypted direct channels', 'Peer-to-peer messages travel over end-to-end encrypted streams. If a peer is offline, AND queues delivery for up to 7 days until they reconnect.'],
        ['Approval-gated file transfer', 'Send files straight to a peer over libp2p with high-speed pipelined chunk transfers. Nothing writes to disk without the recipient’s explicit approval, and interrupted transfers resume cleanly.'],
        ['Portable `.and` plugin runtime (WASM/WASI)', 'Single-file community plugins run across Windows, Linux, macOS and Android inside an isolated sandbox (64 MiB RAM limit, 64 MiB `/data` quota, live memory tracking, Ed25519 developer signatures + TOFU pinning, one-click restart and `update_url` updates). Install via double-click, drag-and-drop, HTTPS link or `and plugin install`.'],
        ['Modular official extensions', 'Install only what you need in one click from Settings › Plugins on desktop and Android — Private Chat, Website, Gazetez, Admin Panel and DeltaX — alongside the built-in community feed and enhanced notification center (timed Do Not Disturb, sound toggle, search and grouping).'],
        ['Signed auto-updates', 'Official releases verify SHA-256 checksums and Ed25519 signatures automatically before replacing anything, including `.deb` installs on Linux via user overlay and `and update`.'],
        ['Themes and 6 languages', 'Ten built-in themes with OKLab custom accent colour derivation, plus Turkish, English, German, Spanish, French and Russian interfaces synced across shell and plugins.'],
        ['Local Plugin API & SDK', 'Every plugin runs against a scoped local HTTP/JSON bridge with its own token, draws native UI components declaratively and scaffolds in seconds with `and plugin new`.'],
        ['Developer ecosystem', `Connect Visual Studio Code to your live core for in-editor workflows, index public state as a read-only node with ${a(`${ORG}/and-arama-motoru`, 'AND Search Engine')}, collaborate with DeltaX peer repositories, and build on the open protocol.`],
      ],
    },
    nasil: {
      id: 'how-it-works', baslik: 'How the core works',
      giris: 'AND has no backend server to send things to. Every device running the core is an independent node that verifies signatures locally, keeps a SQLite state copy and syncs directly with peers.',
      adimlar: [
        ['You sign with your key.', 'Your node signs outgoing state, messages and web logins locally with your Ed25519 private key and shares them with connected peers.'],
        ['Every node verifies.', 'Receiving nodes check cryptographic signatures before writing anything to storage, discarding unsigned or tampered payloads.'],
        ['Each node stores locally', 'in its own WAL-backed SQLite database; ephemeral network records clean themselves up automatically.'],
        ['Offline nodes catch up', 'on reconnect by exchanging missing signed state hashes directly with peers, with zero central coordinator.'],
      ],
      cizimEtiket: 'Diagram: you send a signed record to node A and node B; node A forwards it to node C; node D, which was offline, later syncs it from node B.',
      cizimAlt: 'There’s no server in this picture: every box is an independent AND node.',
      son: 'Nodes find each other through the public libp2p DHT on the internet and through mDNS on your local network. AND remembers the nodes it has met and asks them for others. Connections are encrypted (TLS 1.3 or Noise). Behind a NAT, AND first tries to connect directly; otherwise a relay carries the encrypted traffic, but it can’t read it.',
    },
    kurulum: {
      id: 'get-and', baslik: 'Get AND',
      giris: 'AND runs on Windows, Linux, macOS and Android. On Windows it installs as a desktop app in one click (WebView2 window, Start Menu & Desktop shortcuts, system tray support and clean uninstall in Windows Settings). On Linux (`.deb`, `.tar.gz`, or one-command `install.sh`) it opens directly in its own native GTK3/WebKit2GTK window (dark mode, external links, single-instance focus, embedded PTY, optional AppIndicator3 system tray; falling back to Chromium `--app` or your browser) with localized XDG `.desktop` shortcuts, autostart, `.and` & `and://` handlers, automatic in-app updates (even for `.deb` installs), and `and update` in the terminal (which also updates installed official plugins); on macOS (`AND.app`) it uses a standalone Chromium `--app` window or your browser; on Android it runs as a standalone app (`AND-android.apk`), and each release publishes an unsigned `AND-ios-unsigned.ipa` alongside the SwiftUI/`WKWebView` iOS project. In any terminal, `and --terminal` opens the terminal interface.',
      yedek: `Every release has a one-click Windows installer, Linux \`.deb\` packages, macOS \`AND.app\` archives, Android APK, unsigned iOS \`AND-ios-unsigned.ipa\`, and platform archives on the ${a(`${DEPO}/releases`, 'Releases page')}.`,
      derleBaslik: 'Build from source',
      derle: 'You need Go 1.26.4 or later. One command builds the entire AND core:',
      derleSon: `On Windows, add .exe to the output names and run and.exe. The ${a(`${DEPO}#building-from-source`, 'README')} covers every plugin and build option.`,
    },
    guvenlik: {
      id: 'security', baslik: 'Security',
      giris: 'AND is built so that you don’t have to trust a server, and it tells you plainly what others can see.',
      liste: [
        ['Your identity', 'An Ed25519 key pair made on your computer from 128 bits of randomness and stored encrypted with your password (Argon2id and AES-256-GCM). The 32-character recovery code you get when you create it is the only way to restore it.'],
        ['Signatures', 'Every shared record, module update and moderation decision is cryptographically signed. Nodes reject anything unsigned or altered.'],
        ['What’s public', 'Public network modules, profiles and published pages replicate to connected nodes. AND is pseudonymous, not anonymous; peers you connect to can see your IP address.'],
        ['Private messages', 'They travel over a direct, encrypted connection, and your message history is stored encrypted on your computer.'],
        ['Updates', 'Before replacing anything, an official release checks the release’s SHA-256 checksums and their Ed25519 signature. Builds you make from source never update themselves.'],
        ['Plugins', 'Portable `.and` community plugins run inside an isolated WebAssembly/WASI sandbox (64 MiB memory limit, 64 MiB `/data` storage quota, and read-only `/assets`) without raw OS or disk access. Packages support Ed25519 developer signatures covering every bundled file and Trust-On-First-Use key pinning on updates; AND verifies screens before drawing them and keeps API keys outside guest memory.'],
        ['The interface', 'The desktop interface is served only on 127.0.0.1, to a window that opens with a one-time code, under a strict Content Security Policy; content from the network is never treated as HTML. In the terminal, text from the network is cleaned of escape sequences and control characters before it’s drawn.'],
        ['Telemetry', 'None. AND doesn’t collect or send usage data or crash reports.'],
      ],
      anahtar: 'Release signing key (Ed25519):',
      son: `Found a vulnerability? Please report it privately, as described in the ${a(`${DOSYA}/SECURITY.md`, 'security policy')} (in Turkish).`,
    },
    projeler: {
      id: 'projects', baslik: 'Projects',
      giris: `AND is split into a few repositories in the ${a(ORG, 'AND-community')} organisation on GitHub.`,
      liste: [
        ['AND', DEPO, 'the peer-to-peer core runtime, .and WebAssembly/WASI plugin engine, cross-platform desktop/Android/iOS/terminal app, official extensions and the VS Code extension'],
        ['DeltaX', `${ORG}/DeltaX`, 'private groups with their own version control'],
        ['and-arama-motoru', `${ORG}/and-arama-motoru`, 'AND Search Engine'],
        ['and-community.github.io', `${ORG}/and-community.github.io`, 'this website'],
      ],
    },
    sorular: {
      id: 'questions', baslik: 'Questions',
      liste: [
        ['Is AND anonymous?', 'No. AND is pseudonymous: you appear under a name and a key rather than your real identity, but the nodes you connect to can see your IP address. AND doesn’t hide it for you.'],
        ['Do I need a server, a domain or an account?', 'No. Install AND, pick a name and a password, and your device becomes a live node on the network.'],
        ['How does the modular core work?', 'AND ships a lean core with cryptographic identity, peer-to-peer transport, storage and built-in community sync. Optional modules (Private Chat, Website, Gazetez, Admin Panel, DeltaX) and `.and` WebAssembly plugins install cleanly in one click only when you enable them.'],
        ['I forgot my password.', 'On the login screen click “Restore your identity” (ctrl+r in the terminal interface) and type your recovery code. AND restores your identity and asks for a new password.'],
        ['I lost my recovery code.', 'If you still know your password, open the terminal interface (`and --terminal`), go to Settings, then the Info tab, and press m to show the code. If you’ve lost both, nobody can restore your identity: it never leaves your computer.'],
        ['Which systems does it run on?', 'Windows, Linux, macOS and Android (plus an iOS SwiftUI/WKWebView project and `AND-ios-unsigned.ipa`). On Windows AND opens in its own WebView2 window (with system tray support); on Linux (`.deb`, `install.sh` and XDG desktop/autostart integration) it opens its own native GTK3/WebKit2GTK window (embedded PTY, optional AppIndicator3 system tray and single-instance focus; falling back to an isolated Chromium `--app` window) and updates automatically in-app or via `and update`; on macOS (`AND.app` and LaunchAgent) it opens an isolated Chromium `--app` window or the default browser. The terminal interface works anywhere, and Android runs natively with background sync.'],
        ['Windows shows “Windows protected your PC” (SmartScreen). Is it safe?', 'Yes. AND is 100% open source under GNU AGPL-3.0, and every release is built transparently on GitHub Actions with SHA-256 checksums and an Ed25519 signature. Windows SmartScreen warns on new open-source binaries that don’t carry a paid EV Authenticode certificate. Click “More info” → “Run anyway” to install, and optionally verify the file against `SHA256SUMS.txt` and `SHA256SUMS.txt.sig` using the key in the Security section.'],
        ['Is it free?', 'Yes. AND is free software under the GNU AGPL-3.0: you can use, study, change and share it. If you run a modified version for others over a network, you have to offer them its source code.'],
        ['Can I write my own plugin?', `Yes. Package a cross-platform <code>.and</code> WebAssembly/WASI bundle or native extension talking to AND’s local HTTP API with its own scoped token and declarative UI components. <code>and plugin new</code> creates a working project and <code>and plugin install</code> tests it locally; the ${a(`${DOSYA}/PLUGINS.md`, 'plugin guide')} explains the rest.`],
        ['Who moderates?', 'The founder, whose key is built into AND, and moderators appointed with signed certificates that can be revoked at any time; every node checks each decision’s signature.'],
        ['Can I sign in to websites with AND?', `Yes, on sites with a “Sign up with AND” button: you confirm in AND, and the site gets an identity made only for it, without a password or an e-mail address. Sites can’t match you with each other. Run a website? ${a(GELISTIRICI_YOL.en, 'Add the button to your site')}.`],
      ],
    },
    katki: {
      id: 'contribute', baslik: 'Contribute',
      metin: 'AND is developed in the open on GitHub. Report bugs and suggest features in the issue tracker, and read the contribution guide (in Turkish) before you send a pull request. For news and short videos, follow @andcomunity.en on Instagram.',
      baglantilar: [[`${DEPO}/issues`, 'Issues'], [`${DOSYA}/CONTRIBUTING.md`, 'Contribution guide'], [`${DOSYA}/CODE_OF_CONDUCT.md`, 'Code of conduct'], [INSTAGRAM.en, 'Instagram']],
    },
    alt: {
      lisans: 'AND is free software under the GNU AGPL-3.0. © 2026 AND contributors.',
      baglantilar: [[DEPO, 'GitHub'], [INSTAGRAM.en, 'Instagram'], [`${DEPO}/releases`, 'Releases'], [`${DOSYA}/SECURITY.md`, 'Security policy'], [GELISTIRICI_YOL.en, 'Sign in with AND for websites']],
      gizlilik: 'This site sets no cookies and has no analytics. To show the latest release it asks GitHub’s API; nothing else is loaded from another server.',
    },
  },
  tr: {
    dil: 'tr', yerel: 'tr_TR', yol: '/tr/', diger: { dil: 'en', yol: '/', ad: 'English' },
    baslik: 'AND: ortada sunucu olmayan eşten eşe çekirdek',
    aciklama: 'AND, masaüstü, Android ve terminal için ücretsiz ve açık kaynaklı eşten eşe bir çekirdektir: kriptografik kimlik, yalıtılmış .and WebAssembly eklentileri, şifreli doğrudan kanallar ve parolasız web girişi. Hesap yok, merkezi sunucu yok.',
    ogResim: '/assets/img/og-tr.png',
    ogAlt: 'AND amblemi ve “Ortada sunucu olmayan eşten eşe çekirdek.” cümlesi.',
    atla: 'İçeriğe geç', ana: 'AND ana sayfa', navEtiket: 'Ana menü', altNavEtiket: 'Alt bilgi', gelistiriciAdi: 'Geliştiriciler',
    nav: [['neler-var', 'Çekirdek'], ['nasil-calisir', 'Nasıl çalışır'], ['kurulum', 'Kurulum'], ['guvenlik', 'Güvenlik'], ['sorular', 'Sorular']],
    h1: 'Ortada sunucu olmayan eşten eşe çekirdek.',
    ozet: 'AND, bilgisayarını ya da telefonunu bağımsız bir ağ düğümüne dönüştürür. Kriptografik kimlik, şifreli eşten eşe eşitleme, yalıtılmış .and WebAssembly eklentileri ve parolasız web girişi doğrudan cihazında çalışır — hesap yok, bulut yok, merkezi sunucu yok.',
    cta1: 'AND’ı kur', cta2: 'GitHub’da kaynak kodu',
    cekirdekOzetBaslik: 'Çekirdek bileşenleri',
    cekirdekOzet: ['libp2p P2P', 'Ed25519 Kimlik', 'WASM/WASI .and', 'and:// Web Girişi', '5 Platform', 'GNU AGPL-3.0'],
    ekranBaslik: 'AND’ın masaüstü kabuğu',
    ekranNot: 'Bu, AND’ın masaüstü kabuğu; uygulamanın kendi renkleri ve metinleriyle HTML olarak çizildi. Çekirdeğin eklentilerini, ağ düğümünü, kriptografik kimliğini, temalarını ve modüllerini gezebilir ya da `and --terminal` ile tam ekran terminal arayüzünü açabilirsin.',
    tema: 'Tema',
    temaAciklama: 'AND’ın Ayarlar › Görünüm ekranındaki on tema. Seçtiğin tema bu sayfayı ve yukarıdaki pencereyi boyar; bu tarayıcı onu hatırlar.',
    menu: 'Menü',
    ag: {
      etiket: 'Birbirine bağlı, AND çalıştıran cihazlardan oluşan bir ağ; ortada hiçbir şey yok. Ürettiğin imzalı bir kayıt düğümden düğüme atlayarak eşlere ulaşır.',
      orta: 'sunucu yok', sen: 'sen',
      not: 'Her nokta AND çekirdeğini çalıştıran bir cihaz. Ortası hep boş.',
    },
    ozellik: {
      id: 'neler-var', baslik: 'Çekirdek neler sunar',
      giris: 'AND çekirdeği sade kalır ve her şeyi cihazında yerel olarak doğrular — modüler yetenekler ise üzerine eklenti olarak bağlanır.',
      liste: [
        ['P2P ağ çekirdeği (`libp2p`)', 'Herkese açık DHT ve yerel ağda mDNS keşfi, TLS 1.3 ve Noise şifreli akışlar, NAT delme ve röle desteği, çevrimdışı senkronizasyon ve yerel SQLite veritabanı — ortada tek bir sunucu olmadan.'],
        ['Kriptografik kimlik', 'Cihazında 128 bit rastgelelikten üretilen, Argon2id ve AES-256-GCM ile şifrelenen Ed25519 anahtar çifti. Yalnızca 32 karakterlik kurtarma kodunla geri yüklenir; hesap ya da e-posta yoktur.'],
        ['AND ile web girişi (`and://`)', `Web siteleri parola tutmak ya da e-posta toplamak yerine yerel düğümüne sorar; her siteye özel Ed25519 anahtarı cihazında imzalanır. ${a(GELISTIRICI_YOL.tr, 'Düğmeyi sitene ekle')}.`],
        ['Çok platformlu yerel çekirdek', 'Tek bir Go çekirdeği Windows’ta (WebView2 + tepsi), Linux’ta (CGo gerektirmeyen GTK3/WebKit2GTK, gömülü PTY, isteğe bağlı AppIndicator3 tepsisi ve tek örnek pencere odaklama), macOS’ta (`AND.app`), Android APK’da, imzasız iOS IPA’da ve terminalde (`and --terminal`) çalışır.'],
        ['Şifreli doğrudan kanallar', 'Eşler arası iletiler uçtan uca şifreli akışlarla doğrudan gider. Karşı taraf çevrimdışıysa çekirdek mesajı 7 güne kadar bekletip bağlandığında teslim eder.'],
        ['Onaylı dosya aktarımı', 'Hızlı, ardışık parçalı aktarımla doğrudan libp2p üzerinden dosya gönder. Alıcı açıkça onaylamadan diske hiçbir şey yazılmaz; yarıda kalan aktarım kaldığı yerden sürer.'],
        ['Taşınabilir `.and` eklenti motoru (WASM/WASI)', 'Tek dosyalık topluluk eklentileri Windows, Linux, macOS ve Android’de yalıtılmış sanal alanda (64 MiB RAM sınırı, 64 MiB `/data` kotası, canlı bellek takibi, Ed25519 geliştirici imzası + TOFU sabitleme, tek tıkla yeniden başlatma ve `update_url` güncellemeleri) çalışır; çift tık, sürükle-bırak, HTTPS ya da `and eklenti kur` ile kurulur.'],
        ['Modüler resmi araçlar', 'Çekirdek tek başına hafif kalır; masaüstünde ve Android’de Ayarlar › Eklentiler’den Özel Chat, Site, Gazetez, Yönetici Paneli ve DeltaX modüllerini yerleşik topluluk akışı ve gelişmiş bildirim merkezi (süreli Rahatsız Etme, ses kontrolü, arama ve gruplama) ile tek tıkla ekleyebilirsin.'],
        ['İmzalı otomatik güncellemeler', 'Resmi sürümler SHA-256 özetlerini ve Ed25519 imzasını doğrulamadan hiçbir dosyayı değiştirmez; Linux’ta `.deb` kurulumları dahil arka planda ya da `and guncelle` ile güncellenir.'],
        ['Temalar ve 6 dil', 'OKLab renk türetmeli özel vurgu rengi desteğiyle on yerleşik tema; kabuk ve eklentilerle uyumlu Türkçe, İngilizce, Almanca, İspanyolca, Fransızca ve Rusça arayüz.'],
        ['Yerel eklenti API’si ve SDK', 'Her eklenti kendi kapsamlı belirteciyle yerel HTTP/JSON köprüsü üzerinden konuşur, bileşen tabanlı yerel arayüz çizer ve `and eklenti yeni` ile saniyeler içinde oluşturulur.'],
        ['Geliştirici ekosistemi', `VS Code uzantısıyla yerel çekirdeğe bağlan, ${a(`${ORG}/and-arama-motoru`, 'AND Arama Motoru')} ile ağı salt-okunur düğüm olarak indeksle, DeltaX ile şifreli eşler arası sürüm kontrolü yap ve açık protokolün üzerine geliştir.`],
      ],
    },
    nasil: {
      id: 'nasil-calisir', baslik: 'Çekirdek nasıl çalışır',
      giris: 'AND’ın veri göndereceği bir arka uç sunucusu yoktur. Çekirdeği çalıştıran her cihaz imzaları yerel olarak doğrulayan, SQLite durumunu tutan ve eşleriyle doğrudan eşitleşen bağımsız bir düğümdür.',
      adimlar: [
        ['Anahtarınla imzalarsın.', 'Düğümün giden durum kayıtlarını, iletileri ve web girişlerini yerel Ed25519 özel anahtarınla imzalayıp bağlı eşlerle paylaşır.'],
        ['Her düğüm doğrular.', 'Alan düğümler veriyi kaydetmeden önce kriptografik imzayı denetler; imzasız ya da değiştirilmiş paketleri reddeder.'],
        ['Her düğüm yerel tutar', 'kendi WAL destekli SQLite veritabanında; geçici ağ kayıtları süresi dolduğunda kendiliğinden temizlenir.'],
        ['Çevrimdışı düğüm yetişir', 'yeniden bağlandığında eksik imzalı durum özetlerini doğrudan eşleriyle değiş tokuş ederek, merkezi bir koordinatör olmadan.'],
      ],
      cizimEtiket: 'Diyagram: İmzalı bir kaydı düğüm A’ya ve düğüm B’ye gönderiyorsun; düğüm A onu düğüm C’ye iletiyor; çevrimdışı olan düğüm D kaydı sonra düğüm B’den senkronluyor.',
      cizimAlt: 'Bu çizimde sunucu yok: her kutu bağımsız bir AND düğümü.',
      son: 'Düğümler birbirini internette herkese açık libp2p DHT’si, yerel ağda mDNS ile bulur. AND tanıştığı düğümleri hatırlar ve onlardan başkalarını öğrenir. Bağlantılar şifrelidir (TLS 1.3 ya da Noise). NAT arkasındaysan AND önce doğrudan bağlanmayı dener; olmazsa şifreli trafiği bir röle taşır ama okuyamaz.',
    },
    kurulum: {
      id: 'kurulum', baslik: 'Kurulum',
      giris: 'AND, Windows, Linux, macOS ve Android’de çalışır. Windows’ta klasörlerle uğraşmadan tek tıkla masaüstü uygulaması olarak kurulur (WebView2 penceresi, Başlat Menüsü ve Masaüstü kısayolu, sistem tepsisi ve Ayarlar’dan kaldırma). Linux’ta (`.deb`, `.tar.gz` ya da tek komutluk `kur.sh`) CGo gerektirmeyen yerel GTK3/WebKit2GTK penceresinde (koyu tema, dış bağlantı yönlendirme, tek örnek odaklama, gömülü PTY ve isteğe bağlı AppIndicator3 sistem tepsisi; yoksa yalıtılmış Chromium `--app` penceresinde veya tarayıcıda) açılır; yerel XDG `.desktop` kısayolları, otomatik başlatma, `.and` + `and://` ilişkilendirmesi, `.deb` kurulumlarında bile uygulama içi otomatik güncelleme ve kurulu resmi eklentileri de güncelleyen terminalde `and guncelle` komutu sunar. macOS’ta (`AND.app`) kurulu Chromium tarayıcıyla `--app` penceresinde ya da tarayıcıda açılır; Android’de `AND-android.apk` olarak kurulur ve her sürümde imzasız `AND-ios-unsigned.ipa` paketi ile SwiftUI/`WKWebView` iOS projesi yayımlanır. Herhangi bir terminalde `and --terminal` terminal arayüzünü açar.',
      yedek: `Her sürümde Windows kurulum programı, Linux \`.deb\` paketleri, macOS \`AND.app\` arşivleri, Android APK, imzasız iOS \`AND-ios-unsigned.ipa\` paketi ve platform arşivleri vardır: ${a(`${DEPO}/releases`, 'Sürümler sayfası')}.`,
      derleBaslik: 'Kaynaktan derle',
      derle: 'Go 1.26.4 ya da üzeri gerekir. Tek bir komut tüm AND çekirdeğini derler:',
      derleSon: `Windows’ta derlenen dosya adlarına .exe ekle ve and.exe’yi çalıştır. Bütün eklentiler ve derleme seçenekleri ${a(`${DOSYA}/README.tr.md#kaynaktan-derleme`, 'README’de')}.`,
    },
    guvenlik: {
      id: 'guvenlik', baslik: 'Güvenlik',
      giris: 'AND, bir sunucuya güvenmek zorunda kalmaman için tasarlandı ve başkalarının neyi görebildiğini açıkça söyler.',
      liste: [
        ['Kimliğin', 'Bilgisayarında 128 bit rastgelelikten üretilen bir Ed25519 anahtar çifti; parolanla şifrelenerek (Argon2id ve AES-256-GCM) saklanır. Kimliği oluştururken aldığın 32 karakterlik kurtarma kodu, onu geri getirmenin tek yoludur.'],
        ['İmzalar', 'Her paylaşılan kayıt, modül güncellemesi ve moderasyon kararı kriptografik olarak imzalanır. Düğümler imzasız ya da değiştirilmiş her veriyi reddeder.'],
        ['Herkese açık olan', 'Herkese açık ağ modülleri, profiller ve yayınlanan sayfalar bağlı düğümlere çoğaltılır. AND anonim değil, takma adlıdır; bağlandığın eşler IP adresini görebilir.'],
        ['Özel mesajlar', 'Doğrudan, şifreli bir bağlantıyla gider; mesaj geçmişin bilgisayarında şifreli saklanır.'],
        ['Güncellemeler', 'Resmi bir sürüm, hiçbir şeyi değiştirmeden önce sürümün SHA-256 özetlerini ve onların Ed25519 imzasını denetler. Kaynaktan derlediğin sürümler kendini hiç güncellemez.'],
        ['Eklentiler', 'Taşınabilir `.and` topluluk eklentileri yalıtılmış WebAssembly/WASI sanal alanında (64 MiB bellek sınırı, 64 MiB `/data` depolama kotası ve salt-okunur `/assets` klasörü) çalışır; işletim sistemine veya diğer dosyalara doğrudan erişemez. Paketler içindeki tüm dosyalar Ed25519 geliştirici imzası ve ilk kurulum anahtarı sabitlemesi (TOFU) ile korunur; API anahtarı konuk belleğine hiç verilmez ve ekranlar çizilmeden önce denetlenir.'],
        ['Arayüz', 'Masaüstü arayüzü yalnızca 127.0.0.1’de, tek kullanımlık bir kodla açılan pencereye ve sıkı bir içerik güvenliği politikasıyla sunulur; ağdan gelen içerik hiçbir zaman HTML sayılmaz. Terminalde, ağdan gelen metin ekrana basılmadan önce kaçış dizilerinden ve kontrol karakterlerinden temizlenir.'],
        ['Telemetri', 'Yok. AND kullanım verisi ya da hata raporu toplamaz, göndermez.'],
      ],
      anahtar: 'Sürüm imzalama anahtarı (Ed25519):',
      son: `Bir güvenlik açığı mı buldun? Lütfen ${a(`${DOSYA}/SECURITY.md`, 'güvenlik politikasında')} anlatıldığı gibi gizlice bildir.`,
    },
    projeler: {
      id: 'projeler', baslik: 'Projeler',
      giris: `AND, GitHub’daki ${a(ORG, 'AND-community')} organizasyonunda birkaç depoya ayrılmıştır.`,
      liste: [
        ['AND', DEPO, 'eşten eşe çekirdek çalışma zamanı, .and WebAssembly/WASI eklenti motoru, çok platformlu masaüstü/Android/iOS/terminal uygulaması, resmi modüller ve VS Code uzantısı'],
        ['DeltaX', `${ORG}/DeltaX`, 'kendi sürüm kontrol sistemiyle özel gruplar'],
        ['and-arama-motoru', `${ORG}/and-arama-motoru`, 'AND Arama Motoru'],
        ['and-community.github.io', `${ORG}/and-community.github.io`, 'bu web sitesi'],
      ],
    },
    sorular: {
      id: 'sorular', baslik: 'Sorular',
      liste: [
        ['AND anonim mi?', 'Hayır. AND takma adlıdır: gerçek kimliğinle değil bir ad ve bir anahtarla görünürsün, ama bağlandığın düğümler IP adresini görebilir. AND bunu senin için gizlemez.'],
        ['Sunucu, alan adı ya da hesap gerekiyor mu?', 'Hayır. AND’ı kur, bir ad ve parola seç; cihazın ağda canlı bir düğüm olarak çalışmaya başlar.'],
        ['Modüler çekirdek nasıl çalışır?', 'AND kriptografik kimlik, eşten eşe taşıma, yerel depolama ve yerleşik topluluk eşitlemesi sunan hafif bir çekirdekle gelir. İsteğe bağlı modüller (Özel Chat, Site, Gazetez, Yönetici Paneli, DeltaX) ve `.and` WebAssembly eklentileri yalnızca sen açtığında tek tıkla kurulur.'],
        ['Parolamı unuttum.', 'Giriş ekranında “Kimliğini geri yükle”ye tıkla (terminal arayüzünde ctrl+r) ve kurtarma kodunu yaz. AND kimliğini geri getirir ve yeni bir parola ister.'],
        ['Kurtarma kodumu kaybettim.', 'Parolanı hâlâ biliyorsan terminal arayüzünü aç (`and --terminal`), Ayarlar’da Bilgi sekmesine gel ve kodu göstermek için m’ye bas. İkisini de kaybettiysen kimliğini kimse geri getiremez: bilgisayarından hiç çıkmaz.'],
        ['Hangi sistemlerde çalışır?', 'Windows, Linux, macOS ve Android (ek olarak SwiftUI/WKWebView iOS projesi ve `AND-ios-unsigned.ipa`). Windows’ta AND, WebView2 sayesinde kendi penceresinde açılır; Linux’ta (`.deb`, `kur.sh` ve XDG entegrasyonuyla) kendi yerel GTK3/WebKit2GTK penceresinde (gömülü PTY, isteğe bağlı AppIndicator3 sistem tepsisi ve tek örnek odaklama; yoksa izole Chromium `--app` penceresinde) çalışır ve uygulama içinden ya da `and guncelle` ile otomatik güncellenir; macOS’ta `AND.app` paketi varsa izole `--app` penceresinde yoksa varsayılan tarayıcıda açılır. Terminal arayüzü her terminalde, Android uygulaması ise arka plan eşitlemesiyle bağımsız çalışır.'],
        ['Windows “Windows bilgisayarınızı korudu” (SmartScreen) uyarısı veriyor, güvenli mi?', 'Evet. AND, GNU AGPL-3.0 lisanslı %100 açık kaynaklı bir yazılımdır ve her sürüm GitHub Actions üzerinde şeffaf biçimde derlenip SHA-256 özetleri ile Ed25519 imzasıyla yayımlanır. Windows SmartScreen, ücretli EV Authenticode sertifikası taşımayan yeni açık kaynak programlarda bu uyarıyı gösterir. Kurmak için “Ek bilgi” → “Yine de çalıştır” adımlarını izleyebilir; istersen dosyayı Güvenlik bölümündeki anahtarla `SHA256SUMS.txt` ve `SHA256SUMS.txt.sig` üzerinden doğrulayabilirsin.'],
        ['Ücretsiz mi?', 'Evet. AND, GNU AGPL-3.0 ile lisanslı özgür bir yazılımdır: kullanabilir, inceleyebilir, değiştirebilir ve paylaşabilirsin. Değiştirdiğin bir sürümü ağ üzerinden başkalarına sunarsan kaynak kodunu da onlara sunman gerekir.'],
        ['Kendi eklentimi yazabilir miyim?', `Evet. Platform bağımsız bir <code>.and</code> WebAssembly/WASI paketi ya da AND’ın yerel HTTP API’siyle kendi kapsamlı belirteci üzerinden konuşan, bileşen tabanlı yerel bir eklenti hazırlayabilirsin. <code>and eklenti yeni</code> çalışan bir proje oluşturur ve <code>and eklenti kur</code> paketi yerelde kurar; gerisini ${a(`${DOSYA}/EKLENTILER.md`, 'eklenti rehberi')} anlatır.`],
        ['Moderasyonu kim yapar?', 'Anahtarı AND’ın içine gömülü olan kurucu ve kurucunun iptal edilebilir imzalı sertifikalarla atadığı moderatörler; her düğüm her kararın imzasını denetler.'],
        ['AND ile web sitelerine giriş yapabilir miyim?', `Evet, “AND ile kaydol” düğmesi olan sitelerde: AND’da onaylarsın; site de parola ya da e-posta adresi olmadan yalnızca kendisine özel bir kimlik alır. Siteler seni birbirleriyle eşleştiremez. Bir web siten mi var? ${a(GELISTIRICI_YOL.tr, 'Düğmeyi sitene ekle')}.`],
      ],
    },
    katki: {
      id: 'katki', baslik: 'Katkı',
      metin: 'AND, GitHub’da açık olarak geliştirilir. Hataları ve önerileri sorun takibine yaz; çekme isteği göndermeden önce katkı rehberini oku. Haberler ve kısa videolar için Instagram’da @andcomunity.tr hesabını takip et.',
      baglantilar: [[`${DEPO}/issues`, 'Sorunlar'], [`${DOSYA}/CONTRIBUTING.md`, 'Katkı rehberi'], [`${DOSYA}/CODE_OF_CONDUCT.md`, 'Davranış kuralları'], [INSTAGRAM.tr, 'Instagram']],
    },
    alt: {
      lisans: 'AND, GNU AGPL-3.0 ile lisanslı özgür bir yazılımdır. © 2026 AND katkıcıları.',
      baglantilar: [[DEPO, 'GitHub'], [INSTAGRAM.tr, 'Instagram'], [`${DEPO}/releases`, 'Sürümler'], [`${DOSYA}/SECURITY.md`, 'Güvenlik politikası'], [GELISTIRICI_YOL.tr, 'Web siteleri için AND ile giriş']],
      gizlilik: 'Bu site çerez kullanmaz ve ziyaretçi istatistiği tutmaz. Son sürümü göstermek için GitHub’ın API’sine sorar; başka hiçbir sunucudan bir şey yüklenmez.',
    },
  },
};

// ─── Simgeler ve giriş çizimi ───────────────────────────────────────────────

// Uygulamanın kendi simgeleri (tools/pencere.js IKONLAR) ve sitenin ihtiyaç
// duyduğu birkaç ek simge, aynı çizgi kalınlığıyla.
const SIMGE = {
  ...IKONLAR,
  ekran: 'M3 5h18v12H3zM8 21h8M12 17v4',
  mobil: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM12 17h.01',
  yenile: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',
  menu: 'M4 7h16M4 12h16M4 17h16',
};
const simge = (ad, sinif = 'simge') => `<svg class="${sinif}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SIMGE[ad]}"/></svg>`;

// Özellikler ızgarasında her maddenin simgesi (listeyle aynı sırada) ve
// geniş (iki sütunluk) maddeler.
const OZELLIK_SIMGELERI = ['ag', 'muhur', 'kalkan', 'ekran', 'sohbet', 'gonder', 'eklenti', 'belge', 'yenile', 'palet', 'kod', 'ara'];
const GENIS_OZELLIKLER = [0, 6, 11];

// Girişteki ağ: ortası boş bir halkanın çevresinde AND çalıştıran
// bilgisayarlar. "Sen"den çıkan bir mesaj, düğümden düğüme atlayarak herkese
// ulaşır; her atlama bir öncekinden ATLAMA saniye sonra başlar. Konumlar
// sabittir, iki dil aynı çizimi kullanır.
const AG_DUGUMLERI = [
  // [yarıçap, açı (derece, 0 = sağ, saat yönünde), ad]
  [150, -75], [156, -15, 'deniz'], [142, 45], [150, 105], [146, 165, 'sen'], [152, 225],
  [234, -105], [238, -45, 'ece'], [226, 15], [236, 75, 'kaan'], [228, 135], [240, 195, 'ada'],
];
const AG_BAGLARI = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
  ...[0, 1, 2, 3, 4, 5].flatMap((j) => [[6 + j, j], [6 + j, (j + 5) % 6]]),
  [6, 7], [8, 9], [10, 11],
];
const ATLAMA = 0.8;

function agCizimi(m) {
  const MERKEZ = [300, 280];
  const nokta = ([r, aci]) => [MERKEZ[0] + r * Math.cos((aci * Math.PI) / 180), MERKEZ[1] + r * Math.sin((aci * Math.PI) / 180)].map((v) => Math.round(v));
  const konum = AG_DUGUMLERI.map(nokta);
  const sen = AG_DUGUMLERI.findIndex((d) => d[2] === 'sen');
  // Sen'den genişlik öncelikli arama: her düğümün kaçıncı atlamada mesajı aldığı.
  const atlama = AG_DUGUMLERI.map(() => Infinity);
  atlama[sen] = 0;
  for (let kuyruk = [sen]; kuyruk.length;) {
    const d = kuyruk.shift();
    for (const [a, b] of AG_BAGLARI) {
      const k = a === d ? b : b === d ? a : -1;
      if (k >= 0 && atlama[k] === Infinity) { atlama[k] = atlama[d] + 1; kuyruk.push(k); }
    }
  }
  const yol = (a, b) => `M${konum[a].join(' ')}L${konum[b].join(' ')}`;
  const baglar = AG_BAGLARI.map(([a, b]) => `<path d="${yol(a, b)}"/>`).join('');
  // Sinyaller yalnızca mesajı ilk kez taşıyan bağlarda: alçak atlamadan yükseğe.
  const sinyaller = AG_BAGLARI.filter(([a, b]) => Math.abs(atlama[a] - atlama[b]) === 1)
    .map(([a, b]) => (atlama[a] < atlama[b] ? [a, b] : [b, a]))
    .map(([a, b]) => `<path class="ag-sinyal" pathLength="100" d="${yol(a, b)}" style="--g:${(atlama[a] * ATLAMA).toFixed(1)}s"/>`).join('');
  const dugumler = konum.map(([x, y], i) => {
    const [, aci, ad] = AG_DUGUMLERI[i];
    const benim = i === sen;
    const etiket = ad ? (() => {
      const r = Math.cos((aci * Math.PI) / 180);
      const yan = r > 0.35 ? 'start' : r < -0.35 ? 'end' : 'middle';
      const dx = yan === 'start' ? 16 : yan === 'end' ? -16 : 0;
      const dy = yan === 'middle' ? (Math.sin((aci * Math.PI) / 180) > 0 ? 28 : -18) : 5;
      return `<text x="${x + dx}" y="${y + dy}" text-anchor="${yan}"${benim ? ' class="ag-sen-adi"' : ''}>${e(benim ? m.ag.sen : ad)}</text>`;
    })() : '';
    const gecikme = `style="--g:${(atlama[i] * ATLAMA).toFixed(1)}s"`;
    return `<g class="ag-dugum${benim ? ' ag-sen' : ''}"><circle class="ag-halka" cx="${x}" cy="${y}" r="${benim ? 10 : 7}" ${gecikme}/><circle cx="${x}" cy="${y}" r="${benim ? 10 : 7}"/>${etiket}</g>`;
  }).join('');
  return `<svg class="ag-svg" viewBox="0 0 600 560" role="img" aria-label="${e(m.ag.etiket)}">
<circle class="ag-orta" cx="${MERKEZ[0]}" cy="${MERKEZ[1]}" r="80"/><text class="ag-orta-adi" x="${MERKEZ[0]}" y="${MERKEZ[1] + 5}" text-anchor="middle">${e(m.ag.orta)}</text>
<g class="ag-baglar">${baglar}</g><g class="ag-sinyaller">${sinyaller}</g>${dugumler}
</svg>`;
}

// ─── Sayfa ──────────────────────────────────────────────────────────────────

const KOD = `git clone ${DEPO}.git
cd AND
go build -o and ./cmd/and
./and`;

// bas, sayfanın <head>'idir. s (isteğe bağlı, ana sayfa dışındakiler için):
// {yol, alternatif: {en, tr}, baslik, aciklama, betikler: [adres], gelistirici}.
function bas(m, s = {}) {
  const url = SITE + (s.yol || m.yol);
  const alt = s.alternatif || { en: '/', tr: '/tr/' };
  const baslik = s.baslik || m.baslik;
  const aciklama = s.aciklama || m.aciklama;
  const ek = (s.betikler || []).map((b) => `<script src="${b}" defer></script>\n`).join('');
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'AND',
    description: m.aciklama,
    url,
    applicationCategory: 'CommunicationApplication',
    operatingSystem: 'Windows, Linux, macOS, Android',
    softwareVersion: SURUM,
    license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    downloadUrl: `${DEPO}/releases`,
    sameAs: [DEPO, INSTAGRAM.en, INSTAGRAM.tr],
    inLanguage: m.dil,
  };
  return `<!doctype html>
<html lang="${m.dil}" data-tema="klasik">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(baslik)}</title>
<meta name="description" content="${e(aciklama)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${SITE}${alt.en}">
<link rel="alternate" hreflang="tr" href="${SITE}${alt.tr}">
<link rel="alternate" hreflang="x-default" href="${SITE}${alt.en}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#0e0c24">
${SIMGELER}
<link rel="preload" href="/assets/fonts/and-site-mono.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/and-site-slab.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${CSS_YOL}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="AND">
<meta property="og:title" content="${e(baslik)}">
<meta property="og:description" content="${e(aciklama)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${m.ogResim}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(m.ogAlt)}">
<meta property="og:locale" content="${m.yerel}">
<meta property="og:locale:alternate" content="${m.dil === 'en' ? 'tr_TR' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<script>try{var t=localStorage.getItem("and-tema");if(/^(klasik|turkuaz|gece-moru|kehribar|orman|gul|okyanus|gun-batimi|lavanta|mono)$/.test(t))document.documentElement.dataset.tema=t}catch(e){}</script>
<script src="${JS_YOL}" defer></script>
${ek}${s.gelistirici ? '' : `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`}</head>`;
}

// ust, üst çubuktur. Ana sayfa dışındaki sayfalarda bölüm bağlantıları ana
// sayfaya, dil bağlantısı aynı sayfanın öteki diline gider.
function ust(m, s = {}) {
  const onek = s.gelistirici ? m.yol : '';
  const digerYol = s.alternatif ? s.alternatif[m.diger.dil] : m.diger.yol;
  return `<a class="atla" href="#icerik">${e(m.atla)}</a>
<header class="ust sayfa">
<a class="marka" href="${m.yol}" aria-label="${e(m.ana)}">${MARKA}</a>
<button type="button" class="menu-dugme" aria-expanded="false" aria-controls="ust-menu" hidden>${simge('menu')}<span>${e(m.menu)}</span></button>
<div class="ust-menu" id="ust-menu">
<nav class="ust-nav" aria-label="${e(m.navEtiket)}"><ul>${m.nav.map(([id, t]) => `<li><a href="${onek}#${id}">${e(t)}</a></li>`).join('')}</ul></nav>
<ul class="ust-sag"><li><a href="${GELISTIRICI_YOL[m.dil]}"${s.gelistirici ? ' aria-current="page"' : ''}>${e(m.gelistiriciAdi)}</a></li><li><a href="${DEPO}">GitHub</a></li><li><a href="${digerYol}" hreflang="${m.diger.dil}" lang="${m.diger.dil}">${m.diger.ad}</a></li></ul>
</div>
</header>`;
}

// Her bölüm tam genişlikte bir şerittir; başlık ve giriş metni üstte yan
// yana, ayrıntı altta. zemin "koyu" ise şerit bir ton koyu boyanır.
function bolum(b, giris, icerik, zemin = '') {
  return `<section class="bolum" id="${b.id}" aria-labelledby="${b.id}-baslik"${zemin ? ` data-zemin="${zemin}"` : ''}>
<header class="bolum-bas"><h2 id="${b.id}-baslik">${e(b.baslik)}</h2>${giris ? `<p class="giris-metni">${giris}</p>` : ''}</header>
<div class="bolum-icerik">
${icerik}
</div>
</section>`;
}

function altBilgi(m, s = {}) {
  const digerYol = s.alternatif ? s.alternatif[m.diger.dil] : m.diger.yol;
  return `<footer class="alt sayfa">
<div class="alt-ust"><span class="marka">${MARKA}</span><p>${e(m.alt.lisans)}</p>
<ul class="alt-nav" aria-label="${e(m.altNavEtiket)}">${m.alt.baglantilar.map(([h, t]) => `<li>${a(h, e(t))}</li>`).join('')}<li><a href="${digerYol}" hreflang="${m.diger.dil}" lang="${m.diger.dil}">${m.diger.ad}</a></li></ul></div>
<p class="alt-gizlilik">${e(s.gizlilik || m.alt.gizlilik)}</p>
</footer>`;
}

function sayfa(dil) {
  const m = M[dil];
  const kopyalaMetni = dil === 'en' ? 'Copy' : 'Kopyala';
  // Tema kartları AND'ın Ayarlar › Görünüm ekranındakilerle aynı: her temanın
  // kendi renkleriyle çizilmiş küçük bir hat haritası, altında adı ve seçiliyse
  // bir onay işareti (tools/pencere.js temaKarti).
  const temaDugmeleri = TEMALAR.map((t, i) => {
    const [vurgu, secim, isim, rozet] = t.renk;
    return `<button type="button" class="tema-karti" data-tema-sec="${t.id}" aria-pressed="${i === 0}" style="--onizleme-vurgu:${vurgu}"><span class="tema-onizleme"><svg viewBox="0 0 160 64" aria-hidden="true"><path d="M8 14H152" stroke="${isim}"/><path d="M90 6V58" stroke="${secim}"/><path d="M8 50H50L74 26H152" stroke="${vurgu}"/><circle class="aktarma" cx="90" cy="14" r="5"/><circle class="durak" cx="130" cy="26" r="4" fill="${rozet}"/><circle class="sen" cx="90" cy="26" r="7" fill="${vurgu}"/></svg></span><span class="tema-adi">${e(t[dil])}${simge('tamam', 'tema-isaret')}</span></button>`;
  }).join('');
  const o = m.ozellik, n = m.nasil, ku = m.kurulum, g = m.guvenlik, p = m.projeler, s = m.sorular, ka = m.katki;
  const guvenlikListesi = g.liste.map(([dt, dd]) => [dt, e(dd)]);
  const anahtarSatiri = `<div class="anahtar"><span class="soluk">${e(g.anahtar)}</span><code id="imza-anahtari">${IMZA_ANAHTARI}</code><button type="button" class="kopyala" data-kopyala="imza-anahtari">${kopyalaMetni}</button></div>`;
  guvenlikListesi[4][1] += anahtarSatiri;

  return `${bas(m)}
<body>
${ust(m)}
<main id="icerik">
<section class="giris sayfa" aria-labelledby="giris-baslik">
<div class="giris-metin">
<h1 id="giris-baslik">${e(m.h1)}</h1>
<p class="ozet">${e(m.ozet)}</p>
<p class="eylemler"><a class="dugme dugme-dolu" href="#${ku.id}">${e(m.cta1)}</a><a class="dugme" href="${DEPO}">${e(m.cta2)}</a></p>
<ul class="cekirdek-ozet" aria-label="${e(m.cekirdekOzetBaslik)}">${m.cekirdekOzet.map((x) => `<li>${e(x)}</li>`).join('')}</ul>
</div>
<figure class="ag">
${agCizimi(m)}
<figcaption>${e(m.ag.not)}</figcaption>
</figure>
</section>
<section class="ekran sayfa" aria-labelledby="ekran-baslik">
<h2 id="ekran-baslik" class="gorsel-gizli">${e(m.ekranBaslik)}</h2>
${pencere(dil, { e, SURUM, DEPO, TEMALAR })}
<div class="ekran-alt">
<p class="ekran-not">${kod(m.ekranNot)}</p>
<fieldset class="tema-sec">
<legend>${e(m.tema)} <span class="soluk" aria-hidden="true">·</span> <span data-tema-adi>${e(TEMALAR[0][dil])}</span></legend>
<p class="tema-aciklama">${e(m.temaAciklama)}</p>
<div class="tema-izgarasi">${temaDugmeleri}</div>
</fieldset>
</div>
</section>
${bolum(o, e(o.giris), `<dl class="ozellikler">${o.liste.map(([dt, dd], i) => `<div class="ozellik${GENIS_OZELLIKLER.includes(i) ? ' genis' : ''}">${simge(OZELLIK_SIMGELERI[i], 'ozellik-simge')}<dt>${e(dt)}</dt><dd>${kod(dd)}</dd></div>`).join('')}</dl>`)}
${bolum(n, e(n.giris), `<div class="nasil">
<figure class="cizim"><pre role="img" aria-label="${e(n.cizimEtiket)}">${cizim(dil)}</pre><figcaption>${e(n.cizimAlt)}</figcaption></figure>
<ol class="adimlar">${n.adimlar.map(([b, r]) => `<li><strong>${e(b)}</strong> ${e(r)}</li>`).join('')}</ol>
</div>
<p class="soluk nasil-son">${e(n.son)}</p>`, 'koyu')}
${bolum(ku, kod(ku.giris), `<div class="kurulum">
<div class="indir" data-indir><p class="indir-durum">${ku.yedek}</p></div>
<div class="derle">
<h3>${e(ku.derleBaslik)}</h3>
<p>${e(ku.derle)}</p>
<div class="kod"><pre><code id="derleme-komutlari">${e(KOD)}</code></pre><button type="button" class="kopyala" data-kopyala="derleme-komutlari">${kopyalaMetni}</button></div>
<p class="soluk">${ku.derleSon}</p>
</div>
</div>`)}
${bolum(g, e(g.giris), `<dl class="kv kv-izgara">${guvenlikListesi.map(([dt, dd]) => `<div><dt>${e(dt)}</dt><dd>${dd}</dd></div>`).join('')}</dl>
<p class="guvenlik-son">${g.son}</p>`, 'koyu')}
${bolum(p, p.giris, `<ul class="agac"><li class="agac-kok">AND-community/</li>${p.liste.map(([isim, h, ac], i) => `<li><span class="dal" aria-hidden="true">${i === p.liste.length - 1 ? '└── ' : '├── '}</span>${a(h, e(isim))}<span class="aciklama">${e(ac)}</span></li>`).join('')}</ul>`)}
${bolum(s, '', `<div class="sorular">${s.liste.map(([q, c]) => `<details><summary>${e(q)}</summary><p>${kod(c)}</p></details>`).join('')}</div>`)}
${bolum(ka, e(ka.metin), `<ul class="baglantilar">${ka.baglantilar.map(([h, t]) => `<li>${a(h, e(t))}</li>`).join('')}</ul>`, 'koyu')}
</main>
${altBilgi(m)}
</body>
</html>
`.replace(/GNU AGPL-3\.0(?![^<]*>)/g, '<span class="kirilmaz">GNU AGPL-3.0</span>');
}

function bulunamadi() {
  return `<!doctype html>
<html lang="en" data-tema="klasik">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found · Sayfa bulunamadı · AND</title>
<meta name="robots" content="noindex">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#0e0c24">
${SIMGELER}
<link rel="stylesheet" href="${CSS_YOL}">
<script>try{var t=localStorage.getItem("and-tema");if(/^(klasik|turkuaz|gece-moru|kehribar|orman|gul|okyanus|gun-batimi|lavanta|mono)$/.test(t))document.documentElement.dataset.tema=t}catch(e){}</script>
</head>
<body>
<header class="ust sayfa"><a class="marka" href="/" aria-label="AND home">${MARKA}</a></header>
<main class="sayfa">
<div class="yok">
<p class="bildirim">✗ 404</p>
<h1>This page doesn’t exist.</h1>
<p>The address may be mistyped, or the page may have moved. ${a('/', 'Go to the home page')}.</p>
<h1 lang="tr" style="margin-top:3rem">Bu sayfa yok.</h1>
<p lang="tr">Adres yanlış yazılmış ya da sayfa taşınmış olabilir. ${a('/tr/', 'Ana sayfaya git')}.</p>
</div>
</main>
</body>
</html>
`;
}

function siteHaritasi() {
  const url = (yol, alt) => `<url><loc>${SITE}${yol}</loc><lastmod>${GUNCELLEME}</lastmod>
<xhtml:link rel="alternate" hreflang="en" href="${SITE}${alt.en}"/>
<xhtml:link rel="alternate" hreflang="tr" href="${SITE}${alt.tr}"/>
</url>`;
  const ana = { en: '/', tr: '/tr/' };
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${url('/', ana)}
${url('/tr/', ana)}
${url(GELISTIRICI_YOL.en, GELISTIRICI_YOL)}
${url(GELISTIRICI_YOL.tr, GELISTIRICI_YOL)}
</urlset>
`;
}

// Paylaşım görselinin (Open Graph, 1200×630) şablonu. Görsel bu sayfanın
// ekran görüntüsüdür: assets/img/og.png (İngilizce) ve og-tr.png (?dil=tr).
function ogSablonu() {
  return `<!doctype html>
<html lang="en" data-tema="klasik">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>AND paylaşım görseli</title>
<link rel="stylesheet" href="/assets/css/site.css">
<style>
html, body { width: 1200px; height: 630px; margin: 0; overflow: hidden; background: var(--ink); }
.og { position: absolute; inset: 40px; display: flex; flex-direction: column; padding: 64px 72px 56px; border: 2px solid var(--accent); border-radius: 16px; background: var(--ink-deep); }
.og-ust { position: absolute; top: 0; inset-inline: 36px; display: flex; justify-content: space-between; transform: translateY(-50%); font: 700 22px/1.4 var(--mono); }
.og-ust > span { padding-inline: 14px; background: var(--ink-deep); }
.og-ust .surum { color: var(--muted); font-weight: 400; }
.og .t-amblem { font: 700 calc(12px / 0.62) / 24px var(--mono); }
.og h1 { max-width: 22ch; margin: auto 0 20px; color: var(--text); font: 650 62px/1.04 var(--slab); letter-spacing: -0.03em; }
.og p { margin: 0; color: var(--soft); font: 400 23px/1.5 var(--mono); }
.og .adres { position: absolute; right: 72px; top: 64px; color: var(--accent-ink); font: 400 22px var(--mono); }
.og-marka { display: flex; align-items: center; gap: 36px; }
.og-marka img { display: block; width: 144px; height: 144px; }
</style>
</head>
<body>
<div class="og">
<div class="og-ust"><span><span class="hap">AND</span></span><span class="surum">${SURUM}</span></div>
<div class="og-marka"><img src="/assets/img/logo.png" alt=""><pre class="t-amblem" aria-hidden="true">${amblem()}</pre></div>
<span class="adres">${new URL(SITE).host}</span>
<h1 data-tr="${e(M.tr.h1)}">${e(M.en.h1)}</h1>
<p data-tr="Kriptografik kimlik, .and WebAssembly eklentileri ve web girişi sunan modüler P2P çekirdek. Ücretsiz ve açık kaynak.">A modular peer-to-peer core with cryptographic identity, .and WebAssembly plugins, and web login. Free and open source.</p>
</div>
<script>if (new URLSearchParams(location.search).get('dil') === 'tr') { document.documentElement.lang = 'tr'; document.querySelectorAll('[data-tr]').forEach((d) => { d.textContent = d.dataset.tr; }); }</script>
</body>
</html>
`;
}

const yaz = (yol, icerik) => {
  fs.mkdirSync(path.dirname(path.join(KOK, yol)), { recursive: true });
  fs.writeFileSync(path.join(KOK, yol), icerik);
  console.log(`${yol}: ${(Buffer.byteLength(icerik) / 1024).toFixed(1)} KB`);
};

// ─── Vercel ──────────────────────────────────────────────────────────────────
// vercel.json da buradan üretilir: içerik güvenlik politikası (CSP) sayfalardaki
// satır içi betiklerin SHA-256 özetleriyle yazıldığı için, bir betik değişince
// politika kendiliğinden güncellenir. Sitenin tek dış isteği GitHub'ın API'sidir.

const satirIciBetikler = (html) => [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const ozet = (s) => `'sha256-${crypto.createHash('sha256').update(s, 'utf8').digest('base64')}'`;

// Geliştirici sayfaları ayrı bir CSP alır: kurulum denetleyicisi, ziyaretçinin
// yazdığı sitenin keşif belgesini ve sağlık ucunu tarayıcıdan okur (her https
// adresi; geliştirirken http://localhost). Bu yüzden upgrade-insecure-requests
// de yoktur (localhost isteklerini https'e çevirirdi). Öteki sayfalar yalnızca
// GitHub API'sine bağlanır.
const GELISTIRICI_KAYNAK = '/(gelistiriciler|tr/gelistiriciler)/(.*)';
const ANA_KAYNAK = '/((?!gelistiriciler/|tr/gelistiriciler/).*)';

function cspYaz(sayfalar, baglan, yukselt) {
  const ozetler = [...new Set(sayfalar.flatMap(satirIciBetikler).map(ozet))].sort();
  return [
    "default-src 'none'",
    `script-src 'self' ${ozetler.join(' ')}`,
    // Tema örneklerinin renkleri style="--o:…" özniteliğiyle verilir.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    `connect-src ${baglan}`,
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    ...(yukselt ? ['upgrade-insecure-requests'] : []),
  ].join('; ');
}

function vercelAyari(anaSayfalar, gelistiriciSayfalari) {
  const guvenlik = (kaynak, csp) => ({
    source: kaynak,
    headers: [
      { key: 'Content-Security-Policy', value: csp },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
    ],
  });
  const onbellek = (kaynak, deger) => ({ source: kaynak, headers: [{ key: 'Cache-Control', value: deger }] });
  return `${JSON.stringify({
    $schema: 'https://openapi.vercel.sh/vercel.json',
    // Statik site: Vercel hiçbir şey derlemez, depodaki dosyaları olduğu gibi sunar.
    framework: null,
    // cleanUrls /index.html → / ve /tr/index.html → /tr/ yönlendirmelerini de yapar.
    cleanUrls: true,
    trailingSlash: true,
    headers: [
      guvenlik(ANA_KAYNAK, cspYaz(anaSayfalar, 'https://api.github.com', true)),
      guvenlik(GELISTIRICI_KAYNAK, cspYaz(gelistiriciSayfalari, "'self' https: http://localhost:* http://127.0.0.1:*", false)),
      // Dosya adları sürüm taşımadığı için önbellek süreleri ölçülü tutulur;
      // HTML, CSS ve JS her ziyarette Vercel'in kenar sunucusundan doğrulanır.
      onbellek('/assets/fonts/(.*)', 'public, max-age=2592000, stale-while-revalidate=86400'),
      onbellek('/assets/indir/(.*)', 'public, max-age=86400, stale-while-revalidate=86400'),
      onbellek('/assets/img/(.*)', 'public, max-age=604800, stale-while-revalidate=86400'),
      onbellek('/favicon.ico', 'public, max-age=604800, stale-while-revalidate=86400'),
      onbellek('/(sitemap\\.xml|robots\\.txt)', 'public, max-age=3600'),
      { source: '/(kur|install)\\.sh', headers: [{ key: 'Content-Type', value: 'text/plain; charset=utf-8' }, { key: 'Cache-Control', value: 'public, max-age=300' }] },
    ],
    rewrites: [
      { source: '/install.sh', destination: '/kur.sh' },
    ],
    redirects: [
      // trailingSlash önce /en → /en/ yönlendirmesi yaptığı için ikisi de yakalanır.
      { source: '/en', destination: '/', permanent: true },
      { source: '/en/', destination: '/', permanent: true },
    ],
  }, null, 2)}\n`;
}

const robots = () => `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;

const ortak = { e, bas, ust, altBilgi, bolum, M, DEPO, DOSYA };
const uretilen = { en: sayfa('en'), tr: sayfa('tr'), yok: bulunamadi() };
const gelistirici = { en: gelistiriciSayfasi('en', ortak), tr: gelistiriciSayfasi('tr', ortak) };
yaz('index.html', uretilen.en);
yaz('tr/index.html', uretilen.tr);
yaz('404.html', uretilen.yok);
yaz(`${GELISTIRICI_YOL.en.slice(1)}index.html`, gelistirici.en);
yaz(`${GELISTIRICI_YOL.tr.slice(1)}index.html`, gelistirici.tr);
yaz('sitemap.xml', siteHaritasi());
yaz('robots.txt', robots());
yaz('vercel.json', vercelAyari(Object.values(uretilen), Object.values(gelistirici)));
yaz('tools/og.html', ogSablonu());
