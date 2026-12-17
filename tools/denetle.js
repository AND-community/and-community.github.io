'use strict';
// AND web sitesinin üretilmiş çıktısını denetler: temalar, ana ekran kopyası,
// metinler ve iki dilin yapı eşitliği. Bağımlılık yok; önce sayfaları üret.
// Kullanım: node tools/olustur.js && node tools/denetle.js
// Her denetim "✓ ad" ya da "✗ ad: neden" yazar; biri bile başarısızsa çıkış 1.
const fs = require('fs');
const path = require('path');

const KOK = path.resolve(__dirname, '..');
const oku = (yol) => fs.readFileSync(path.join(KOK, yol), 'utf8');

// AND'ın hazır temaları, ui.Presets sırasıyla (AND deposunda ui/theme.go).
const TEMA_KIMLIKLERI = ['klasik', 'turkuaz', 'gece-moru', 'kehribar', 'orman', 'gul', 'okyanus', 'gun-batimi', 'lavanta', 'mono'];

const sayfalar = { en: oku('index.html'), tr: oku('tr/index.html') };
const bulunamadi = oku('404.html');
const css = oku('assets/css/site.css');
const betik = oku('assets/js/site.js');

let basarisiz = 0;
function denetim(ad, fn) {
  try {
    fn();
    console.log(`✓ ${ad}`);
  } catch (h) {
    basarisiz++;
    console.log(`✗ ${ad}: ${h.message}`);
  }
}
function bekle(kosul, mesaj) {
  if (!kosul) throw new Error(mesaj);
}
const anahtarlar = (govde) => [...govde.matchAll(/'?([a-z-]+)'?\s*:/g)].map((m) => m[1]);
const ayni = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ─── Temalar ────────────────────────────────────────────────────────────────

denetim('temalar-css', () => {
  const eksik = TEMA_KIMLIKLERI.slice(1).filter((id) => !css.includes(`:root[data-tema="${id}"] {`));
  bekle(!eksik.length, `site.css'te blok yok: ${eksik.join(', ')}`);
});

denetim('temalar-js', () => {
  const t = /const TEMALAR = \[([^\]]*)\]/.exec(betik);
  bekle(t, 'site.js: TEMALAR bulunamadı');
  const liste = [...t[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  bekle(ayni(liste, TEMA_KIMLIKLERI), `site.js TEMALAR: ${liste.join(', ')}`);
  const z = /const ZEMIN = \{([^}]*)\}/.exec(betik);
  bekle(z, 'site.js: ZEMIN bulunamadı');
  bekle(ayni(anahtarlar(z[1]), TEMA_KIMLIKLERI), `site.js ZEMIN: ${anahtarlar(z[1]).join(', ')}`);
  const adlar = [...betik.matchAll(/temaAdi: \{([^}]*)\}/g)];
  bekle(adlar.length === 2, `site.js: ${adlar.length} temaAdi nesnesi (2 bekleniyor)`);
  adlar.forEach((m) => bekle(ayni(anahtarlar(m[1]), TEMA_KIMLIKLERI), `site.js temaAdi: ${anahtarlar(m[1]).join(', ')}`));
});

denetim('temalar-regex', () => {
  for (const [ad, html] of [['index.html', sayfalar.en], ['tr/index.html', sayfalar.tr], ['404.html', bulunamadi]]) {
    const m = /if\((\/[^/]+\/)\.test\(t\)\)document\.documentElement\.dataset\.tema=t/.exec(html);
    bekle(m, `${ad}: satır içi tema betiği bulunamadı`);
    const re = new RegExp(m[1].slice(1, -1));
    const kabulEtmeyen = TEMA_KIMLIKLERI.filter((id) => !re.test(id));
    bekle(!kabulEtmeyen.length, `${ad}: kabul edilmeyen: ${kabulEtmeyen.join(', ')}`);
    for (const yanlis of ['pembe', '', 'klasik2', 'xklasik']) bekle(!re.test(yanlis), `${ad}: "${yanlis}" kabul ediliyor`);
  }
});

denetim('temalar-dugme', () => {
  for (const [dil, html] of Object.entries(sayfalar)) {
    const eksik = TEMA_KIMLIKLERI.filter((id) => !html.includes(`data-tema-sec="${id}"`));
    bekle(!eksik.length, `${dil}: tema düğmesi yok: ${eksik.join(', ')}`);
  }
});

// WCAG 2 bağıl parlaklık ve kontrast oranı.
function parlaklik(hex) {
  const k = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2];
}
function kontrast(a, b) {
  const x = parlaklik(a);
  const y = parlaklik(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function temaDegiskenleri(id) {
  const blok = (bas) => {
    const i = css.indexOf(bas);
    return i < 0 ? '' : css.slice(i, css.indexOf('}', i));
  };
  const deg = {};
  for (const govde of [blok(':root {'), id === 'klasik' ? '' : blok(`:root[data-tema="${id}"] {`)]) {
    for (const m of govde.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)) deg[m[1]] = m[2].toLowerCase();
  }
  return deg;
}

denetim('temalar-kontrast', () => {
  const sinirlar = [['text', 15], ['soft', 7.5], ['accent-ink', 7], ['muted', 4.5]];
  const sorunlar = [];
  for (const id of TEMA_KIMLIKLERI) {
    const d = temaDegiskenleri(id);
    for (const [ad, en] of sinirlar) {
      bekle(d[ad] && d.ink, `${id}: --${ad} ya da --ink yok`);
      const oran = kontrast(d[ad], d.ink);
      if (oran < en) sorunlar.push(`${id} --${ad}/--ink ${oran.toFixed(2)} < ${en}`);
    }
  }
  bekle(!sorunlar.length, sorunlar.join('; '));
});

// ─── Ana ekran kopyası: AND'ın masaüstü penceresi ───────────────────────────

const EKRANLAR = ['forum', 'ozel_chat', 'site', 'deltax', 'ayarlar', 'hakkinda'];
const SEKMELER = ['profil', 'gorunum', 'dil', 'eklentiler', 'ag'];

// etiketler, sınıf listesinde `sinif` olan açılış etiketlerinin özniteliklerini
// belgedeki sırayla döndürür.
function etiketler(html, sinif) {
  const out = [];
  for (const m of html.matchAll(/<([a-z]+)\s([^>]*)>/g)) {
    const oz = { etiket: m[1] };
    for (const a of m[2].matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:="([^"]*)")?/g)) oz[a[1]] = a[2] === undefined ? '' : a[2];
    if ((oz.class || '').split(/\s+/).includes(sinif)) out.push(oz);
  }
  return out;
}

