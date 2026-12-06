// AND ile giriş: kurulum sihirbazı ve kurulum denetleyicisi (geliştirici sayfası).
// Sihirbaz, seçilen platform ve site için kopyalanacak kodu ve adımları üretir;
// denetleyici, girilen sitenin keşif belgesini ve sağlık ucunu ziyaretçinin
// tarayıcısından okur ve sorunları çözümleriyle yazar. Aynı dosya Node.js'te
// de yüklenir: tools/olustur.js sayfaya JavaScript'siz çıktıyı bununla yazar,
// tools/denetle.js üretilen kodu ve değerlendirmeyi bununla sınar.
(function (kok, fabrika) {
  'use strict';
  const api = fabrika();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else if (kok && kok.document) {
    kok.ANDSihirbaz = api;
    const bas = () => api.baslat(kok.document);
    if (kok.document.readyState === 'loading') kok.document.addEventListener('DOMContentLoaded', bas);
    else bas();
  }
})(typeof window !== 'undefined' ? window : this, () => {
  'use strict';

  const PLATFORMLAR = ['wordpress', 'php', 'node', 'python', 'go'];

  // WordPress eklentisi: AND deposunda `node giris/wordpress/paketle.js` aynı
  // baytları üretir (tools/denetle.js dosyanın özetini denetler).
  const ZIP = {
    surum: '1.0.0',
    ad: 'and-giris-1.0.0.zip',
    yol: '/assets/indir/and-giris-1.0.0.zip',
    sha256: '4dbbb82bbc7aa38aba7ebcb96ddd91994bacd8e0f7e1ee35ffef7e79c382030e',
  };

  // Düğme betiği: sürüme sabit jsDelivr adresi ve SRI özeti (AND deposunda
  // giris/js/and-giris.js; README'deki aynı satırı giris/js/test.js denetler).
  const BETIK = {
    adres: 'https://cdn.jsdelivr.net/gh/AND-community/AND@giris-v1.0.0/giris/js/and-giris.js',
    sri: 'sha384-dB4x61tG8ijLrA1EMQuukqZ1DgnnFl6syzkiQu9DfTneGh9bdhMF2m2PdwlBl8a7',
  };

  const HAM = 'https://raw.githubusercontent.com/AND-community/AND/main/giris';
  const YEREL = /^(localhost|127\.0\.0\.1|\[::1\])$/i;
  const YEREL_ONEK = /^(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i;

  const VARSAYILAN = {
    en: { koken: 'https://example.com', ad: 'Example Shop' },
    tr: { koken: 'https://ornek.com', ad: 'Örnek Mağaza' },
  };

  // ─── Metinler ─────────────────────────────────────────────────────────────
  // Şablonlarda `kod` <code>, [metin](adres) bağlantı olur; {ad} yer tutucuları
  // biçimlendirmeden sonra, kaçırılarak doldurulur (siteden gelen değerler
  // hiçbir zaman işaretleme sayılmaz).

  const METIN = {
    en: {
      kopyala: 'Copy',
      yorum: {
        php: '// Find the account by $kullanici[\'kimlik\'] or create it, then sign it in.',
        node: '// Find the account by kullanici.kimlik or create it, then start the session.',
        python: '# Find the account by kullanici[\'kimlik\'] or create it, then sign it in.',
        go: '// Find the account by k.Kimlik or create it, then set your session cookie on w.',
      },
      oturum: 'user',
      sonra: '/account',
      sonraPhp: '/account.php',
      wpSonra: '/my-account/',
      adimlar: {
        wpIndir: `Download [${ZIP.ad}](${ZIP.yol}) (WordPress 6.5+, PHP 7.4+). SHA-256: \`${ZIP.sha256}\``,
        wpKur: 'In WordPress: Plugins › Add New Plugin › Upload Plugin, choose the zip, then Install Now and Activate.',
        wpHazir: 'That’s all: the button is on the login page (`/wp-login.php`) and the registration page. New accounts follow WordPress’s “Anyone can register” setting; existing users link AND on their profile page.',
        wpAyar: 'In Settings › Sign in with AND, tick {secenekler} and save.',
        wpAndKimligi: '“Also ask for the visitor’s AND identity”',
        wpYalnizYerel: '“Accept only AND running on the same computer as the browser”',
        wpKisaKod: 'To put the button on any other page, add this shortcode:',
        phpIndir: `Save [\`and-giris.php\`](${HAM}/php/and-giris.php) and [\`and-giris.js\`](${HAM}/js/and-giris.js) in your site’s root folder (PHP 7.4+ with the sodium extension, built in since PHP 7.2).`,
        phpAyar: 'Next to them, create `and-giris-ayar.php`:',
        phpDugme: 'Put the button on your sign-in page:',
        nodeIndir: `Save [\`and-giris.js\`](${HAM}/node/and-giris.js) in your project (Node.js 18+, no dependencies).`,
        nodeKur: 'Add it to your Express app. Without Express, call the same function from your `http` handler: `(req, res, next)`.',
        pyIndir: `Save [\`and_giris.py\`](${HAM}/python/and_giris.py) in your project (Python 3.9+, no dependencies).`,
        pyKur: 'Create it with your sign-in function:',
        pyBagla: 'Mount it in your framework (one of these):',
        goIndir: 'Add the library (Go 1.26+):',
        goKur: 'Mount the handler in your server:',
        dugmeHtml: 'Put the button on your sign-in page:',
        yerel: 'On `http://localhost`, turn on Developer mode in AND (Settings › Sign in to websites); the code above already allows it.',
        sinav: 'Check your setup with the checker below, then press the button on your sign-in page.',
      },
      python: { flask: '# Flask', django: '# Django (urls.py)', wsgi: '# Any WSGI application' },
      kokenHata: {
        https: 'Sign in with AND needs an https:// address (http:// works only for localhost while developing).',
        gecersiz: 'That isn’t a web address.',
        bos: '',
      },
      denetleniyor: 'Checking…',
      ozet: {
        tamam: 'Everything looks right.',
        uyari: (n) => `It works, with ${n === 1 ? 'one note' : `${n} notes`}.`,
        hata: (n) => `${n === 1 ? 'One problem' : `${n} problems`} to fix.`,
      },
      neden: {
        durum: 'HTTP {durum}', yonlendirme: 'redirects elsewhere (AND does not follow redirects)', ag: 'no answer, or the browser blocked it',
        zaman: 'timed out', json: 'not JSON', buyuk: 'too large', adres: 'its address could not be derived from istek_adresi',
      },
      sonuc: {
        'bos:hata': 'Enter your site’s address.',
        'gecersiz:hata': '`{girdi}` isn’t a web address.',
        'https:hata': '`{girdi}` isn’t https. Sign in with AND works only over `https://` (and `http://localhost` while developing).',
        'ulasilamadi:hata': 'No discovery document was found. Check that the address is right, the site is up, the library or plugin is installed, and these addresses answer without signing in. A WordPress in a subfolder: enter the address shown as “Address for signing in with a code” in Settings › Sign in with AND.',
        'kesif-belge:hata': 'The discovery document at `{adres}` isn’t valid: it needs `surum: 1`, `istek_adresi` and `yanit_adresi`.',
        'kesif-koken:hata': 'The discovery document’s addresses (`{istek}`) aren’t on `{koken}`. AND accepts only addresses on the same origin: check `koken`.',
        'kesif:tamam': 'Discovery document: `{adres}`. Visitors on another device type `{yol}` into AND.',
        'kesif:uyari': 'There is no `/.well-known/and-giris.json`, but `{adres}` answers. Sign-in works; visitors on another device type `{yol}` instead of just `{host}`. Serve the discovery document at `/.well-known/and-giris.json` to shorten it (the WordPress plugin does this when WordPress is at the domain root).',
        'saglik:hata': 'The health endpoint `{adres}` failed: {neden}.',
        'surum:hata': 'The site speaks protocol version {surum}; this check knows version 1.',
        'koken:hata': 'The site thinks its address is `{site}`, but it was reached at `{koken}`. Set `koken` to the address visitors use; otherwise every sign-in fails.',
        'koken:tamam': 'Origin: `{koken}`.',
        'saat:hata': 'The server’s clock is {fark} s off from this computer’s. Sign-ins fail beyond 60 s: sync the server’s clock (NTP), or this computer’s if it is the wrong one.',
        'saat:tamam': 'Clock: within {fark} s of this computer’s.',
        'sodium:hata': 'PHP’s sodium extension is off, so signatures cannot be verified. Turn on `extension=sodium` in php.ini.',
        'alan:tamam': 'Identities are bound to `{alan}`. Keep it: a different domain gives every user a new identity.',
      },
    },
    tr: {
      kopyala: 'Kopyala',
      yorum: {
        php: '// Hesabı $kullanici[\'kimlik\'] ile bul ya da aç, sonra oturumu aç.',
        node: '// Hesabı kullanici.kimlik ile bul ya da aç, sonra oturumu başlat.',
        python: '# Hesabı kullanici[\'kimlik\'] ile bul ya da aç, sonra oturumu aç.',
        go: '// Hesabı k.Kimlik ile bul ya da aç, sonra oturum çerezini w\'ye koy.',
      },
      oturum: 'kullanici',
      sonra: '/hesabim',
      sonraPhp: '/hesabim.php',
      wpSonra: '/hesabim/',
      adimlar: {
        wpIndir: `[${ZIP.ad}](${ZIP.yol}) dosyasını indir (WordPress 6.5+, PHP 7.4+). SHA-256: \`${ZIP.sha256}\``,
        wpKur: 'WordPress’te: Eklentiler › Yeni eklenti ekle › Eklenti yükle, zip’i seç, sonra Şimdi kur ve Etkinleştir.',
        wpHazir: 'Hepsi bu: düğme giriş (`/wp-login.php`) ve kayıt sayfalarındadır. Yeni hesaplar WordPress’in “Herkes kayıt olabilir” ayarına uyar; var olan kullanıcılar AND’ı profil sayfalarından bağlar.',
        wpAyar: 'Ayarlar › AND ile giriş’te {secenekler} seçeneğini işaretle ve kaydet.',
        wpAndKimligi: '“Ziyaretçinin AND kimliğini de iste”',
        wpYalnizYerel: '“Yalnızca tarayıcıyla aynı bilgisayarda çalışan AND’ı kabul et”',
        wpKisaKod: 'Düğmeyi başka bir sayfaya koymak için bu kısa kodu ekle:',
        phpIndir: `[\`and-giris.php\`](${HAM}/php/and-giris.php) ve [\`and-giris.js\`](${HAM}/js/and-giris.js) dosyalarını sitenin kök klasörüne kaydet (PHP 7.4+ ve sodium eklentisi; PHP 7.2’den beri yerleşik).`,
        phpAyar: 'Yanlarına `and-giris-ayar.php` dosyasını oluştur:',
        phpDugme: 'Düğmeyi giriş sayfana koy:',
        nodeIndir: `[\`and-giris.js\`](${HAM}/node/and-giris.js) dosyasını projene kaydet (Node.js 18+, bağımlılık yok).`,
        nodeKur: 'Express uygulamana ekle. Express yoksa aynı işlevi `http` işleyicinden çağır: `(req, res, next)`.',
        pyIndir: `[\`and_giris.py\`](${HAM}/python/and_giris.py) dosyasını projene kaydet (Python 3.9+, bağımlılık yok).`,
        pyKur: 'Giriş işlevinle oluştur:',
        pyBagla: 'Çatına bağla (bunlardan biri):',
        goIndir: 'Kütüphaneyi ekle (Go 1.26+):',
        goKur: 'İşleyiciyi sunucuna bağla:',
        dugmeHtml: 'Düğmeyi giriş sayfana koy:',
        yerel: '`http://localhost`’ta AND’da Geliştirici kipini aç (Ayarlar › Web siteleriyle giriş); yukarıdaki kod buna zaten izin veriyor.',
        sinav: 'Kurulumunu aşağıdaki denetleyiciyle sına, sonra giriş sayfandaki düğmeye bas.',
      },
      python: { flask: '# Flask', django: '# Django (urls.py)', wsgi: '# Herhangi bir WSGI uygulaması' },
      kokenHata: {
        https: 'AND ile giriş https:// adresi ister (http:// yalnızca geliştirirken localhost için olur).',
        gecersiz: 'Bu bir web adresi değil.',
        bos: '',
      },
      denetleniyor: 'Denetleniyor…',
      ozet: {
        tamam: 'Her şey doğru görünüyor.',
        uyari: (n) => `Çalışıyor; ${n} not var.`,
        hata: (n) => `Düzeltilecek ${n} sorun var.`,
      },
      neden: {
        durum: 'HTTP {durum}', yonlendirme: 'başka yere yönlendiriyor (AND yönlendirme izlemez)', ag: 'yanıt yok ya da tarayıcı engelledi',
        zaman: 'zaman aşımı', json: 'JSON değil', buyuk: 'çok büyük', adres: 'adresi istek_adresi’nden çıkarılamadı',
      },
      sonuc: {
        'bos:hata': 'Sitenin adresini yaz.',
        'gecersiz:hata': '`{girdi}` bir web adresi değil.',
        'https:hata': '`{girdi}` https değil. AND ile giriş yalnızca `https://` üzerinden çalışır (geliştirirken `http://localhost` da olur).',
        'ulasilamadi:hata': 'Keşif belgesi bulunamadı. Adresin doğru olduğuna, sitenin açık olduğuna, kütüphanenin ya da eklentinin kurulu olduğuna ve bu adreslerin oturum açmadan yanıt verdiğine bak. Alt klasördeki bir WordPress için Ayarlar › AND ile giriş’te “Kodla giriş adresi” olarak görünen adresi yaz.',
        'kesif-belge:hata': '`{adres}` adresindeki keşif belgesi geçersiz: `surum: 1`, `istek_adresi` ve `yanit_adresi` olmalı.',
        'kesif-koken:hata': 'Keşif belgesindeki adresler (`{istek}`) `{koken}` üzerinde değil. AND yalnızca aynı kökendeki adresleri kabul eder: `koken`’i denetle.',
        'kesif:tamam': 'Keşif belgesi: `{adres}`. Başka cihazdaki ziyaretçiler AND’a `{yol}` yazar.',
        'kesif:uyari': '`/.well-known/and-giris.json` yok ama `{adres}` yanıt veriyor. Giriş çalışır; başka cihazdaki ziyaretçiler yalnızca `{host}` yerine `{yol}` yazar. Kısaltmak için keşif belgesini `/.well-known/and-giris.json`’da sun (WordPress eklentisi, WordPress alan adının kökündeyse bunu kendisi yapar).',
        'saglik:hata': '`{adres}` sağlık ucu başarısız: {neden}.',
        'surum:hata': 'Site protokolün {surum}. sürümünü konuşuyor; bu denetleyici 1. sürümü bilir.',
        'koken:hata': 'Site, adresini `{site}` sanıyor ama `{koken}` üzerinden ulaşıldı. `koken`’i ziyaretçilerin kullandığı adres yap; yoksa her giriş başarısız olur.',
        'koken:tamam': 'Köken: `{koken}`.',
        'saat:hata': 'Sunucunun saati bu bilgisayarınkinden {fark} sn farklı. 60 sn’yi aşınca girişler başarısız olur: sunucunun saatini eşitle (NTP); yanlış olan bu bilgisayarsa onunkini.',
        'saat:tamam': 'Saat: bu bilgisayarınkinden en çok {fark} sn farklı.',
        'sodium:hata': 'PHP’nin sodium eklentisi kapalı; imzalar doğrulanamaz. php.ini’de `extension=sodium`’u aç.',
        'alan:tamam': 'Kimlikler `{alan}` alanına bağlı. Değiştirme: başka bir alan her kullanıcıya yeni bir kimlik verir.',
      },
    },
  };

  // ─── Yardımcılar ──────────────────────────────────────────────────────────

  const kac = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const tirnak1 = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const tirnak2 = (s) => JSON.stringify(String(s));

  // bicimle, şablonu HTML'e çevirir: önce kaçırır, sonra `kod` ve [metin](adres)
  // işaretlerini uygular, en son {ad} yer tutucularını kaçırılmış değerlerle
  // doldurur ({html: …} biçimindeki değer bizim ürettiğimiz HTML'dir, olduğu
  // gibi girer). Doldurma tek geçiştir: değerlerin içi yeniden taranmaz.
  function bicimle(sablon, degerler = {}) {
    return kac(sablon)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, metin, adres) => `<a href="${adres}">${metin}</a>`)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\{([a-z]+)\}/gi, (m, ad) => {
        if (!(ad in degerler)) return m;
        const d = degerler[ad];
        return d && typeof d === 'object' && 'html' in d ? d.html : kac(d);
      });
  }

  function kokenNormalize(girdi) {
    let s = String(girdi == null ? '' : girdi).trim();
    if (!s) return { hata: 'bos' };
    if (/\s/.test(s)) return { hata: 'gecersiz' };
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = (YEREL_ONEK.test(s) ? 'http://' : 'https://') + s;
    let u;
    try {
      u = new URL(s);
    } catch (h) {
      return { hata: 'gecersiz' };
    }
    if (!u.hostname) return { hata: 'gecersiz' };
    if (u.protocol === 'https:') return { koken: u.origin };
    if (u.protocol === 'http:') return YEREL.test(u.hostname) ? { koken: u.origin } : { hata: 'https' };
    return { hata: 'gecersiz' };
  }

  // ─── Sihirbaz: kod ve adımlar ─────────────────────────────────────────────

  // kodlar, bir platformun adımlarıdır: [{metin, kod?}]. metin bir şablondur
  // (bicimle), kod düz metindir. ayar: {koken, ad, andKimligi, yalnizYerel};
  // varsayılanlar (ad boş, yalnızca görünen ad, iki yol da açık) yazılmaz.
  function kodlar(platform, ayar, dil) {
    const M = METIN[dil] || METIN.en;
    const A = M.adimlar;
    const koken = ayar.koken;
    const yerel = YEREL.test(new URL(koken).hostname);
    const ad = String(ayar.ad || '');
    const dugme = `<script src="${BETIK.adres}" integrity="${BETIK.sri}" crossorigin="anonymous" defer></script>\n<div data-and-giris data-sonra="${M.sonra}"></div>`;
    const son = [...(yerel ? [{ metin: A.yerel }] : []), { metin: A.sinav }];

    if (platform === 'wordpress') {
      const secenekler = [ayar.andKimligi && A.wpAndKimligi, ayar.yalnizYerel && A.wpYalnizYerel].filter(Boolean);
      return [
        { metin: A.wpIndir },
        { metin: A.wpKur },
        { metin: secenekler.length ? A.wpAyar.replace('{secenekler}', secenekler.join(dil === 'tr' ? ' ve ' : ' and ')) : A.wpHazir },
        { metin: A.wpKisaKod, kod: `[and_giris metin="kaydol" sonra="${M.wpSonra}"]` },
        { metin: A.sinav },
      ];
    }

    if (platform === 'php') {
      const satir = [`    'koken' => ${tirnak1(koken)},`];
      if (ad) satir.push(`    'ad' => ${tirnak1(ad)},`);
      if (ayar.andKimligi) satir.push("    'istenenler' => ['ad', 'and_kimligi'],");
      if (ayar.yalnizYerel) satir.push("    'yalniz_yerel' => true,");
      if (yerel) satir.push("    'gelistirici' => true,");
      const kod = ['<?php', 'AndGiris::ayarla([', ...satir,
        "    'giris_yapildi' => function (array $kullanici) {",
        `        ${M.yorum.php}`,
        '        if (session_status() !== PHP_SESSION_ACTIVE) {',
        '            session_start();',
        '        }',
        `        $_SESSION['${M.oturum}'] = $kullanici['kimlik'];`,
        '    },', ']);'].join('\n');
      return [
        { metin: A.phpIndir },
        { metin: A.phpAyar, kod },
        { metin: A.phpDugme, kod: `<?php require 'and-giris.php'; AndGiris::dugme(['sonra' => '${M.sonraPhp}']); ?>` },
        ...son,
      ];
    }

    if (platform === 'node') {
      const satir = [`  koken: ${tirnak1(koken)},`];
      if (ad) satir.push(`  ad: ${tirnak1(ad)},`);
      if (ayar.andKimligi) satir.push("  istenenler: ['ad', 'and_kimligi'],");
      if (ayar.yalnizYerel) satir.push('  yalnizYerel: true,');
      if (yerel) satir.push('  gelistirici: true,');
      const kod = ["const { andGiris } = require('./and-giris');", '', 'app.use(andGiris({', ...satir,
        '  girisYapildi: async (kullanici, req, res) => {',
        `    ${M.yorum.node}`,
        `    req.session.${M.oturum} = kullanici.kimlik;`,
        '  },', '}));'].join('\n');
      return [
        { metin: A.nodeIndir },
        { metin: A.nodeKur, kod },
        { metin: A.dugmeHtml, kod: dugme },
        ...son,
      ];
    }

    if (platform === 'python') {
      const satir = [`    koken=${tirnak1(koken)},`];
      if (ad) satir.push(`    ad=${tirnak1(ad)},`);
      if (ayar.andKimligi) satir.push("    istenenler=['ad', 'and_kimligi'],");
      if (ayar.yalnizYerel) satir.push('    yalniz_yerel=True,');
      if (yerel) satir.push('    gelistirici=True,');
      const kod = ['from and_giris import AndGiris', '', '',
        'def giris_yapildi(kullanici, istek):',
        `    ${M.yorum.python}`,
        '    ...', '', '',
        'giris = AndGiris(', ...satir, '    giris_yapildi=giris_yapildi,', ')'].join('\n');
      const bagla = [M.python.flask, 'app.register_blueprint(giris.flask_blueprint())', '',
        M.python.django, 'urlpatterns = [*giris.django_urlpatterns(), ...]', '',
        M.python.wsgi, 'application = giris.wsgi_sarmala(application)'].join('\n');
      return [
        { metin: A.pyIndir },
        { metin: A.pyKur, kod },
        { metin: A.pyBagla, kod: bagla },
        { metin: A.dugmeHtml, kod: dugme },
        ...son,
      ];
    }

    if (platform === 'go') {
      // gofmt gibi hizalanır: tek satırlık alanların değerleri bir sütunda.
      const alanlar = [['Koken', tirnak2(koken)]];
      if (ad) alanlar.push(['Ad', tirnak2(ad)]);
      if (ayar.andKimligi) alanlar.push(['Istenenler', '[]string{giris.IstenenAd, giris.IstenenAndKimligi}']);
      if (ayar.yalnizYerel) alanlar.push(['YalnizYerel', 'true']);
      if (yerel) alanlar.push(['Gelistirici', 'true']);
      const en = Math.max(...alanlar.map(([a]) => a.length));
      const kod = ['h, err := giris.Isleyici(giris.Ayar{',
        ...alanlar.map(([a, d]) => `\t${a}:${' '.repeat(en - a.length + 1)}${d},`),
        '\tGirisYapildi: func(w http.ResponseWriter, r *http.Request, k giris.Kullanici) error {',
        `\t\t${M.yorum.go}`,
        '\t\treturn nil',
        '\t},', '})', 'if err != nil {', '\tlog.Fatal(err)', '}',
        'mux.Handle("/.well-known/and-giris.json", h)', 'mux.Handle("/and-giris/", h)'].join('\n');
      return [
        { metin: A.goIndir, kod: 'go get github.com/AND-community/AND/giris' },
        { metin: A.goKur, kod },
        { metin: A.dugmeHtml, kod: dugme },
        ...son,
      ];
    }
    throw new Error(`bilinmeyen platform: ${platform}`);
  }

  // adimlarHtml, bir platformun adımlarının HTML'idir; sayfa üretilirken ve
  // tarayıcıda aynı işaretleme kullanılır.
  function adimlarHtml(platform, ayar, dil) {
    const M = METIN[dil] || METIN.en;
    return `<ol class="sh-adimlar">${kodlar(platform, ayar, dil).map((a, i) => {
      const id = `sh-kod-${platform}-${i + 1}`;
      const kod = a.kod === undefined ? '' : `<div class="kod"><pre><code id="${id}">${kac(a.kod)}</code></pre><button type="button" class="kopyala" data-kopyala="${id}">${kac(M.kopyala)}</button></div>`;
      return `<li><p>${bicimle(a.metin)}</p>${kod}</li>`;
    }).join('')}</ol>`;
  }

  // ─── Denetleyici ──────────────────────────────────────────────────────────

  // kesifAdaylari, girilen adresten keşif belgesinin aranacağı adreslerdir.
  // Kural AND'ın Kodla giriş'iyle aynıdır: yol yoksa /.well-known (bulunamazsa
  // hazır kütüphanelerin ve WordPress eklentisinin öteki adresleri de denenir),
  // .php ile biten yolda ?u=kesif, öteki yollarda <yol>/kesif.
  function kesifAdaylari(girdi) {
    const n = kokenNormalize(girdi);
    if (n.hata) return { hata: n.hata };
    let s = String(girdi).trim();
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = (YEREL_ONEK.test(s) ? 'http://' : 'https://') + s;
    const yol = new URL(s).pathname.replace(/\/+$/, '');
    const k = n.koken;
    if (!yol) {
      return { koken: k, adaylar: [`${k}/.well-known/and-giris.json`, `${k}/and-giris.php?u=kesif`, `${k}/wp-json/and-giris/v1/kesif`, `${k}/index.php?u=kesif`] };
    }
    if (/\.php$/i.test(yol)) return { koken: k, adaylar: [`${k}${yol}?u=kesif`] };
    return { koken: k, adaylar: [`${k}${yol}/kesif`] };
  }

  // kesifYolu, ziyaretçinin AND'a yazacağı adrestir (keşif belgesinin adresinden).
  function kesifYolu(adres) {
    const u = new URL(adres);
    if (u.pathname === '/.well-known/and-giris.json') return u.host;
    if (u.search === '?u=kesif') return u.host + u.pathname;
    return u.host + u.pathname.replace(/\/kesif$/, '');
  }

  // degerlendir, okunanlardan sonuç listesini çıkarır: [{durum, kod, ...}];
  // durum 'tamam', 'uyari' ya da 'hata'. d: {hata, girdi} ya da {koken, kesif:
  // {adres, belge, ilk} | null, denenen: [{adres, hata, durum}], saglik:
  // {adres, belge} | {adres, hata} | null, simdi (Unix saniyesi)}.
  function degerlendir(d) {
    const s = [];
    if (d.hata) return [{ durum: 'hata', kod: d.hata, girdi: d.girdi || '' }];
    if (!d.kesif) return [{ durum: 'hata', kod: 'ulasilamadi', denenen: d.denenen || [] }];
    const b = d.kesif.belge || {};
    if (b.surum !== 1 || typeof b.istek_adresi !== 'string' || typeof b.yanit_adresi !== 'string') {
      return [{ durum: 'hata', kod: 'kesif-belge', adres: d.kesif.adres }];
    }
    const koken = d.koken;
    const kokeni = (u) => {
      try {
        return new URL(u).origin;
      } catch (h) {
        return '';
      }
    };
    if (kokeni(b.istek_adresi) !== koken || kokeni(b.yanit_adresi) !== koken) {
      s.push({ durum: 'hata', kod: 'kesif-koken', istek: b.istek_adresi, koken });
    }
    s.push({ durum: d.kesif.ilk ? 'tamam' : 'uyari', kod: 'kesif', adres: d.kesif.adres, yol: kesifYolu(d.kesif.adres), host: new URL(koken).host });
    if (!d.saglik || !d.saglik.belge) {
      s.push({ durum: 'hata', kod: 'saglik', adres: (d.saglik && d.saglik.adres) || '', neden: (d.saglik && d.saglik.hata) || 'adres', durumKodu: d.saglik && d.saglik.durum });
      return s;
    }
    const g = d.saglik.belge;
    if (g.surum !== 1) {
      s.push({ durum: 'hata', kod: 'surum', surum: g.surum });
      return s;
    }
    s.push(g.koken === koken ? { durum: 'tamam', kod: 'koken', koken } : { durum: 'hata', kod: 'koken', site: String(g.koken), koken });
    if (typeof g.saat === 'number') {
      const fark = Math.round(Math.abs(g.saat - d.simdi));
      s.push({ durum: fark > 60 ? 'hata' : 'tamam', kod: 'saat', fark: Math.max(fark, 1) });
    }
    if (g.sodium === false) s.push({ durum: 'hata', kod: 'sodium' });
    if (g.alan) s.push({ durum: 'tamam', kod: 'alan', alan: String(g.alan) });
    return s;
  }

  const ISARET = { tamam: '✓', uyari: '!', hata: '✗' };

  function sonuclarHtml(sonuclar, dil) {
    const M = METIN[dil] || METIN.en;
    const say = (d) => sonuclar.filter((x) => x.durum === d).length;
    const ozet = say('hata') ? ['hata', M.ozet.hata(say('hata'))] : say('uyari') ? ['uyari', M.ozet.uyari(say('uyari'))] : ['tamam', M.ozet.tamam];
    const satirlar = sonuclar.map((x) => {
      const sablon = M.sonuc[`${x.kod}:${x.durum}`] || x.kod;
      const degerler = { ...x };
      if (x.kod === 'saglik') degerler.neden = { html: M.neden[x.neden] ? bicimle(M.neden[x.neden], { durum: x.durumKodu }) : kac(x.neden) };
      let ek = '';
      if (x.kod === 'ulasilamadi' && x.denenen.length) {
        ek = `<ul class="dn-denenen">${x.denenen.map((y) => `<li><code>${kac(y.adres)}</code> — ${M.neden[y.hata] ? bicimle(M.neden[y.hata], { durum: y.durum }) : kac(y.hata || '')}</li>`).join('')}</ul>`;
      }
      return `<li class="dn-${x.durum}"><span class="dn-isaret" aria-hidden="true">${ISARET[x.durum]}</span><div><p>${bicimle(sablon, degerler)}</p>${ek}</div></li>`;
    }).join('');
    return `<p class="dn-ozet dn-${ozet[0]}" role="status">${kac(ozet[1])}</p><ul class="dn-sonuclar">${satirlar}</ul>`;
  }

  // ─── Tarayıcı ─────────────────────────────────────────────────────────────

  async function getir(adres) {
    const iptal = new AbortController();
    const sure = setTimeout(() => iptal.abort(), 8000);
    try {
      const r = await fetch(adres, { mode: 'cors', cache: 'no-store', credentials: 'omit', redirect: 'manual', signal: iptal.signal });
      if (r.type === 'opaqueredirect' || (r.status >= 300 && r.status < 400)) return { hata: 'yonlendirme' };
      if (!r.ok) return { hata: 'durum', durum: r.status };
      const metin = await r.text();
      if (metin.length > 65536) return { hata: 'buyuk' };
      try {
        return { belge: JSON.parse(metin) };
      } catch (h) {
        return { hata: 'json' };
      }
    } catch (h) {
      return { hata: h && h.name === 'AbortError' ? 'zaman' : 'ag' };
    } finally {
      clearTimeout(sure);
    }
  }

  async function denetle(girdi) {
    const a = kesifAdaylari(girdi);
    if (a.hata) return degerlendir({ hata: a.hata, girdi: String(girdi).trim() });
    const denenen = [];
    let kesif = null;
    for (let i = 0; i < a.adaylar.length && !kesif; i++) {
      const y = await getir(a.adaylar[i]);
      denenen.push({ adres: a.adaylar[i], ...y });
      if (y.belge) kesif = { adres: a.adaylar[i], belge: y.belge, ilk: i === 0 };
    }
    let saglik = null;
    const istek = kesif && kesif.belge && kesif.belge.istek_adresi;
    if (typeof istek === 'string' && /istek$/.test(istek)) {
      const adres = istek.replace(/istek$/, 'saglik');
      saglik = { adres, ...(await getir(adres)) };
    }
    return degerlendir({ koken: a.koken, kesif, denenen, saglik, simdi: Date.now() / 1000 });
  }

  function sihirbazBaslat(form, dil) {
    const M = METIN[dil];
    const hata = form.querySelector('[data-sihirbaz-hata]');
    const guncelle = () => {
      const platform = (form.querySelector('input[name="platform"]:checked') || {}).value || 'wordpress';
      form.dataset.secili = platform;
      const n = kokenNormalize(form.elements.koken.value);
      const mesaj = n.hata ? M.kokenHata[n.hata] : '';
      hata.textContent = mesaj;
      hata.hidden = !mesaj;
      if (mesaj) form.elements.koken.setAttribute('aria-invalid', 'true');
      else form.elements.koken.removeAttribute('aria-invalid');
      const ayar = {
        koken: n.koken || VARSAYILAN[dil].koken,
        ad: form.elements.ad.value.trim() || VARSAYILAN[dil].ad,
        andKimligi: form.elements.and_kimligi.checked,
        yalnizYerel: form.elements.yalniz_yerel.checked,
      };
      for (const kutu of form.querySelectorAll('[data-platform-cikti]')) {
        kutu.innerHTML = adimlarHtml(kutu.dataset.platformCikti, ayar, dil);
      }
    };
    form.addEventListener('input', guncelle);
    form.addEventListener('change', guncelle);
    form.addEventListener('submit', (o) => o.preventDefault());
    guncelle();
  }

  function denetleyiciBaslat(form, dil) {
    const M = METIN[dil];
    const cikti = form.querySelector('[data-denetleyici-cikti]');
    const dugme = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', async (o) => {
      o.preventDefault();
      dugme.disabled = true;
      cikti.innerHTML = `<p class="dn-ozet" role="status">${kac(M.denetleniyor)}</p>`;
      try {
        cikti.innerHTML = sonuclarHtml(await denetle(form.elements.adres.value), dil);
      } finally {
        dugme.disabled = false;
      }
    });
  }

  function baslat(belge) {
    const dil = belge.documentElement.lang === 'tr' ? 'tr' : 'en';
    const s = belge.querySelector('[data-sihirbaz]');
    if (s) sihirbazBaslat(s, dil);
    const d = belge.querySelector('[data-denetleyici]');
    if (d) denetleyiciBaslat(d, dil);
  }

  return { PLATFORMLAR, ZIP, BETIK, VARSAYILAN, METIN, kokenNormalize, kodlar, adimlarHtml, bicimle, kesifAdaylari, kesifYolu, degerlendir, sonuclarHtml, denetle, baslat };
});
