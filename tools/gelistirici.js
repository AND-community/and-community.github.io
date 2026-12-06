'use strict';
// Geliştiriciler › AND ile giriş sayfası (gelistiriciler/and-ile-giris/ ve
// tr/gelistiriciler/and-ile-giris/): site sahipleri için tanıtım, kurulum
// sihirbazı ve kurulum denetleyicisi. Metinler G tablosundadır; sihirbazın
// adımları ve denetleyicinin sonuçları assets/js/giris-sihirbaz.js'tedir (aynı
// dosya JavaScript'siz çıktıyı da üretir). tools/olustur.js çağırır.
const sihirbaz = require('../assets/js/giris-sihirbaz.js');

const YOL = { en: '/gelistiriciler/and-ile-giris/', tr: '/tr/gelistiriciler/and-ile-giris/' };

// AND'ın düğmesindeki küre (giris/js/and-giris.js GLOBE).
const KURE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z"/></svg>';

const PLATFORM_ADI = { wordpress: 'WordPress', php: 'PHP', node: 'Node.js', python: 'Python', go: 'Go' };

function G(DEPO, DOSYA) {
  const GIRIS = `${DEPO}/tree/main/giris`;
  return {
    en: {
      baslik: 'Sign in with AND for websites: setup and checker · AND',
      aciklama: 'Let AND users sign up on your site with one click: no passwords, no e-mail, no third-party login server. Setup for WordPress, PHP, Node.js, Python and Go, and a setup checker.',
      h1: 'Sign in with AND',
      ozet: 'Add a “Sign up with AND” button to your site. Visitors who use AND create an account with one click and a confirmation in AND on their computer. No passwords, no e-mail addresses, no third-party login server: your server checks an Ed25519 signature itself.',
      cta1: 'Set it up', cta2: 'Libraries and protocol on GitHub',
      dugmeler: ['Sign up with AND', 'Sign in with AND'],
      dugmeNot: 'The button, as `and-giris.js` draws it. Pressing it asks AND on the visitor’s computer.',
      nasil: {
        id: 'how-it-works', baslik: 'How it works',
        giris: 'There is no AND server in between: the visitor’s browser talks to AND on their own computer, and AND talks to your site.',
        adimlar: [
          ['The visitor presses the button.', 'It reaches AND on their computer through a local connection (127.0.0.1); if it can’t, it opens AND with an `and://` link.'],
          ['AND asks.', 'It shows your site’s name, what you ask for, and an 8-character code that matches the one on the page. Nothing is sent before the visitor approves.'],
          ['Your server checks the signature.', 'AND signs a short-lived statement with a key made only for your site. The library verifies it and signs the visitor in: into its own 30-day session, or through your sign-in function if your site has its own accounts.'],
        ],
        son: 'On a phone or another computer, the page shows your address and a code, and the visitor types them into AND on their computer.',
      },
      alirsin: {
        id: 'what-you-get', baslik: 'What you get',
        giris: 'Your pages get a verified user (with your own accounts, your sign-in function does). Nothing else is shared, and only what the visitor approved.',
        liste: [
          ['`kimlik`', 'The visitor’s identity on your site: permanent and unique to your domain. Use it as the account key.'],
          ['`ad`', 'Their display name, if they share it. Show it, but don’t identify anyone by it.'],
          ['`and_kimligi`', 'Their real AND identity, only if you ask for it and they agree. It is the same on every site, so ask only if you need it.'],
          ['`kanal`', '`yerel` when the browser confirmed your site to AND, `baglanti` when the visitor used a link or a code.'],
        ],
      },
      kurulum: {
        id: 'set-it-up', baslik: 'Set it up',
        giris: 'Pick your platform and enter your site’s address: the steps and the code follow your choices. Each library is one dependency-free file under the MIT license, and it keeps signed-in visitors in its own session: unless your site has its own accounts, you write no account code.',
        platform: 'Platform',
        koken: 'Your site’s address', ad: 'Site name shown in AND',
        hesaplar: 'My site has its own user accounts: send AND sign-ins to my code',
        andKimligi: 'Also ask for the visitor’s AND identity',
        yalnizYerel: 'Accept only AND on the visitor’s own computer (no codes, no other devices). Recommended for money, sensitive accounts and admin areas',
        wpNot: 'WordPress uses its own address and site name; only the two options above apply.',
      },
      denetle: {
        id: 'check', baslik: 'Check your setup',
        giris: 'Enter your site’s address. Your browser reads the site’s discovery document and health endpoint directly; nothing goes through this website.',
        etiket: 'Site address', dugme: 'Check setup', yerTutucu: 'example.com',
        yerel: 'While developing, `http://localhost:3000` (your port) works too.',
        jsYok: 'The check runs in your browser and needs JavaScript.',
      },
      bilgi: {
        id: 'good-to-know', baslik: 'Good to know',
        giris: '',
        liste: [
          ['Choose the domain once', 'Identities are derived from your domain (`alan`, by default your site’s host). Changing it gives every user a new identity. Subdomains that should share users set the parent domain.'],
          ['Local only', 'With `yalnizYerel`, only the local connection counts, where the browser vouches for your site. That is safer against look-alike sites, but visitors can’t use a code or another device. It is the recommended setting for sites that handle money or sensitive accounts. Even without it, AND warns visitors who signed in to your site through the local connection before when a later request for it arrives by link or code, and asks them to check the address bar.'],
          ['The built-in session', 'Without your own accounts, the library sets a signed, HttpOnly cookie for 30 days. `/and-giris/ben` tells your scripts who is signed in, and a form posted to `/and-giris/cikis` signs out (`and-giris.php?u=ben` and `?u=cikis` with PHP).'],
          ['More than one server', 'Pending sign-ins live for 10 minutes in memory (in files with PHP). With several processes or servers, give the library a shared store (four methods on your database or Redis) and the same `AND_GIRIS_ANAHTAR` on each.'],
          ['Content Security Policy', 'The button talks to AND on the visitor’s computer: allow `http://127.0.0.1:47391 http://127.0.0.1:47392 http://127.0.0.1:47393` in `connect-src` and the script’s origin in `script-src`. `style-src` needs nothing: the button uses a constructable stylesheet.'],
          ['Privacy', 'No third party sees a sign-in, and sites can’t match their users with each other: every site gets a different identity for the same person.'],
          ['An open protocol', `Documented, with test vectors that every library passes: write your own from the ${'[protocol](' + DOSYA + '/giris/PROTOKOL.md)'} (in Turkish).`],
        ],
        son: `The full guide is ${'[giris/README.md](' + DOSYA + '/giris/README.md)'}; a complete example site is in ${'[giris/ornek](' + GIRIS + '/ornek)'}.`,
      },
      gizlilik: 'This page sets no cookies and has no analytics. The setup check runs in your browser and asks only the site you enter.',
    },
    tr: {
      baslik: 'Web siteleri için AND ile giriş: kurulum ve denetleyici · AND',
      aciklama: 'AND kullananlar sitene tek tıkla kaydolsun: parola, e-posta ve üçüncü taraf giriş sunucusu yok. WordPress, PHP, Node.js, Python ve Go için kurulum ve kurulum denetleyicisi.',
      h1: 'AND ile giriş',
      ozet: 'Sitene bir “AND ile kaydol” düğmesi ekle. AND kullanan ziyaretçiler tek tıkla ve bilgisayarlarındaki AND’da bir onayla hesap açar. Parola yok, e-posta adresi yok, üçüncü taraf giriş sunucusu yok: Ed25519 imzasını sunucun kendisi doğrular.',
      cta1: 'Kur', cta2: 'GitHub’da kütüphaneler ve protokol',
      dugmeler: ['AND ile kaydol', 'AND ile giriş yap'],
      dugmeNot: 'Düğme, `and-giris.js`’in çizdiği gibi. Basınca ziyaretçinin bilgisayarındaki AND’a sorar.',
      nasil: {
        id: 'nasil-calisir', baslik: 'Nasıl çalışır',
        giris: 'Arada bir AND sunucusu yok: ziyaretçinin tarayıcısı kendi bilgisayarındaki AND’la, AND da sitenle konuşur.',
        adimlar: [
          ['Ziyaretçi düğmeye basar.', 'Düğme bilgisayarındaki AND’a yerel bir bağlantıyla (127.0.0.1) ulaşır; ulaşamazsa AND’ı bir `and://` bağlantısıyla açar.'],
          ['AND sorar.', 'Sitenin adını, ne istediğini ve sayfadakiyle aynı olan 8 karakterlik bir kodu gösterir. Ziyaretçi onaylamadan hiçbir şey gönderilmez.'],
          ['Sunucun imzayı doğrular.', 'AND, yalnızca bu siteye özel bir anahtarla kısa ömürlü bir belge imzalar. Kütüphane onu doğrular ve ziyaretçiyi içeri alır: kendi 30 günlük oturumuna ya da sitenin kendi hesapları varsa giriş işlevin aracılığıyla.'],
        ],
        son: 'Telefonda ya da başka bir bilgisayarda sayfa sitenin adresini ve bir kod gösterir; ziyaretçi bunları bilgisayarındaki AND’a yazar.',
      },
      alirsin: {
        id: 'ne-alirsin', baslik: 'Ne alırsın',
        giris: 'Sayfaların doğrulanmış bir kullanıcı alır (kendi hesapların varsa giriş işlevin alır). Başka hiçbir şey paylaşılmaz; paylaşılan da yalnızca ziyaretçinin onayladığıdır.',
        liste: [
          ['`kimlik`', 'Ziyaretçinin sitendeki kimliği: kalıcı ve alanına özel. Hesap anahtarı olarak bunu kullan.'],
          ['`ad`', 'Paylaşırsa görünen adı. Göster ama kimseyi onunla tanıma.'],
          ['`and_kimligi`', 'Gerçek AND kimliği; yalnızca sen istersen ve ziyaretçi kabul ederse. Her sitede aynıdır, bu yüzden yalnızca gerekiyorsa iste.'],
          ['`kanal`', 'Tarayıcı sitenin kökenini AND’a doğruladıysa `yerel`, ziyaretçi bir bağlantı ya da kod kullandıysa `baglanti`.'],
        ],
      },
      kurulum: {
        id: 'kurulum', baslik: 'Kur',
        giris: 'Platformunu seç ve sitenin adresini yaz: adımlar ve kod seçimlerine göre değişir. Her kütüphane, MIT lisanslı, bağımlılıksız tek bir dosyadır ve giriş yapan ziyaretçiyi kendi oturumunda tutar: sitenin kendi hesapları yoksa hesap kodu yazmazsın.',
        platform: 'Platform',
        koken: 'Sitenin adresi', ad: 'AND’da görünecek site adı',
        hesaplar: 'Sitemin kendi kullanıcı hesapları var: AND girişlerini koduma gönder',
        andKimligi: 'Ziyaretçinin AND kimliğini de iste',
        yalnizYerel: 'Yalnızca ziyaretçinin kendi bilgisayarındaki AND’ı kabul et (kod ve başka cihaz yok). Para, hassas hesaplar ve yönetim bölümleri için önerilir',
        wpNot: 'WordPress kendi adresini ve site adını kullanır; yalnızca yukarıdaki iki seçenek geçerlidir.',
      },
      denetle: {
        id: 'denetle', baslik: 'Kurulumu denetle',
        giris: 'Sitenin adresini yaz. Tarayıcın sitenin keşif belgesini ve sağlık ucunu doğrudan okur; hiçbir şey bu siteden geçmez.',
        etiket: 'Site adresi', dugme: 'Kurulumu denetle', yerTutucu: 'ornek.com',
        yerel: 'Geliştirirken `http://localhost:3000` (kendi portun) da olur.',
        jsYok: 'Denetim tarayıcında çalışır ve JavaScript ister.',
      },
      bilgi: {
        id: 'bilmekte-fayda', baslik: 'Bilmekte fayda var',
        giris: '',
        liste: [
          ['Alanı bir kez seç', 'Kimlikler alanından türetilir (`alan`, varsayılanı sitenin ana bilgisayarı). Değiştirirsen her kullanıcı yeni bir kimlik alır. Aynı kullanıcıları görmesi gereken alt alan adları üst alanı kullanır.'],
          ['Yalnızca yerel', '`yalnizYerel` ile yalnızca tarayıcının sitene kefil olduğu yerel bağlantı geçerlidir. Benzer görünen sitelere karşı daha güvenlidir ama ziyaretçiler kod ya da başka cihaz kullanamaz. Para ya da hassas hesaplarla çalışan siteler için önerilen ayar budur. Kapalıyken de AND, sitene daha önce yerel bağlantıyla girmiş bir ziyaretçiyi, sonraki istek bağlantıyla ya da kodla gelirse uyarır ve adres çubuğunu kontrol etmesini ister.'],
          ['Hazır oturum', 'Kendi hesapların yoksa kütüphane 30 günlük, imzalı, HttpOnly bir çerez koyar. `/and-giris/ben` betiklerine kimin giriş yaptığını söyler, `/and-giris/cikis`’e gönderilen bir form oturumu kapatır (PHP’de `and-giris.php?u=ben` ve `?u=cikis`).'],
          ['Birden çok sunucu', 'Bekleyen girişler 10 dakika bellekte (PHP’de dosyalarda) yaşar. Birden çok süreç ya da sunucu varsa kütüphaneye ortak bir depo (veritabanın ya da Redis üzerinde dört yöntem) ve her birinde aynı `AND_GIRIS_ANAHTAR`’ı ver.'],
          ['İçerik Güvenliği Politikası', 'Düğme ziyaretçinin bilgisayarındaki AND’la konuşur: `connect-src`’ye `http://127.0.0.1:47391 http://127.0.0.1:47392 http://127.0.0.1:47393`’ü, `script-src`’ye betiğin kökenini ekle. `style-src`’ye bir şey gerekmez: düğme kurulabilir bir stil sayfası kullanır.'],
          ['Gizlilik', 'Bir girişi hiçbir üçüncü taraf görmez ve siteler kullanıcılarını birbirleriyle eşleştiremez: her site aynı kişi için farklı bir kimlik alır.'],
          ['Açık protokol', `Belgelidir ve her kütüphanenin geçtiği test vektörleri vardır: kendi kütüphaneni ${'[protokolden](' + DOSYA + '/giris/PROTOKOL.md)'} yazabilirsin.`],
        ],
        son: `Rehberin tamamı ${'[giris/README.tr.md](' + DOSYA + '/giris/README.tr.md)'}’de; eksiksiz bir örnek site ${'[giris/ornek](' + GIRIS + '/ornek)'}’te.`,
      },
      gizlilik: 'Bu sayfa çerez kullanmaz ve ziyaretçi istatistiği tutmaz. Kurulum denetimi tarayıcında çalışır ve yalnızca yazdığın siteye sorar.',
    },
  };
}