denetim('kopya-eski-yok', () => {
  for (const [dil, html] of Object.entries(sayfalar)) {
    for (const eski of ['class="terminal"', 't-agac', 'data-panel-icerik', 'data-ipucu-normal']) bekle(!html.includes(eski), `${dil}: eski kopyadan "${eski}" kaldı`);
    bekle(html.includes('data-pencere'), `${dil}: data-pencere yok`);
  }
});

denetim('kopya-ekranlar', () => {
  for (const [dil, html] of Object.entries(sayfalar)) {
    const nav = etiketler(html, 'p-nav');
    bekle(ayni(nav.map((n) => n['data-ekran']), EKRANLAR), `${dil}: kenar çubuğu ekranları: ${nav.map((n) => n['data-ekran']).join(', ')}`);
    bekle(nav.every((n) => n.etiket === 'button'), `${dil}: p-nav düğme değil`);
    const secili = nav.filter((n) => n['aria-current'] === 'page').map((n) => n['data-ekran']);
    bekle(ayni(secili, ['ayarlar']), `${dil}: başlangıçta seçili: ${secili.join(', ')}`);
    const ekran = etiketler(html, 'p-ekran');
    bekle(ayni(ekran.map((e) => e['data-ekran-icerik']), EKRANLAR), `${dil}: ekranlar: ${ekran.map((e) => e['data-ekran-icerik']).join(', ')}`);
    const gorunen = ekran.filter((e) => !('hidden' in e)).map((e) => e['data-ekran-icerik']);
    bekle(ayni(gorunen, ['ayarlar']), `${dil}: JS olmadan görünen ekranlar: ${gorunen.join(', ')}`);
  }
});

denetim('kopya-konular', () => {
  for (const [dil, html] of Object.entries(sayfalar)) {
    const konular = etiketler(html, 'p-konu');
    bekle(konular.length >= 4, `${dil}: ${konular.length} konu (en az 4)`);
    const okumalar = etiketler(html, 'p-okuma');
    bekle(ayni(konular.map((k) => k['data-konu']), okumalar.map((o) => o['data-konu-icerik'])), `${dil}: konu listesi ile okuma alanları eşleşmiyor`);
    bekle(ayni(okumalar.map((o) => 'hidden' in o), okumalar.map((_, i) => i > 0)), `${dil}: yalnızca ilk konu açık olmalı`);
    bekle(konular[0]['aria-current'] === 'true' && konular.slice(1).every((k) => !('aria-current' in k)), `${dil}: ilk konu seçili olmalı`);
    const kategoriler = new Set(etiketler(html, 'p-kat').map((k) => k['data-kategori']));
    bekle(kategoriler.size >= 3, `${dil}: ${kategoriler.size} kategori düğmesi`);
    const yetim = konular.filter((k) => !kategoriler.has(k['data-kategori'])).map((k) => k['data-kategori']);
    bekle(!yetim.length, `${dil}: kenar çubuğunda olmayan kategoriler: ${yetim.join(', ')}`);
  }
});

denetim('kopya-sekmeler', () => {
  for (const [dil, html] of Object.entries(sayfalar)) {
    const sekme = etiketler(html, 'p-sekme');
    bekle(ayni(sekme.map((s) => s['data-sekme']), SEKMELER), `${dil}: sekmeler: ${sekme.map((s) => s['data-sekme']).join(', ')}`);
    const icerik = [...html.matchAll(/data-sekme-icerik="([^"]+)"/g)].map((m) => m[1]);
    bekle(ayni(icerik, SEKMELER), `${dil}: sekme içerikleri: ${icerik.join(', ')}`);
    const kartlar = etiketler(html, 'p-tema-karti');
    bekle(ayni(kartlar.map((k) => k['data-tema-sec']), TEMA_KIMLIKLERI), `${dil}: tema kartları: ${kartlar.map((k) => k['data-tema-sec']).join(', ')}`);
  }
});

denetim('kopya-esitlik', () => {
  for (const oz of ['data-ekran', 'data-ekran-icerik', 'data-konu', 'data-konu-icerik', 'data-kategori', 'data-sekme', 'data-sekme-icerik', 'data-tema-sec']) {
    const dizi = (html) => [...html.matchAll(new RegExp(`\\s${oz}="([^"]*)"`, 'g'))].map((m) => m[1]);
    bekle(ayni(dizi(sayfalar.en), dizi(sayfalar.tr)), `${oz}: EN ve TR farklı`);
  }
});

denetim('id-tekil', () => {
  for (const [dil, html] of Object.entries(sayfalar)) {
    const sayac = {};
    for (const m of html.matchAll(/\sid="([^"]+)"/g)) sayac[m[1]] = (sayac[m[1]] || 0) + 1;
    const tekrar = Object.keys(sayac).filter((k) => sayac[k] > 1);
    bekle(!tekrar.length, `${dil}: birden fazla kez: ${tekrar.join(', ')}`);
  }
});

// ─── Sayfa metinleri ────────────────────────────────────────────────────────

const og = oku('tools/og.html');

denetim('metin-terminal', () => {
  // AND artık varsayılan olarak kendi penceresinde açılır; "terminalde çalışır"
  // demek yanlış olur (terminal arayüzü ancak seçenek olarak anılır).
  const yasak = [/runs in (a|your) terminal/i, /(?<!desktop or )in your terminal\./i, /terminalinde çalışır/i, /bir terminalde çalışır/i, /Terminalde eşten eşe/];
  for (const [ad, metin] of [['en', sayfalar.en], ['tr', sayfalar.tr], ['og.html', og]]) {
    const bulunan = yasak.filter((re) => re.test(metin)).map(String);
    bekle(!bulunan.length, `${ad}: ${bulunan.join(', ')}`);
  }
});

