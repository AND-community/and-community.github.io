// AND ile giriş: kurulum sihirbazı ve kurulum denetleyicisi (geliştirici sayfası).
// Sihirbaz, seçilen platform ve site için kopyalanacak kodu ve adımları üretir
// (PHP için doldurulmuş dosyaları tarayıcıda bir zip'e de koyar); denetleyici, girilen sitenin keşif belgesini ve sağlık ucunu ziyaretçinin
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
    sha256: 'd710ad0cdc02ef95138d8e6bc11ccb1b5df9c79467ca2b7b0e99e88a42da6e15',
  };

  // Düğme betiği: sürüme sabit jsDelivr adresi ve SRI özeti (AND deposunda
  // giris/js/and-giris.js; README'deki aynı satırı giris/js/test.js denetler).
  const BETIK = {
    adres: 'https://cdn.jsdelivr.net/gh/AND-community/AND@giris-v1.0.0/giris/js/and-giris.js',
    sri: 'sha384-Oe2V0xbFAZGq1eX9LQJOIbHITJvPHiWMh7oYNoyzAmQzkr4MzG7wxFtHnwCAj4eb',
  };

  // PHP için hazır zip: kütüphane ile düğme betiğinin bu siteden sunulan,
  // sürüme sabit kopyaları (AND deposunda giris/php/and-giris.php ve
  // giris/js/and-giris.js). Sihirbaz onları özetleriyle doğrular, ayar dosyası
  // ve örnek sayfayla birlikte tarayıcıda zip'ler (tools/denetle.js özetleri
  // ve kopyaların depodakilerle aynılığını denetler).
  const PHP_DOSYALAR = [
    { ad: 'and-giris.php', yol: '/assets/indir/giris-1.0.0/and-giris.php.txt', sha256: '8bb5ec9003cea8464f63635914b2e3bb98480e6e0de8810bfa6d1e70bbda9b10' },
    { ad: 'and-giris.js', yol: '/assets/indir/giris-1.0.0/and-giris.js', sha256: 'bd87972cbd6992b682f00fa00b6c2ee9079231880cbbe8e5e76afdefba978563' },
  ];
  const PHP_ZIP = 'and-giris-php.zip';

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
        node: '// Find the account by kullanici.kimlik or create it, then start your session (with express-session, say).',
        python: '# Find the account by kullanici[\'kimlik\'] or create it, then sign it in.',
        go: '// Find the account by k.Kimlik or create it, then set your session cookie on w.',
      },
      kullaniciYorum: {
        php: "// null, or ['kimlik' => …, 'ad' => …, 'kanal' => …]",
        node: '// null, or { kimlik, ad, kanal }',
        python: "# None, or {'kimlik': …, 'ad': …, 'kanal': …}",
      },
      sayfaYorum: { node: '// … the page for kullanici.kimlik', go: '_ = k // … the page for k.Kimlik' },
      sayfa: { baslik: 'Account', merhaba: 'Hello', cikis: 'Sign out' },
      zipHata: 'The download couldn’t be prepared. Reload the page and try again.',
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
        phpZipOturum: 'Download {zip} and unzip it into your site’s root folder (PHP 7.4+ with the sodium extension, built in since PHP 7.2). It holds `and-giris.php`, `and-giris.js` and the two files below, filled in.',
        phpZipHesap: 'Download {zip} and unzip it into your site’s root folder (PHP 7.4+ with the sodium extension, built in since PHP 7.2). It holds `and-giris.php`, `and-giris.js` and the `and-giris-ayar.php` below, filled in.',
        phpAyar: 'Next to them, create `and-giris-ayar.php`:',
        phpAyarZip: '`and-giris-ayar.php`, your settings:',
        phpSayfa: 'Create `account.php`: it shows visitors the button and, once they’ve signed in, their name and a sign-out button. Your own pages use the same lines:',
        phpSayfaZip: '`account.php` shows visitors the button and, once they’ve signed in, their name and a sign-out button. Your own pages use the same lines:',
        phpSinav: 'Open `{adres}`, press the button and sign in. The checker below tests the setup too.',
        phpDugme: 'Put the button on your sign-in page:',
        nodeIndir: `Save [\`and-giris.js\`](${HAM}/node/and-giris.js) in your project (Node.js 18+, no dependencies).`,
        nodeKur: 'Add it to your Express app. Without Express, call the same function from your `http` handler: `(req, res, next)`.',
        nodeKurOturum: 'Add it to your Express app; `giris.kullanici(req)` tells your pages who is signed in. Without Express, call `giris(req, res, next)` from your `http` handler.',
        pyIndir: `Save [\`and_giris.py\`](${HAM}/python/and_giris.py) in your project (Python 3.9+, no dependencies).`,
        pyKur: 'Create it with your sign-in function:',
        pyKurOturum: 'Create it with your address:',
        pyBagla: 'Mount it in your framework (one of these):',
        pyKullanici: 'In your views, `giris.kullanici(request)` is the signed-in visitor (with plain WSGI, pass `environ`):',
        goIndir: 'Add the library (Go 1.25+):',
        goKur: 'Mount the handler in your server:',
        goKurOturum: 'Mount it in your server; `site.Kullanicisi(r)` tells your handlers who is signed in:',
        dugmeHtml: 'Put the button on your sign-in page:',
        cikis: 'A sign-out button:',
        anahtar: 'Set this secret in your server’s environment. It signs the session cookies: keep it secret and use the same value on every server. Without it, every restart signs everyone out.',
        anahtarYok: 'Set `AND_GIRIS_ANAHTAR` in your server’s environment to 32 or more random characters (`openssl rand -base64 32`). It signs the session cookies: keep it secret and use the same value on every server. Without it, every restart signs everyone out.',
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
        'oturum:tamam': 'Built-in session: on, with a lasting key. Visitors stay signed in for 30 days.',
        'oturum:uyari': 'The built-in session signs its cookies with a temporary key: every restart signs everyone out, and other processes or servers don’t accept them. Fine while developing; on the live server set `AND_GIRIS_ANAHTAR` to 32 or more random characters (`openssl rand -base64 32`).',
        'alan:tamam': 'Identities are bound to `{alan}`. Keep it: a different domain gives every user a new identity.',
      },
    },
    tr: {
      kopyala: 'Kopyala',
      yorum: {
        php: '// Hesabı $kullanici[\'kimlik\'] ile bul ya da aç, sonra oturumu aç.',
        node: '// Hesabı kullanici.kimlik ile bul ya da aç, sonra oturumu başlat (ör. express-session ile).',
        python: '# Hesabı kullanici[\'kimlik\'] ile bul ya da aç, sonra oturumu aç.',
        go: '// Hesabı k.Kimlik ile bul ya da aç, sonra oturum çerezini w\'ye koy.',
      },
      kullaniciYorum: {
        php: "// null ya da ['kimlik' => …, 'ad' => …, 'kanal' => …]",
        node: '// null ya da { kimlik, ad, kanal }',
        python: "# None ya da {'kimlik': …, 'ad': …, 'kanal': …}",
      },
      sayfaYorum: { node: "// … kullanici.kimlik'in sayfası", go: "_ = k // … k.Kimlik'in sayfası" },
      sayfa: { baslik: 'Hesabım', merhaba: 'Merhaba', cikis: 'Çıkış yap' },
      zipHata: 'İndirme hazırlanamadı. Sayfayı yenileyip yeniden dene.',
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
        phpZipOturum: '{zip} dosyasını indir ve sitenin kök klasörüne aç (PHP 7.4+ ve sodium eklentisi; PHP 7.2’den beri yerleşik). İçinde `and-giris.php`, `and-giris.js` ve aşağıdaki iki dosya doldurulmuş olarak var.',
        phpZipHesap: '{zip} dosyasını indir ve sitenin kök klasörüne aç (PHP 7.4+ ve sodium eklentisi; PHP 7.2’den beri yerleşik). İçinde `and-giris.php`, `and-giris.js` ve aşağıdaki `and-giris-ayar.php` doldurulmuş olarak var.',
        phpAyar: 'Yanlarına `and-giris-ayar.php` dosyasını oluştur:',
        phpAyarZip: '`and-giris-ayar.php`, ayarların:',
        phpSayfa: '`hesabim.php` dosyasını oluştur: ziyaretçiye düğmeyi, giriş yapınca da adını ve bir çıkış düğmesini gösterir. Kendi sayfaların da aynı satırları kullanır:',
        phpSayfaZip: '`hesabim.php` ziyaretçiye düğmeyi, giriş yapınca da adını ve bir çıkış düğmesini gösterir. Kendi sayfaların da aynı satırları kullanır:',
        phpSinav: '`{adres}` adresini aç, düğmeye bas ve giriş yap. Aşağıdaki denetleyici de kurulumu sınar.',
        phpDugme: 'Düğmeyi giriş sayfana koy:',
        nodeIndir: `[\`and-giris.js\`](${HAM}/node/and-giris.js) dosyasını projene kaydet (Node.js 18+, bağımlılık yok).`,
        nodeKur: 'Express uygulamana ekle. Express yoksa aynı işlevi `http` işleyicinden çağır: `(req, res, next)`.',
        nodeKurOturum: 'Express uygulamana ekle; `giris.kullanici(req)` sayfalarına kimin giriş yaptığını söyler. Express yoksa `http` işleyicinden `giris(req, res, next)`’i çağır.',
        pyIndir: `[\`and_giris.py\`](${HAM}/python/and_giris.py) dosyasını projene kaydet (Python 3.9+, bağımlılık yok).`,
        pyKur: 'Giriş işlevinle oluştur:',
        pyKurOturum: 'Sitenin adresiyle oluştur:',
        pyBagla: 'Çatına bağla (bunlardan biri):',
        pyKullanici: 'Görünümlerinde `giris.kullanici(request)` giriş yapan ziyaretçidir (yalın WSGI’da `environ` ver):',
        goIndir: 'Kütüphaneyi ekle (Go 1.25+):',
        goKur: 'İşleyiciyi sunucuna bağla:',
        goKurOturum: 'Sunucuna bağla; `site.Kullanicisi(r)` işleyicilerine kimin giriş yaptığını söyler:',
        dugmeHtml: 'Düğmeyi giriş sayfana koy:',
        cikis: 'Bir çıkış düğmesi:',
        anahtar: 'Bu gizli değeri sunucunun ortamına koy. Oturum çerezlerini imzalar: gizli tut ve her sunucuda aynısını kullan. Yoksa her yeniden başlatma herkesi oturumdan çıkarır.',
        anahtarYok: 'Sunucunun ortamında `AND_GIRIS_ANAHTAR`’ı 32 ya da daha çok rastgele karaktere ayarla (`openssl rand -base64 32`). Oturum çerezlerini imzalar: gizli tut ve her sunucuda aynısını kullan. Yoksa her yeniden başlatma herkesi oturumdan çıkarır.',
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
        'oturum:tamam': 'Hazır oturum: açık, kalıcı bir anahtarla. Ziyaretçiler 30 gün oturumda kalır.',
        'oturum:uyari': 'Hazır oturum, çerezlerini geçici bir anahtarla imzalıyor: her yeniden başlatma herkesi oturumdan çıkarır, öteki süreçler ve sunucular da bu çerezleri tanımaz. Geliştirirken sorun değil; yayındaki sunucuda `AND_GIRIS_ANAHTAR`’ı 32 ya da daha çok rastgele karaktere ayarla (`openssl rand -base64 32`).',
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

  // kodlar, bir platformun adımlarıdır: [{metin, degerler?, kod?, dosya?}].
  // metin bir şablondur (bicimle, degerler ile), kod düz metindir; dosya, kodun
  // PHP zip'indeki dosya adıdır. ayar: {koken, ad, andKimligi, yalnizYerel,
  // hesaplar, anahtar?, zip?}. hesaplar yoksa kütüphanenin hazır oturumu
  // kullanılır: hesap kodu yok, sayfalar kullanıcıyı kütüphaneden okur.
  // anahtar tarayıcıda üretilen oturum anahtarıdır; zip, tarayıcının PHP
  // zip'ini hazırlayabildiğidir. Varsayılanlar (ad boş, yalnızca görünen ad,
  // iki yol da açık) yazılmaz.
  function kodlar(platform, ayar, dil) {
    const M = METIN[dil] || METIN.en;
    const A = M.adimlar;
    const koken = ayar.koken;
    const yerel = YEREL.test(new URL(koken).hostname);
    const ad = String(ayar.ad || '');
    const oturum = !ayar.hesaplar;
    const dugme = `<script src="${BETIK.adres}" integrity="${BETIK.sri}" crossorigin="anonymous" defer></script>\n<div data-and-giris data-sonra="${M.sonra}"></div>`;
    const yerelAdim = yerel ? [{ metin: A.yerel }] : [];
    const son = [...yerelAdim, { metin: A.sinav }];
    // Hazır oturumda (Node.js, Python, Go) çıkış formu ve oturum anahtarı;
    // PHP'nin anahtarı depo klasöründe kendiliğinden kalıcıdır.
    const oturumAdimlari = oturum ? [
      { metin: A.cikis, kod: `<form method="post" action="/and-giris/cikis"><button>${M.sayfa.cikis}</button></form>` },
      ayar.anahtar ? { metin: A.anahtar, kod: `AND_GIRIS_ANAHTAR=${ayar.anahtar}` } : { metin: A.anahtarYok },
    ] : [];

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
      const giris = oturum ? [] : [
        "    'giris_yapildi' => function (array $kullanici) {",
        `        ${M.yorum.php}`,
        '        if (session_status() !== PHP_SESSION_ACTIVE) {',
        '            session_start();',
        '        }',
        `        $_SESSION['${M.oturum}'] = $kullanici['kimlik'];`,
        '    },'];
      const ayarKod = ['<?php', 'AndGiris::ayarla([', ...satir, ...giris, ']);'].join('\n');
      const zip = { html: `<button type="button" class="sh-zip" data-php-zip>${kac(PHP_ZIP)}</button>` };
      const ilk = ayar.zip
        ? [{ metin: oturum ? A.phpZipOturum : A.phpZipHesap, degerler: { zip } }, { metin: A.phpAyarZip, kod: ayarKod, dosya: 'and-giris-ayar.php' }]
        : [{ metin: A.phpIndir }, { metin: A.phpAyar, kod: ayarKod, dosya: 'and-giris-ayar.php' }];
      if (!oturum) {
        return [...ilk, { metin: A.phpDugme, kod: `<?php require 'and-giris.php'; AndGiris::dugme(['sonra' => '${M.sonraPhp}']); ?>` }, ...son];
      }
      // Örnek sayfa: ziyaretçiye düğme, giriş yapana adı ve çıkış düğmesi.
      const S = M.sayfa;
      const sayfa = ['<?php', "require 'and-giris.php';", `$kullanici = AndGiris::kullanici(); ${M.kullaniciYorum.php}`, '?>',
        '<!doctype html>', `<html lang="${dil === 'tr' ? 'tr' : 'en'}">`, '<meta charset="utf-8">', `<title>${S.baslik}</title>`,
        '<?php if ($kullanici): ?>',
        `<p>${S.merhaba}<?= isset($kullanici['ad']) ? ', ' . htmlspecialchars($kullanici['ad']) : '' ?>.</p>`,
        `<form method="post" action="<?= htmlspecialchars(AndGiris::cikisAdresi('${M.sonraPhp}')) ?>"><button>${S.cikis}</button></form>`,
        '<?php else: ?>',
        `<?php AndGiris::dugme(['sonra' => '${M.sonraPhp}']); ?>`,
        '<?php endif ?>'].join('\n');
      return [...ilk,
        { metin: ayar.zip ? A.phpSayfaZip : A.phpSayfa, kod: sayfa, dosya: M.sonraPhp.slice(1) },
        ...yerelAdim,
        { metin: A.phpSinav, degerler: { adres: koken + M.sonraPhp } }];
    }

    if (platform === 'node') {
      const satir = [`  koken: ${tirnak1(koken)},`];
      if (ad) satir.push(`  ad: ${tirnak1(ad)},`);
      if (ayar.andKimligi) satir.push("  istenenler: ['ad', 'and_kimligi'],");
      if (ayar.yalnizYerel) satir.push('  yalnizYerel: true,');
      if (yerel) satir.push('  gelistirici: true,');
      const kod = oturum
        ? ["const { andGiris } = require('./and-giris');", '', 'const giris = andGiris({', ...satir, '});', 'app.use(giris);', '',
          `app.get('${M.sonra}', (req, res) => {`,
          `  const kullanici = giris.kullanici(req); ${M.kullaniciYorum.node}`,
          "  if (!kullanici) return res.redirect('/');",
          `  ${M.sayfaYorum.node}`,
          '});'].join('\n')
        : ["const { andGiris } = require('./and-giris');", '', 'app.use(andGiris({', ...satir,
          '  girisYapildi: async (kullanici, req, res) => {',
          `    ${M.yorum.node}`,
          `    req.session.${M.oturum} = kullanici.kimlik;`,
          '  },', '}));'].join('\n');
      return [
        { metin: A.nodeIndir },
        { metin: oturum ? A.nodeKurOturum : A.nodeKur, kod },
        { metin: A.dugmeHtml, kod: dugme },
        ...oturumAdimlari,
        ...son,
      ];
    }

    if (platform === 'python') {
      const satir = [`    koken=${tirnak1(koken)},`];
      if (ad) satir.push(`    ad=${tirnak1(ad)},`);
      if (ayar.andKimligi) satir.push("    istenenler=['ad', 'and_kimligi'],");
      if (ayar.yalnizYerel) satir.push('    yalniz_yerel=True,');
      if (yerel) satir.push('    gelistirici=True,');
      const kod = oturum
        ? ['from and_giris import AndGiris', '', 'giris = AndGiris(', ...satir, ')'].join('\n')
        : ['from and_giris import AndGiris', '', '',
          'def giris_yapildi(kullanici, istek):',
          `    ${M.yorum.python}`,
          '    ...', '', '',
          'giris = AndGiris(', ...satir, '    giris_yapildi=giris_yapildi,', ')'].join('\n');
      const bagla = [M.python.flask, 'app.register_blueprint(giris.flask_blueprint())', '',
        M.python.django, 'urlpatterns = [*giris.django_urlpatterns(), ...]', '',
        M.python.wsgi, 'application = giris.wsgi_sarmala(application)'].join('\n');
      return [
        { metin: A.pyIndir },
        { metin: oturum ? A.pyKurOturum : A.pyKur, kod },
        { metin: A.pyBagla, kod: bagla },
        ...(oturum ? [{ metin: A.pyKullanici, kod: `kullanici = giris.kullanici(request)  ${M.kullaniciYorum.python}` }] : []),
        { metin: A.dugmeHtml, kod: dugme },
        ...oturumAdimlari,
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
      const kod = ['site, err := giris.Isleyici(giris.Ayar{',
        ...alanlar.map(([a, d]) => `\t${a}:${' '.repeat(en - a.length + 1)}${d},`),
        ...(oturum ? [] : [
          '\tGirisYapildi: func(w http.ResponseWriter, r *http.Request, k giris.Kullanici) error {',
          `\t\t${M.yorum.go}`,
          '\t\treturn nil',
          '\t},']),
        '})', 'if err != nil {', '\tlog.Fatal(err)', '}',
        'mux.Handle("/.well-known/and-giris.json", site)', 'mux.Handle("/and-giris/", site)',
        ...(oturum ? [
          `mux.HandleFunc("${M.sonra}", func(w http.ResponseWriter, r *http.Request) {`,
          '\tk, ok := site.Kullanicisi(r)',
          '\tif !ok {',
          '\t\thttp.Redirect(w, r, "/", http.StatusSeeOther)',
          '\t\treturn',
          '\t}',
          `\t${M.sayfaYorum.go}`,
          '})'] : [])].join('\n');
      return [
        { metin: A.goIndir, kod: 'go get github.com/AND-community/AND/giris' },
        { metin: oturum ? A.goKurOturum : A.goKur, kod },
        { metin: A.dugmeHtml, kod: dugme },
        ...oturumAdimlari,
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
      // Zip düğmesinin adımında, indirme hazırlanamazsa görünen satır.
      const zipHata = a.degerler && a.degerler.zip ? '<p class="sh-zip-hata" data-zip-hata role="alert" hidden></p>' : '';
      return `<li><p>${bicimle(a.metin, a.degerler)}</p>${zipHata}${kod}</li>`;
    }).join('')}</ol>`;
  }

  // ─── Zip ──────────────────────────────────────────────────────────────────
  // PHP zip'i tarayıcıda yazılır: sıkıştırmasız (yöntem 0), UTF-8 adlı kayıtlar.

  let crcTablosu = null;
  function crc32(b) {
    if (!crcTablosu) {
      crcTablosu = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        crcTablosu[n] = c >>> 0;
      }
    }
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = crcTablosu[(c ^ b[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  // zipYap: [{ad, veri: Uint8Array}] → Uint8Array. tarih, kayıtların (yerel) saatidir.
  function zipYap(dosyalar, tarih = new Date()) {
    const saat = (tarih.getHours() << 11) | (tarih.getMinutes() << 5) | (tarih.getSeconds() >> 1);
    const gun = ((Math.max(tarih.getFullYear(), 1980) - 1980) << 9) | ((tarih.getMonth() + 1) << 5) | tarih.getDate();
    const yereller = [];
    const merkez = [];
    let konum = 0;
    for (const d of dosyalar) {
      const ad = new TextEncoder().encode(d.ad);
      const crc = crc32(d.veri);
      const y = new DataView(new ArrayBuffer(30));
      y.setUint32(0, 0x04034b50, true);
      y.setUint16(4, 10, true); // gereken sürüm 1.0
      y.setUint16(6, 0x800, true); // ad UTF-8
      y.setUint16(10, saat, true);
      y.setUint16(12, gun, true);
      y.setUint32(14, crc, true);
      y.setUint32(18, d.veri.length, true);
      y.setUint32(22, d.veri.length, true);
      y.setUint16(26, ad.length, true);
      const m = new DataView(new ArrayBuffer(46));
      m.setUint32(0, 0x02014b50, true);
      m.setUint16(4, 20, true);
      m.setUint16(6, 10, true);
      m.setUint16(8, 0x800, true);
      m.setUint16(12, saat, true);
      m.setUint16(14, gun, true);
      m.setUint32(16, crc, true);
      m.setUint32(20, d.veri.length, true);
      m.setUint32(24, d.veri.length, true);
      m.setUint16(28, ad.length, true);
      m.setUint32(42, konum, true);
      yereller.push(new Uint8Array(y.buffer), ad, d.veri);
      merkez.push(new Uint8Array(m.buffer), ad);
      konum += 30 + ad.length + d.veri.length;
    }
    const merkezBoyu = merkez.reduce((t, p) => t + p.length, 0);
    const s = new DataView(new ArrayBuffer(22));
    s.setUint32(0, 0x06054b50, true);
    s.setUint16(8, dosyalar.length, true);
    s.setUint16(10, dosyalar.length, true);
    s.setUint32(12, merkezBoyu, true);
    s.setUint32(16, konum, true);
    const parcalar = [...yereller, ...merkez, new Uint8Array(s.buffer)];
    const cikti = new Uint8Array(parcalar.reduce((t, p) => t + p.length, 0));
    let i = 0;
    for (const p of parcalar) {
      cikti.set(p, i);
      i += p.length;
    }
    return cikti;
  }

  // phpZip, PHP kurulumunun zip'idir: sitedeki kütüphane kopyaları (özetleri
  // tutmazsa hata) ve kodlar'ın dosya adımları (ayar dosyası, örnek sayfa).
  async function phpZip(ayar, dil) {
    const kopyalar = await Promise.all(PHP_DOSYALAR.map(async (d) => {
      const r = await fetch(d.yol, { credentials: 'omit' });
      if (!r.ok) throw new Error(`${d.yol}: HTTP ${r.status}`);
      const veri = new Uint8Array(await r.arrayBuffer());
      const ozet = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', veri)), (x) => x.toString(16).padStart(2, '0')).join('');
      if (ozet !== d.sha256) throw new Error(`${d.yol}: SHA-256 ${ozet}`);
      return { ad: d.ad, veri };
    }));
    const yazilan = kodlar('php', ayar, dil).filter((a) => a.dosya).map((a) => ({ ad: a.dosya, veri: new TextEncoder().encode(`${a.kod}\n`) }));
    return zipYap([...kopyalar, ...yazilan]);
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
    // Hazır oturumun anahtarı: kalıcı ya da (yeniden başlatınca değişen) geçici.
    if (g.oturum === 'kalici') s.push({ durum: 'tamam', kod: 'oturum' });
    else if (g.oturum === 'gecici') s.push({ durum: 'uyari', kod: 'oturum' });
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

  // anahtarUret, hazır oturum için 32 rastgele baytın base64url'idir (43 karakter).
  function anahtarUret() {
    const b = new Uint8Array(32);
    crypto.getRandomValues(b);
    return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function sihirbazBaslat(form, dil) {
    const M = METIN[dil];
    const belge = form.ownerDocument;
    const pencere = belge.defaultView || {};
    const hata = form.querySelector('[data-sihirbaz-hata]');
    // Sayfa her açılışta yeni bir anahtar üretir; zip için özet (crypto.subtle,
    // yalnızca https ve localhost'ta) ve indirme (Blob) gerekir.
    const anahtar = pencere.crypto && pencere.crypto.getRandomValues ? anahtarUret() : undefined;
    const zip = !!(pencere.crypto && pencere.crypto.subtle && pencere.fetch && pencere.Blob && pencere.URL && pencere.URL.createObjectURL);
    let ayar = null;
    const guncelle = () => {
      const platform = (form.querySelector('input[name="platform"]:checked') || {}).value || 'wordpress';
      form.dataset.secili = platform;
      const n = kokenNormalize(form.elements.koken.value);
      const mesaj = n.hata ? M.kokenHata[n.hata] : '';
      hata.textContent = mesaj;
      hata.hidden = !mesaj;
      if (mesaj) form.elements.koken.setAttribute('aria-invalid', 'true');
      else form.elements.koken.removeAttribute('aria-invalid');
      ayar = {
        koken: n.koken || VARSAYILAN[dil].koken,
        ad: form.elements.ad.value.trim() || VARSAYILAN[dil].ad,
        andKimligi: form.elements.and_kimligi.checked,
        yalnizYerel: form.elements.yalniz_yerel.checked,
        hesaplar: form.elements.hesaplar.checked,
        anahtar,
        zip,
      };
      for (const kutu of form.querySelectorAll('[data-platform-cikti]')) {
        kutu.innerHTML = adimlarHtml(kutu.dataset.platformCikti, ayar, dil);
      }
    };
    form.addEventListener('input', guncelle);
    form.addEventListener('change', guncelle);
    form.addEventListener('submit', (o) => o.preventDefault());
    form.addEventListener('click', async (o) => {
      const dugme = o.target.closest && o.target.closest('[data-php-zip]');
      if (!dugme) return;
      const zipHata = dugme.closest('li').querySelector('[data-zip-hata]');
      dugme.disabled = true;
      try {
        const veri = await phpZip(ayar, dil);
        const adres = pencere.URL.createObjectURL(new pencere.Blob([veri], { type: 'application/zip' }));
        const a = belge.createElement('a');
        a.href = adres;
        a.download = PHP_ZIP;
        a.hidden = true;
        belge.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => pencere.URL.revokeObjectURL(adres), 60000);
        if (zipHata) zipHata.hidden = true;
      } catch (h) {
        if (zipHata) {
          zipHata.textContent = M.zipHata;
          zipHata.hidden = false;
        }
      } finally {
        dugme.disabled = false;
      }
    });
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

  return { PLATFORMLAR, ZIP, BETIK, PHP_DOSYALAR, PHP_ZIP, VARSAYILAN, METIN, kokenNormalize, kodlar, adimlarHtml, bicimle, crc32, zipYap, phpZip, kesifAdaylari, kesifYolu, degerlendir, sonuclarHtml, denetle, baslat };
});