// y: olustur.js'in ortak parçaları {e, bas, ust, altBilgi, bolum, M, DEPO, DOSYA, kopyala}.
function gelistiriciSayfasi(dil, y) {
  const g = G(y.DEPO, y.DOSYA)[dil];
  const m = y.M[dil];
  const { e } = y;
  const b = (s) => sihirbaz.bicimle(s);
  const v = sihirbaz.VARSAYILAN[dil];
  // JavaScript'siz hâl: hazır oturum, anahtar ve zip yok (tarayıcı üretir).
  const ayar = { koken: v.koken, ad: v.ad, andKimligi: false, yalnizYerel: false, hesaplar: false };
  const k = g.kurulum;
  const d = g.denetle;

  const platformlar = sihirbaz.PLATFORMLAR.map((p, i) => `<label class="sh-platform"><input type="radio" name="platform" value="${p}"${i === 0 ? ' checked' : ''}><span>${PLATFORM_ADI[p]}</span></label>`).join('');
  const form = `<form class="sihirbaz" data-sihirbaz data-secili="wordpress">
<fieldset class="sh-platformlar"><legend>${e(k.platform)}</legend>${platformlar}</fieldset>
<div class="sh-alanlar">
<p class="sh-alan"><label for="sh-koken">${e(k.koken)}</label><input id="sh-koken" name="koken" type="text" inputmode="url" autocomplete="url" spellcheck="false" placeholder="${e(v.koken)}"></p>
<p class="sh-alan"><label for="sh-ad">${e(k.ad)}</label><input id="sh-ad" name="ad" type="text" maxlength="64" spellcheck="false" placeholder="${e(v.ad)}"></p>
<p class="sh-kutu sh-hesaplar"><input id="sh-hesaplar" name="hesaplar" type="checkbox"><label for="sh-hesaplar">${e(k.hesaplar)}</label></p>
<p class="sh-kutu"><input id="sh-and-kimligi" name="and_kimligi" type="checkbox"><label for="sh-and-kimligi">${e(k.andKimligi)}</label></p>
<p class="sh-kutu"><input id="sh-yalniz-yerel" name="yalniz_yerel" type="checkbox"><label for="sh-yalniz-yerel">${e(k.yalnizYerel)}</label></p>
<p class="sh-hata" data-sihirbaz-hata role="alert" hidden></p>
<p class="sh-wp-not soluk">${e(k.wpNot)}</p>
</div>
<div class="sh-ciktilar">${sihirbaz.PLATFORMLAR.map((p) => `<div class="sh-cikti" data-platform-cikti="${p}">${sihirbaz.adimlarHtml(p, ayar, dil)}</div>`).join('')}</div>
</form>`;

  const denetleyici = `<form class="denetleyici" data-denetleyici novalidate>
<p class="sh-alan"><label for="dn-adres">${e(d.etiket)}</label><span class="dn-satir"><input id="dn-adres" name="adres" type="text" inputmode="url" autocomplete="url" spellcheck="false" placeholder="${e(d.yerTutucu)}"><button type="submit" class="dugme dugme-dolu">${e(d.dugme)}</button></span></p>
<p class="soluk dn-not">${b(d.yerel)}</p>
<noscript><p class="dn-ozet dn-uyari">${e(d.jsYok)}</p></noscript>
<div class="dn-cikti" data-denetleyici-cikti aria-live="polite"></div>
</form>`;

  const kv = (liste) => `<dl class="kv kv-izgara">${liste.map(([dt, dd]) => `<div><dt>${b(dt)}</dt><dd>${b(dd)}</dd></div>`).join('')}</dl>`;
  const n = g.nasil;
  const sayfa = { yol: YOL[dil], alternatif: YOL, baslik: g.baslik, aciklama: g.aciklama, betikler: ['/assets/js/giris-sihirbaz.js'], gelistirici: true };

  return `${y.bas(m, sayfa)}
<body>
${y.ust(m, sayfa)}
<main id="icerik">
<section class="giris sayfa gd-giris" aria-labelledby="giris-baslik">
<div class="giris-metin">
<h1 id="giris-baslik">${e(g.h1)}</h1>
<p class="ozet">${e(g.ozet)}</p>
<p class="eylemler"><a class="dugme dugme-dolu" href="#${k.id}">${e(g.cta1)}</a><a class="dugme" href="${y.DEPO}/tree/main/giris">${e(g.cta2)}</a></p>
</div>
<figure class="gd-dugmeler">
<div class="gd-ornekler" aria-hidden="true"><span class="gd-dugme">${KURE}${e(g.dugmeler[0])}</span><span class="gd-dugme gd-acik">${KURE}${e(g.dugmeler[1])}</span></div>
<figcaption>${b(g.dugmeNot)}</figcaption>
</figure>
</section>
${y.bolum(n, e(n.giris), `<ol class="adimlar gd-adimlar">${n.adimlar.map(([bas, r]) => `<li><strong>${e(bas)}</strong> ${b(r)}</li>`).join('')}</ol>
<p class="soluk nasil-son">${e(n.son)}</p>`, 'koyu')}
${y.bolum(g.alirsin, e(g.alirsin.giris), kv(g.alirsin.liste))}
${y.bolum(k, e(k.giris), form, 'koyu')}
${y.bolum(d, e(d.giris), denetleyici)}
${y.bolum(g.bilgi, '', `${kv(g.bilgi.liste)}
<p class="guvenlik-son">${b(g.bilgi.son)}</p>`, 'koyu')}
</main>
${y.altBilgi(m, { gizlilik: g.gizlilik, alternatif: YOL })}
</body>
</html>
`;
}

module.exports = { gelistiriciSayfasi, YOL };