denetim('metin-forum-gomulu', () => {
  for (const [dil, html] of Object.entries(sayfalar)) {
    const kod = /<code id="derleme-komutlari">([\s\S]*?)<\/code>/.exec(html);
    bekle(kod, `${dil}: derleme komutları yok`);
    bekle(!kod[1].includes('konu_ac'), `${dil}: derleme komutlarında konu_ac var`);
    bekle(!kod[1].includes('and-plugin-forum'), `${dil}: forum artık gömülü, ayrı derlenmemeli`);
    bekle(!html.includes('konu_ac'), `${dil}: sayfada konu_ac geçiyor`);
    bekle(!html.includes('data-ekran="sohbet"'), `${dil}: genel sohbet kaldırıldı`);
  }
});

denetim('metin-surumler', () => {
  // Eski eklenti sürümleri (2026-11-01'deki kopya) kalmamalı. AND'ın kendi
  // sürümü (olustur.js'deki SURUM, ör. v1.3.1) bu numaralardan biriyle
  // çakışabilir; o, taramadan önce çıkarılır.
  const surum = (fs.readFileSync(path.join(KOK, 'tools/olustur.js'), 'utf8').match(/const SURUM = '([^']+)'/) || [])[1];
  bekle(surum, 'olustur.js içinde SURUM bulunamadı');
  for (const [dil, ham] of Object.entries(sayfalar)) {
    const html = surum ? ham.split(surum).join('') : ham;
    const eski = ['1.7.1', '2.1.1', '1.3.1'].filter((s) => html.includes(s));
    bekle(!eski.length, `${dil}: eski sürüm numaraları: ${eski.join(', ')}`);
  }
});

denetim('metin-esitlik', () => {
  const say = (html, re) => (html.match(re) || []).length;
  for (const [ad, re] of [['.kv dt', /<dl class="kv">[\s\S]*?<\/dl>/g], ['dt', /<dt>/g], ['details', /<details>/g], ['.agac li', /<li><span class="dal"/g]]) {
    bekle(say(sayfalar.en, re) === say(sayfalar.tr, re), `${ad}: EN ${say(sayfalar.en, re)}, TR ${say(sayfalar.tr, re)}`);
  }
  // Bölüm kimlikleri dile göredir (features / neler-var); sayıları aynı olmalı.
  const bolumler = (html) => [...html.matchAll(/<section class="bolum" id="([^"]+)"/g)].map((m) => m[1]);
  bekle(bolumler(sayfalar.en).length === bolumler(sayfalar.tr).length, `bölüm sayısı: EN ${bolumler(sayfalar.en).length}, TR ${bolumler(sayfalar.tr).length}`);
});

denetim('metin-komut', () => {
  // Komutlar düz yazının içinde cümle gibi okunmasın: hep <code> içinde.
  const komutlar = ['and plugin new', 'and plugin install', 'and eklenti yeni', 'and eklenti kur', 'and --terminal'];
  for (const [dil, html] of Object.entries(sayfalar)) {
    const kodsuz = html.replace(/<code[^>]*>[\s\S]*?<\/code>/g, '');
    const dista = komutlar.filter((k) => kodsuz.includes(k));
    bekle(!dista.length, `${dil}: <code> dışında: ${dista.join(', ')}`);
  }
});

denetim('metin-eklenti-pencere', () => {
  // Pencerenin içinde her sistemde çalışanlar AND'la gelen (arayüzlü)
  // eklentilerdir; terminal eklentileri Linux'ta ayrı pencerede, macOS'ta
  // yalnızca terminal arayüzünde açılır.
  bekle(!sayfalar.en.includes('In the desktop app they run inside AND’s window'), 'en: eklentilerin hepsi pencerede çalışıyor deniyor');
  bekle(!sayfalar.tr.includes('Masaüstü uygulamasında AND’ın penceresinin içinde çalışırlar'), 'tr: eklentilerin hepsi pencerede çalışıyor deniyor');
});

