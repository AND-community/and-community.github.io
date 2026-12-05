# and-community.github.io

[English](README.md) · **Türkçe**

[AND](https://github.com/AND-community/AND)'ın web sitesi: <https://and-community.vercel.app/>.
Vercel onu `main` dalından yayımlar; GitHub Pages aynı dosyaları
<https://and-community.github.io/> adresinde de sunar, kanonik bağlantıları Vercel adresini gösterir.

Statik bir sitedir: GitHub hiçbir şey derlemez, sayfalar üçüncü taraflara istek göndermez. Yazı
tipleri bu depodadır, çerez ya da ziyaretçi istatistiği yoktur. Ana sayfadan başka bir sunucuya giden
tek istek, indirme bölümünün son sürümü GitHub'ın API'sine sormasıdır; geliştirici sayfasındaki kurulum
denetleyicisi ise ziyaretçinin yazdığı adresi doğrudan onun tarayıcısından okur.

## Yapı

| Yol | Ne |
|---|---|
| `index.html`, `tr/index.html` | İngilizce ve Türkçe sayfalar (üretilir) |
| `404.html` | GitHub Pages'in bilinmeyen adreslerde gösterdiği sayfa (üretilir) |
| `gelistiriciler/and-ile-giris/`, `tr/gelistiriciler/and-ile-giris/` | Site sahipleri için "AND ile giriş": kurulum sihirbazı ve denetleyici (üretilir) |
| `assets/css/site.css` | Bütün stiller. Renkler AND'ın on temasıdır (AND'da `ui/theme.go`); masaüstü penceresi kopyası `internal/masaustu/web/uygulama.css`'i izler |
| `assets/js/site.js` | Tema seçimi, masaüstü penceresi kopyası (ekranlar, forum, ayarlar, dar ekran), sürüm sorgusu, kopyalama düğmeleri |
| `assets/js/giris-sihirbaz.js` | Geliştirici sayfasının kurulum sihirbazı (WordPress, PHP, Node.js, Python, Go için kod) ve denetleyicisi; `tools/` kodu önceden üretmek için aynı dosyayı kullanır |
| `assets/indir/` | WordPress eklentisinin zip'i (AND'da `node giris/wordpress/paketle.js` üretir) |
| `assets/fonts/` | AND Site Mono, AND Site Slab ve AND Site Sans, lisanslarıyla (`OFL.txt`, `OFL-sans.txt`) |
| `assets/img/`, `favicon.ico` | Simgeler ve paylaşım görselleri |
| `tools/olustur.js` | Sayfaları, `sitemap.xml`'i, `robots.txt`'yi, `vercel.json`'u ve görsel şablonlarını tek şablondan üretir |
| `vercel.json` | Vercel ayarları: güvenlik başlıkları (satır içi betiklerin özetleriyle CSP), önbellek, yönlendirmeler (üretilir) |
| `.vercelignore` | Vercel'in yayımlamadığı dosyalar (`tools/`, README'ler) |
| `tools/pencere.js` | Masaüstü penceresi kopyası: metinleri (`R` tablosu, iki dil) ve HTML'i |
| `tools/gelistirici.js` | Geliştirici sayfası: metinleri (`G` tablosu, iki dil) ve HTML'i |
| `tools/denetle.js` | Üretilen sayfaları denetler: temalar, kopyanın yapısı, metinler, İngilizce/Türkçe eşitliği |
| `tools/tema-tonlari.js` | Bir temanın koyu ve açık tonlarını mevcut temalar nasıl yapıldıysa öyle türetir |
| `tools/og.html` | Paylaşım görsellerinin şablonu (üretilir) |
| `tools/logo.png` | AND'ın logosu (500×500); simgeler ondan üretilir |
| `tools/simge-uret.js` | Simgeleri logodan üretir |
| `tools/sunucu.js` | Önizleme için küçük bir yerel sunucu |
| `tools/yazitipi-hazirla.js` | Yazı tiplerini Monaspace'ten üretir |

## Düzenleme

Sayfanın metinleri `tools/olustur.js`'teki `M` tablosunda, kopyanınkiler `tools/pencere.js`'teki
`R` tablosundadır. İki dil tek şablondan çıkar, hep aynı yapıyı paylaşır. Bir değişiklikten sonra:

```bash
node tools/olustur.js
node tools/denetle.js          # bütün denetimler geçmeli
node tools/sunucu.js .        # sonra http://127.0.0.1:8123/ adresini aç
```

Kopya, AND'ın masaüstü penceresini (AND'da `internal/masaustu/web`) ve AND'la gelen eklentilerin
o pencerede çizdiği ekranları taklit eder. İkonları uygulamanınkidir; metinleri AND'ın ve
eklentilerin çeviri kataloglarından (`dil/ceviriler`, `Eklentiler/*/ceviri.json`) gelir.
Uygulamanın ekranları değişirse `tools/pencere.js` ve `site.css`'teki kopya bölümü de güncellenmeli.

Yeni bir AND teması için renkleri `TEMALAR`'a (`tools/olustur.js`), bir blok `site.css`'e (türetilen
tonlar için `node tools/tema-tonlari.js`) ve adı `site.js`'e eklenir.

## Vercel

Aynı depo [Vercel](https://vercel.com)'de de derleme adımı olmadan yayımlanır: <https://vercel.com/new>
adresinden içe aktar, çatı ayarını **Other** bırak; `main`'e her gönderim yayına girer, her pull
request'e ayrı bir önizleme adresi verilir. Vercel, `tools/olustur.js`'in yazdığı `vercel.json`'u
okur. İçerik güvenlik politikası (CSP) her satır içi betiğin SHA-256 özetini listeler; bir betiği
değiştirince sayfaları yeniden üret, bir özet eksikse `tools/denetle.js` başarısız olur. Geliştirici
sayfalarının politikası ayrıdır: denetleyici her `https:` adresine ve `http://localhost`'a bağlanabilir,
`upgrade-insecure-requests` da yoktur.

Kanonik bağlantılar, `sitemap.xml` ve `robots.txt` varsayılan olarak
`https://and-community.vercel.app`'i gösterir. Başka bir adresi ana adres yapmak için:

```bash
SITE_URL=https://ornek.org node tools/olustur.js
```

## Görseller

`assets/img/og.png` ve `og-tr.png`, `tools/og.html`'in 1200×630 ekran görüntüleridir (Türkçesi
`?dil=tr` ile).

Simgeler AND'ın logosundan (`tools/logo.png`) gelir. `node tools/simge-uret.js` şunları yazar:

- `assets/img/logo.png` (192×192): üst çubukta, alt bilgide ve paylaşım görsellerinde kullanılır
- `favicon.ico`: 16, 32 ve 48 piksel
- `assets/img/apple-touch-icon.png` (180×180): iOS saydamlığı göstermediği için sayfanın koyu
  zemininde

Logo değişirse bunu çalıştır, sonra paylaşım görsellerini yeniden çek.

## Yazı tipleri

AND Site Mono ve AND Site Slab, GitHub'ın Monaspace Neon ve Monaspace Xenon v1.400 yazı
tiplerinin (<https://github.com/githubnext/monaspace>) alt kümeleridir. Yalnızca bu sitenin
kullandığı karakterler (Türkçe dahil Latin, kutu çizgileri, bloklar ve geometrik şekiller) ve
400–700 ile 500–700 kalınlıkları tutulur. SIL Open Font License, "Monaspace" adını ve alt aile
adlarını değiştirilmemiş yazı tiplerine ayırır; bu yüzden alt kümeler yeniden adlandırıldı,
telif ve lisans kayıtları korundu. Bir Monaspace sürümünün değişken TTF'lerinden yeniden üretmek
için:

```bash
npm install subset-font@2.9.0
node tools/yazitipi-hazirla.js "Monaspace Neon Var.ttf" assets/fonts/and-site-mono.woff2 "AND Site Mono" 400 700 kutu
node tools/yazitipi-hazirla.js "Monaspace Xenon Var.ttf" assets/fonts/and-site-slab.woff2 "AND Site Slab" 500 700
```

AND Site Sans, düz yazının yazı tipidir: GitHub'ın Mona Sans v2 yazı tipinin (<https://github.com/github/mona-sans>) aynı karakterlerle alt kümesi. Lisansı "Mona" adını ayırdığı için o da yeniden adlandırıldı (`OFL-sans.txt`):

```bash
node tools/yazitipi-hazirla.js "MonaSans[wdth,wght].ttf" assets/fonts/and-site-sans.woff2 "AND Site Sans" 400 700
```