denetim('kopya-isaret-noktasi', () => {
  // Kopya, sayfaya ekran okuyucu için ikinci bir gezinme ya da bölge
  // işaret noktası eklememeli.
  for (const [dil, html] of Object.entries(sayfalar)) {
    bekle(!/<nav class="p-kenar"/.test(html), `${dil}: kenar çubuğu <nav>`);
    bekle(!/<section class="p-ekran/.test(html), `${dil}: ekranlar <section>`);
  }
});

denetim('metin-guncelleme', () => {
  const tarih = [...oku('sitemap.xml').matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  bekle(tarih.length === 4 && tarih.every((t) => t >= '2026-11-25'), `sitemap lastmod: ${tarih.join(', ')}`);
});

// ─── Vercel ve adresler ─────────────────────────────────────────────────────

denetim('vercel-csp', () => {
  // vercel.json'daki CSP, sayfalardaki her satır içi betiğin özetini taşımalı;
  // yoksa tarayıcı betiği engeller (tema seçimi bozulur).
  const csp = vercelCsp('/')[0] || '';
  const betikSrc = (csp.match(/script-src ([^;]+)/) || [])[1] || '';
  for (const [ad, html] of Object.entries({ ...sayfalar, '404': bulunamadi })) {
    const betikler = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    for (const b of betikler) {
      const o = `'sha256-${require('crypto').createHash('sha256').update(b, 'utf8').digest('base64')}'`;
      bekle(betikSrc.includes(o), `${ad}: satır içi betiğin özeti CSP'de yok (node tools/olustur.js)`);
    }
    for (const m of html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)) bekle(m[1].startsWith('/'), `${ad}: dış betik ${m[1]}`);
  }
  bekle(/connect-src[^;]*https:\/\/api\.github\.com/.test(csp), 'CSP GitHub API isteğine izin vermiyor');
  bekle(betik.includes('https://api.github.com/'), 'site.js GitHub API adresi değişmiş; CSP connect-src de güncellenmeli');
});

denetim('adres-tutarliligi', () => {
  // Kanonik adres, sitemap.xml ve robots.txt aynı kök adresi kullanmalı.
  const kok = (sayfalar.en.match(/<link rel="canonical" href="([^"]+)\/">/) || [])[1];
  bekle(kok, 'kanonik bağlantı yok');
  bekle(sayfalar.tr.includes(`<link rel="canonical" href="${kok}/tr/">`), 'tr kanonik adresi farklı kökte');
  bekle(oku('sitemap.xml').includes(`<loc>${kok}/</loc>`), 'sitemap.xml farklı kökte');
  bekle(oku('robots.txt').includes(`Sitemap: ${kok}/sitemap.xml`), 'robots.txt farklı kökte');
});

// ─── Geliştiriciler: AND ile giriş ──────────────────────────────────────────

const GELISTIRICI = { en: 'gelistiriciler/and-ile-giris/index.html', tr: 'tr/gelistiriciler/and-ile-giris/index.html' };
const GELISTIRICI_YOL = { en: '/gelistiriciler/and-ile-giris/', tr: '/tr/gelistiriciler/and-ile-giris/' };
const PLATFORMLAR = ['wordpress', 'php', 'node', 'python', 'go'];
const varMi = (yol) => fs.existsSync(path.join(KOK, yol));
const gelistirici = Object.fromEntries(Object.entries(GELISTIRICI).map(([d, y]) => [d, varMi(y) ? oku(y) : '']));
let sihirbaz = null;
try {
  sihirbaz = require(path.join(KOK, 'assets/js/giris-sihirbaz.js'));
} catch (h) {
  sihirbaz = null;
}
const SITE_KOK = (sayfalar.en.match(/<link rel="canonical" href="([^"]+)\/">/) || [])[1];
const oznitelikler = (html, oz) => [...html.matchAll(new RegExp(`\\s${oz}="([^"]*)"`, 'g'))].map((m) => m[1]);

denetim('gelistirici-sayfalar', () => {
  for (const [dil, html] of Object.entries(gelistirici)) {
    bekle(html, `${GELISTIRICI[dil]} yok (node tools/olustur.js)`);
    bekle(html.includes(`<html lang="${dil}"`), `${dil}: lang`);
    bekle(html.includes(`<link rel="canonical" href="${SITE_KOK}${GELISTIRICI_YOL[dil]}">`), `${dil}: kanonik adres`);
    for (const d of ['en', 'tr']) bekle(html.includes(`<link rel="alternate" hreflang="${d}" href="${SITE_KOK}${GELISTIRICI_YOL[d]}">`), `${dil}: hreflang ${d}`);
    const diger = dil === 'en' ? 'tr' : 'en';
    bekle(html.includes(`href="${GELISTIRICI_YOL[diger]}" hreflang="${diger}"`), `${dil}: öteki dildeki sayfaya bağlantı yok`);
    bekle(html.includes('<script src="/assets/js/giris-sihirbaz.js" defer></script>'), `${dil}: sihirbaz betiği yok`);
    bekle(html.includes('data-sihirbaz') && html.includes('data-denetleyici'), `${dil}: sihirbaz ya da denetleyici yok`);
    const secenek = [...html.matchAll(/<input type="radio" name="platform" value="([a-z]+)"( checked)?/g)];
    bekle(ayni(secenek.map((m) => m[1]), PLATFORMLAR), `${dil}: platformlar: ${secenek.map((m) => m[1]).join(', ')}`);
    bekle(ayni(secenek.filter((m) => m[2]).map((m) => m[1]), ['wordpress']), `${dil}: başta seçili platform WordPress olmalı`);
    bekle(ayni(oznitelikler(html, 'data-platform-cikti'), PLATFORMLAR), `${dil}: hazır çıktılar: ${oznitelikler(html, 'data-platform-cikti').join(', ')}`);
    bekle(/<noscript>[\s\S]*?<\/noscript>/.test(html), `${dil}: JavaScript'siz denetleyici notu yok`);
    // "Kendi hesaplarım var" başta seçili değil: varsayılan kurulum hazır oturumdur.
    bekle(/<p class="sh-kutu sh-hesaplar"><input id="sh-hesaplar" name="hesaplar" type="checkbox">/.test(html), `${dil}: "kendi hesaplar" kutusu yok ya da seçili`);
  }
});

denetim('gelistirici-esitlik', () => {
  // Bölüm kimlikleri dile göre değişir (#how-it-works / #nasil-calisir);
  // sihirbaz ve denetleyici öğelerininkiler (sh-, dn-) iki dilde aynıdır.
  const ortakId = (html) => oznitelikler(html, 'id').filter((id) => /^(sh|dn)-/.test(id));
  bekle(ayni(ortakId(gelistirici.en), ortakId(gelistirici.tr)), 'id: EN ve TR farklı');
  for (const oz of ['name', 'value', 'data-platform-cikti', 'data-kopyala', 'for']) {
    bekle(ayni(oznitelikler(gelistirici.en, oz), oznitelikler(gelistirici.tr, oz)), `${oz}: EN ve TR farklı`);
  }
  const say = (html, re) => (html.match(re) || []).length;
  for (const [ad, re] of [['section', /<section /g], ['dt', /<dt>/g], ['li', /<li[ >]/g], ['code', /<code/g]]) {
    bekle(say(gelistirici.en, re) === say(gelistirici.tr, re), `${ad}: EN ${say(gelistirici.en, re)}, TR ${say(gelistirici.tr, re)}`);
  }
});

denetim('gelistirici-id', () => {
  for (const [dil, html] of Object.entries(gelistirici)) {
    const idler = oznitelikler(html, 'id');
    const tekrar = idler.filter((id, i) => idler.indexOf(id) !== i);
    bekle(!tekrar.length, `${dil}: birden fazla kez: ${tekrar.join(', ')}`);
    const eksik = oznitelikler(html, 'data-kopyala').filter((id) => !idler.includes(id));
    bekle(!eksik.length, `${dil}: kopyalama hedefi yok: ${eksik.join(', ')}`);
    const etiketsiz = oznitelikler(html, 'for').filter((id) => !idler.includes(id));
    bekle(!etiketsiz.length, `${dil}: label for hedefi yok: ${etiketsiz.join(', ')}`);
  }
});

denetim('gelistirici-baglantilar', () => {
  for (const [dil, html] of Object.entries(sayfalar)) bekle(html.includes(`href="${GELISTIRICI_YOL[dil]}"`), `${dil}: ana sayfadan geliştirici sayfasına bağlantı yok`);
  const harita = oku('sitemap.xml');
  for (const yol of Object.values(GELISTIRICI_YOL)) bekle(harita.includes(`<loc>${SITE_KOK}${yol}</loc>`), `sitemap.xml: ${yol} yok`);
});

// vercelCsp, verilen yola uygulanan CSP'lerdir (kaynağı yolla eşleşen kurallar).
function vercelCsp(yol) {
  const ayar = JSON.parse(oku('vercel.json'));
  return ayar.headers
    .filter((h) => new RegExp(`^${h.source}$`).test(yol))
    .flatMap((h) => h.headers.filter((b) => b.key === 'Content-Security-Policy').map((b) => b.value));
}

denetim('gelistirici-csp', () => {
  for (const [dil, html] of Object.entries(gelistirici)) {
    const csp = vercelCsp(GELISTIRICI_YOL[dil]);
    bekle(csp.length === 1, `${dil}: ${csp.length} CSP uygulanıyor (1 bekleniyor)`);
    const baglan = (csp[0].match(/connect-src ([^;]+)/) || [])[1] || '';
    for (const k of ['https:', 'http://localhost:*', 'http://127.0.0.1:*']) bekle(baglan.split(' ').includes(k), `${dil}: connect-src'de ${k} yok`);
    bekle(!/upgrade-insecure-requests/.test(csp[0]), `${dil}: upgrade-insecure-requests http://localhost denetimini bozar`);
    const betikSrc = (csp[0].match(/script-src ([^;]+)/) || [])[1] || '';
    for (const m of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)) {
      const o = `'sha256-${require('crypto').createHash('sha256').update(m[1], 'utf8').digest('base64')}'`;
      bekle(betikSrc.includes(o), `${dil}: satır içi betiğin özeti CSP'de yok`);
    }
    for (const m of html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)) bekle(m[1].startsWith('/'), `${dil}: dış betik ${m[1]}`);
  }
  for (const yol of ['/', '/tr/', '/404.html']) {
    const csp = vercelCsp(yol);
    bekle(csp.length === 1, `${yol}: ${csp.length} CSP uygulanıyor (1 bekleniyor)`);
    bekle(!/connect-src[^;]*https:(?!\/\/)/.test(csp[0]), `${yol}: connect-src bütün https adreslerine açık`);
  }
});

// Sihirbaz çıktıları CSS'le gizlenir; seçili platformunkini site.css gösterir
// (:has() ile ve onu bilmeyen tarayıcılar için data-secili ile). Kuralı eksik bir
// platformun adımları hiç görünmezdi.
denetim('gelistirici-css', () => {
  const css = oku('assets/css/site.css');
  for (const p of PLATFORMLAR) {
    bekle(css.includes(`.sihirbaz:has(input[value="${p}"]:checked) [data-platform-cikti="${p}"]`), `site.css: ${p} seçilince çıktısı görünmüyor (:has)`);
    bekle(css.includes(`.sihirbaz[data-secili="${p}"] [data-platform-cikti="${p}"]`), `site.css: ${p} seçilince çıktısı görünmüyor (data-secili)`);
  }
  // WordPress kendi hesaplarını kullanır: "kendi hesaplar" kutusu orada gizlenir.
  bekle(css.includes('.sihirbaz:has(input[value="wordpress"]:checked) .sh-hesaplar') && css.includes('.sihirbaz[data-secili="wordpress"] .sh-hesaplar'), 'site.css: WordPress\'te "kendi hesaplar" kutusu gizlenmiyor');
});

denetim('giris-zip', () => {
  bekle(sihirbaz, 'assets/js/giris-sihirbaz.js yüklenemedi');
  const { ZIP } = sihirbaz;
  const yol = ZIP.yol.replace(/^\//, '');
  bekle(varMi(yol), `${yol} yok`);
  const veri = fs.readFileSync(path.join(KOK, yol));
  bekle(veri.subarray(0, 4).toString('latin1') === 'PK\x03\x04', `${yol}: zip değil`);
  const ozet = require('crypto').createHash('sha256').update(veri).digest('hex');
  bekle(ozet === ZIP.sha256, `${yol}: SHA-256 ${ozet}, sihirbazda ${ZIP.sha256}`);
  for (const [dil, html] of Object.entries(gelistirici)) bekle(html.includes(ZIP.sha256) && html.includes(`href="${ZIP.yol}"`), `${dil}: zip bağlantısı ya da özeti yok`);
});

// PHP için hazır zip: and-giris.php ile and-giris.js'in sürüme sabit kopyaları
// bu sitededir; sihirbaz onları özetleriyle doğrulayıp ayar dosyası ve örnek
// sayfayla birlikte tarayıcıda zip'ler. AND deposu yanındaysa (ya da AND_DEPO
// verildiyse) kopyalar oradakilerle bayt bayt aynı olmalı.
const AND_DEPO = process.env.AND_DEPO ? path.resolve(process.env.AND_DEPO) : path.join(KOK, '..', 'AND');
denetim('php-zip', () => {
  bekle(sihirbaz, 'assets/js/giris-sihirbaz.js yüklenemedi');
  const { PHP_DOSYALAR, zipYap, crc32 } = sihirbaz;
  const kaynak = { 'and-giris.php': 'giris/php/and-giris.php', 'and-giris.js': 'giris/js/and-giris.js' };
  bekle(Array.isArray(PHP_DOSYALAR) && ayni(PHP_DOSYALAR.map((d) => d.ad), Object.keys(kaynak)), 'PHP_DOSYALAR');
  for (const d of PHP_DOSYALAR) {
    const yol = d.yol.replace(/^\//, '');
    bekle(d.yol.startsWith('/assets/indir/') && varMi(yol), `${yol} yok`);
    const veri = fs.readFileSync(path.join(KOK, yol));
    const ozet = require('crypto').createHash('sha256').update(veri).digest('hex');
    bekle(ozet === d.sha256, `${yol}: SHA-256 ${ozet}, sihirbazda ${d.sha256}`);
    const k = path.join(AND_DEPO, kaynak[d.ad]);
    // Windows'ta core.autocrlf CRLF ile çekebilir; depodaki bayt LF'dir.
    if (fs.existsSync(k)) bekle(fs.readFileSync(k, 'utf8').replace(/\r\n/g, '\n') === veri.toString('utf8'), `${yol}: ${k} ile aynı değil`);
  }
  bekle(crc32(Buffer.from('123456789')) === 0xcbf43926, 'crc32');
  // Üretilen zip'i baştan okur: son kayıt → merkez dizin → yerel başlıklar → veri.
  const dosyalar = [{ ad: 'a.txt', veri: Buffer.from('merhaba\n') }, { ad: 'hesabım.php', veri: Buffer.from('<?php echo 1;\n') }];
  const z = Buffer.from(zipYap(dosyalar, new Date(2026, 11, 6, 12, 30, 10)));
  const son = z.length - 22;
  bekle(z.readUInt32LE(son) === 0x06054b50, 'zip: son kayıt yok');
  bekle(z.readUInt16LE(son + 10) === dosyalar.length, 'zip: kayıt sayısı');
  let m = z.readUInt32LE(son + 16);
  bekle(m + z.readUInt32LE(son + 12) === son, 'zip: merkez dizinin yeri ya da boyu');
  for (const d of dosyalar) {
    bekle(z.readUInt32LE(m) === 0x02014b50, `zip: ${d.ad}: merkez kaydı yok`);
    const adBoy = z.readUInt16LE(m + 28);
    const boy = z.readUInt32LE(m + 24);
    const yerel = z.readUInt32LE(m + 42);
    bekle(z.subarray(m + 46, m + 46 + adBoy).toString('utf8') === d.ad && (z.readUInt16LE(m + 8) & 0x800), `zip: ${d.ad}: ad (UTF-8)`);
    bekle(z.readUInt16LE(m + 10) === 0 && z.readUInt32LE(m + 16) === crc32(d.veri) && boy === d.veri.length && z.readUInt32LE(m + 20) === boy, `zip: ${d.ad}: yöntem, CRC ya da boy`);
    bekle(z.readUInt16LE(m + 12) === ((12 << 11) | (30 << 5) | 5) && z.readUInt16LE(m + 14) === ((46 << 9) | (12 << 5) | 6), `zip: ${d.ad}: tarih`);
    bekle(z.readUInt32LE(yerel) === 0x04034b50 && z.readUInt32LE(yerel + 14) === crc32(d.veri), `zip: ${d.ad}: yerel başlık`);
    const bas = yerel + 30 + z.readUInt16LE(yerel + 26) + z.readUInt16LE(yerel + 28);
    bekle(z.subarray(bas, bas + boy).equals(d.veri), `zip: ${d.ad}: veri`);
    m += 46 + adBoy + z.readUInt16LE(m + 30) + z.readUInt16LE(m + 32);
  }
});

denetim('giris-betik-sri', () => {
  // AND deposu bu deponun yanındaysa düğme betiğinin özeti oradaki dosyayla
  // karşılaştırılır (giris/js/test.js aynısını AND'ın README'si için yapar).
  bekle(sihirbaz, 'assets/js/giris-sihirbaz.js yüklenemedi');
  const { BETIK } = sihirbaz;
  bekle(/^https:\/\/cdn\.jsdelivr\.net\/gh\/AND-community\/AND@giris-v[0-9.]+\/giris\/js\/and-giris\.js$/.test(BETIK.adres), `adres: ${BETIK.adres}`);
  const kaynak = path.join(AND_DEPO, 'giris', 'js', 'and-giris.js');
  if (!fs.existsSync(kaynak)) return;
  const metin = fs.readFileSync(kaynak, 'utf8').replace(/\r\n/g, '\n');
  const sri = 'sha384-' + require('crypto').createHash('sha384').update(metin).digest('base64');
  bekle(sri === BETIK.sri, `AND/giris/js/and-giris.js: ${sri}, sihirbazda ${BETIK.sri}`);
  const surum = (/var SURUM = '([^']+)'/.exec(metin) || [])[1];
  bekle(BETIK.adres.includes(`@giris-v${surum}/`), `sürüm: dosyada ${surum}`);
});

denetim('sihirbaz-kod', () => {
  bekle(sihirbaz, 'assets/js/giris-sihirbaz.js yüklenemedi');
  const { kodlar, adimlarHtml } = sihirbaz;
  const metni = (p, a, dil) => kodlar(p, a, dil).map((x) => `${x.metin}\n${x.kod || ''}`).join('\n');
  // Kendi hesapları olan site: giriş işlevi yazılır, hazır oturum yok.
  const ayar = { koken: 'https://ornek.com', ad: "Ali'nin \\ Dükkanı", andKimligi: true, yalnizYerel: true, hesaplar: true };
  const beklenen = {
    wordpress: ['/assets/indir/and-giris-1.0.0.zip', '[and_giris'],
    php: ["AndGiris::ayarla([", "'koken' => 'https://ornek.com'", "'ad' => 'Ali\\'nin \\\\ Dükkanı'", "'istenenler' => ['ad', 'and_kimligi']", "'yalniz_yerel' => true", "'giris_yapildi' => function (array $kullanici) {", "AndGiris::dugme(["],
    node: ["require('./and-giris')", 'app.use(andGiris({', "koken: 'https://ornek.com'", "ad: 'Ali\\'nin \\\\ Dükkanı'", "istenenler: ['ad', 'and_kimligi']", 'yalnizYerel: true', 'girisYapildi: async (kullanici, req, res) =>', 'express-session', 'integrity="sha384-'],
    python: ['from and_giris import AndGiris', "koken='https://ornek.com'", "ad='Ali\\'nin \\\\ Dükkanı'", "istenenler=['ad', 'and_kimligi']", 'yalniz_yerel=True', 'giris_yapildi=giris_yapildi', 'flask_blueprint()', 'django_urlpatterns()', 'wsgi_sarmala('],
    go: ['go get github.com/AND-community/AND/giris', 'Go 1.25+', 'site, err := giris.Isleyici(giris.Ayar{', 'Koken:       "https://ornek.com"', 'Ad:          "Ali\'nin \\\\ Dükkanı"', 'Istenenler:  []string{giris.IstenenAd, giris.IstenenAndKimligi}', 'YalnizYerel: true', 'GirisYapildi: func(w http.ResponseWriter, r *http.Request, k giris.Kullanici) error {', 'mux.Handle("/and-giris/", site)'],
  };
  const hesapsiz = ['kullanici(', 'Kullanicisi(', '/and-giris/cikis', 'cikisAdresi', 'AND_GIRIS_ANAHTAR'];
  // Hazır oturum (varsayılan): giriş işlevi yok; sayfalar kullanıcıyı kütüphaneden
  // okur, çıkış formu kütüphanenin ucuna gider, anahtar ortamdan gelir.
  const ANAHTAR = 'Q'.repeat(43);
  const oturum = { koken: 'https://ornek.com', ad: 'Örnek', andKimligi: false, yalnizYerel: false, hesaplar: false, anahtar: ANAHTAR, zip: true };
  const oturumBeklenen = {
    php: ["'koken' => 'https://ornek.com'", 'AndGiris::kullanici()', 'AndGiris::cikisAdresi(', 'AndGiris::dugme(['],
    node: ['const giris = andGiris({', 'app.use(giris);', 'giris.kullanici(req)', '<form method="post" action="/and-giris/cikis">', `AND_GIRIS_ANAHTAR=${ANAHTAR}`, 'integrity="sha384-'],
    python: ['giris = AndGiris(', "koken='https://ornek.com'", 'giris.kullanici(request)', 'flask_blueprint()', '<form method="post" action="/and-giris/cikis">', `AND_GIRIS_ANAHTAR=${ANAHTAR}`],
    go: ['site, err := giris.Isleyici(giris.Ayar{', 'mux.Handle("/and-giris/", site)', 'site.Kullanicisi(r)', '<form method="post" action="/and-giris/cikis">', `AND_GIRIS_ANAHTAR=${ANAHTAR}`],
  };
  const oturumdaYok = ['giris_yapildi', 'girisYapildi', 'GirisYapildi', 'oturum_anahtari'];
  for (const dil of ['en', 'tr']) {
    for (const p of PLATFORMLAR) {
      const metin = metni(p, ayar, dil);
      const eksik = beklenen[p].filter((s) => !metin.includes(s));
      bekle(!eksik.length, `${dil} ${p}: eksik: ${eksik.join(' | ')}`);
      if (p === 'wordpress') continue;
      const fazla = hesapsiz.filter((s) => metin.includes(s));
      bekle(!fazla.length, `${dil} ${p} (kendi hesaplar): hazır oturum kodu: ${fazla.join(' | ')}`);
      const o = metni(p, oturum, dil);
      const oEksik = oturumBeklenen[p].filter((s) => !o.includes(s));
      bekle(!oEksik.length, `${dil} ${p} (hazır oturum): eksik: ${oEksik.join(' | ')}`);
      const oFazla = oturumdaYok.filter((s) => o.includes(s));
      bekle(!oFazla.length, `${dil} ${p} (hazır oturum): fazla: ${oFazla.join(' | ')}`);
      bekle(!/Go 1\.2[^5]/.test(o + metin), `${dil} ${p}: Go sürümü 1.25+ olmalı`);
    }
    // Anahtarı tarayıcı üretmediyse (JavaScript'siz sayfa) nasıl üretileceği yazılır.
    const anahtarsiz = metni('node', { ...oturum, anahtar: undefined }, dil);
    bekle(anahtarsiz.includes('openssl rand -base64 32') && !anahtarsiz.includes('AND_GIRIS_ANAHTAR='), `${dil} node: anahtarsız kurulum`);
    // PHP'nin anahtarı depo klasöründedir: ortam değişkeni adımı yok.
    bekle(!metni('php', oturum, dil).includes('AND_GIRIS_ANAHTAR'), `${dil} php: anahtar adımı olmamalı`);
    // Zip yalnızca tarayıcıda hazırlanabilir; ziptekiler (dosya) ayar ve örnek sayfadır.
    const zipsiz = kodlar('php', { ...oturum, zip: false }, dil);
    bekle(adimlarHtml('php', oturum, dil).includes('<button type="button" class="sh-zip" data-php-zip>and-giris-php.zip</button>'), `${dil} php: zip düğmesi yok`);
    bekle(!adimlarHtml('php', { ...oturum, zip: false }, dil).includes('data-php-zip') && zipsiz.some((a) => a.metin.includes('and-giris.php')), `${dil} php: zipsiz adımlar`);
    const dosyalar = kodlar('php', oturum, dil).filter((a) => a.dosya).map((a) => a.dosya);
    bekle(ayni(dosyalar, ['and-giris-ayar.php', dil === 'tr' ? 'hesabim.php' : 'account.php']), `${dil} php: zipteki dosyalar: ${dosyalar.join(', ')}`);
    bekle(ayni(kodlar('php', ayar, dil).filter((a) => a.dosya).map((a) => a.dosya), ['and-giris-ayar.php']), `${dil} php (kendi hesaplar): zipte yalnızca ayar`);
    // WordPress kendi hesaplarını kullanır: seçim adımları değiştirmez.
    bekle(metni('wordpress', ayar, dil) === metni('wordpress', { ...ayar, hesaplar: false }, dil), `${dil} wordpress: hesaplar seçimi etkilememeli`);
    // Varsayılanlar yazılmaz; http://localhost geliştirici kipini açar.
    const yalin = kodlar('node', { koken: 'https://ornek.com', ad: '', andKimligi: false, yalnizYerel: false }, dil).map((a) => a.kod || '').join('\n');
    for (const s of ['istenenler', 'yalnizYerel', 'gelistirici', 'ad:']) bekle(!yalin.includes(s), `${dil} node: varsayılan "${s}" yazılmış`);
    const yerel = kodlar('php', { koken: 'http://localhost:8000', ad: '', andKimligi: false, yalnizYerel: false }, dil).map((a) => a.kod || '').join('\n');
    bekle(yerel.includes("'gelistirici' => true"), `${dil} php: localhost'ta gelistirici yok`);
  }
});

denetim('denetleyici-adres', () => {
  bekle(sihirbaz, 'assets/js/giris-sihirbaz.js yüklenemedi');
  const { kesifAdaylari, kokenNormalize } = sihirbaz;
  const a = kesifAdaylari('Ornek.com');
  bekle(a.koken === 'https://ornek.com' && a.adaylar[0] === 'https://ornek.com/.well-known/and-giris.json' && a.adaylar.length > 1, `ornek.com: ${JSON.stringify(a)}`);
  bekle(ayni(kesifAdaylari('https://ornek.com/and-giris.php').adaylar, ['https://ornek.com/and-giris.php?u=kesif']), '.php yolu');
  bekle(ayni(kesifAdaylari('ornek.com/blog/wp-json/and-giris/v1/').adaylar, ['https://ornek.com/blog/wp-json/and-giris/v1/kesif']), 'alt yol');
  bekle(kesifAdaylari('localhost:3000').koken === 'http://localhost:3000', 'localhost http olmalı');
  bekle(kesifAdaylari('http://ornek.com').hata === 'https', 'http://ornek.com reddedilmeli');
  bekle(kesifAdaylari('').hata === 'bos' && kesifAdaylari('ht tp://x y').hata === 'gecersiz', 'boş/geçersiz');
  bekle(kokenNormalize('HTTPS://Ornek.com:443/yol/').koken === 'https://ornek.com', 'kokenNormalize');
  bekle(kokenNormalize('http://127.0.0.1:3000').koken === 'http://127.0.0.1:3000', 'kokenNormalize 127.0.0.1');
  bekle(kokenNormalize('ftp://ornek.com').hata === 'gecersiz', 'kokenNormalize ftp');
});

denetim('denetleyici-sonuc', () => {
  bekle(sihirbaz, 'assets/js/giris-sihirbaz.js yüklenemedi');
  const { degerlendir, sonuclarHtml } = sihirbaz;
  const simdi = 1796500000;
  const kesif = { adres: 'https://ornek.com/.well-known/and-giris.json', ilk: true,
    belge: { surum: 1, ad: 'Ö', istek_adresi: 'https://ornek.com/and-giris/istek', yanit_adresi: 'https://ornek.com/and-giris/yanit' } };
  const saglik = { adres: 'https://ornek.com/and-giris/saglik', belge: { surum: 1, koken: 'https://ornek.com', alan: 'ornek.com', saat: simdi + 3, kesif: true } };
  const temel = { koken: 'https://ornek.com', kesif, saglik, simdi, denenen: [] };
  const kodlarIle = (s, durum) => s.filter((x) => x.durum === durum).map((x) => x.kod).sort();
  const iyi = degerlendir(temel);
  bekle(!kodlarIle(iyi, 'hata').length && !kodlarIle(iyi, 'uyari').length, `iyi: ${JSON.stringify(iyi)}`);
  const durum = (ek) => degerlendir({ ...temel, ...ek });
  bekle(ayni(kodlarIle(durum({ kesif: null, denenen: [{ adres: kesif.adres, hata: 'durum', durum: 404 }] }), 'hata'), ['ulasilamadi']), 'ulaşılamıyor');
  bekle(ayni(kodlarIle(durum({ saglik: { ...saglik, belge: { ...saglik.belge, koken: 'https://www.ornek.com' } } }), 'hata'), ['koken']), 'köken');
  bekle(ayni(kodlarIle(durum({ saglik: { ...saglik, belge: { ...saglik.belge, saat: simdi - 120 } } }), 'hata'), ['saat']), 'saat');
  bekle(ayni(kodlarIle(durum({ saglik: { ...saglik, belge: { ...saglik.belge, sodium: false } } }), 'hata'), ['sodium']), 'sodium');
  bekle(ayni(kodlarIle(durum({ kesif: { ...kesif, ilk: false, adres: 'https://ornek.com/and-giris.php?u=kesif' } }), 'uyari'), ['kesif']), 'keşif yok uyarısı');
  bekle(ayni(kodlarIle(durum({ kesif: { ...kesif, belge: { ...kesif.belge, istek_adresi: 'https://baska.com/istek' } } }), 'hata'), ['kesif-koken']), 'keşif kökeni');
  bekle(ayni(kodlarIle(durum({ saglik: { adres: saglik.adres, hata: 'ag' } }), 'hata'), ['saglik']), 'sağlık ucu');
  bekle(ayni(kodlarIle(degerlendir({ hata: 'https', girdi: 'http://ornek.com' }), 'hata'), ['https']), 'https');
  // Hazır oturum: geçici anahtar uyarılır, kalıcı anahtar onaylanır; kendi
  // hesapları olan sitede (yok) ve eski kütüphanelerde (alan yok) satır yok.
  const oturumla = (o) => durum({ saglik: { ...saglik, belge: { ...saglik.belge, oturum: o } } });
  bekle(ayni(kodlarIle(oturumla('gecici'), 'uyari'), ['oturum']), 'geçici oturum anahtarı uyarısı');
  bekle(kodlarIle(oturumla('kalici'), 'tamam').includes('oturum') && !kodlarIle(oturumla('kalici'), 'uyari').length, 'kalıcı oturum anahtarı');
  bekle(!oturumla('yok').some((x) => x.kod === 'oturum') && !iyi.some((x) => x.kod === 'oturum'), 'oturum yok');
  for (const dil of ['en', 'tr']) {
    bekle(sonuclarHtml(oturumla('gecici'), dil).includes('AND_GIRIS_ANAHTAR'), `${dil}: geçici anahtar uyarısında AND_GIRIS_ANAHTAR yok`);
  }
  // Siteden gelen değerler HTML olarak yorumlanmaz.
  for (const dil of ['en', 'tr']) {
    const html = sonuclarHtml(durum({ saglik: { ...saglik, belge: { ...saglik.belge, koken: '<img src=x onerror=alert(1)>' } } }), dil);
    bekle(!html.includes('<img') && html.includes('&lt;img'), `${dil}: kaçış yok`);
  }
});

if (basarisiz) {
  console.log(`\n${basarisiz} denetim başarısız.`);
  process.exit(1);
}
console.log('\nBütün denetimler geçti.');
