# Ders posterleri (bağlantısız sayfa)

Sitede hiçbir yerden bağlantı verilmez, arama motorlarına kapalıdır (noindex). Şifre yoktur.

Yeni ders eklemek:
1. `dersler/<kimlik>.html` yaz. Sıra: `<p class="oz">` tek cümle, `#poster` (`.pano`), `#kazanim` (`details`), `#karistirma` (`.kar`). Örnek: `hormonlar.html`.
2. `dersler.json` dosyasına satır ekle: `id, ad, alt, hoca, cikmis: [[soru id, slayt, not]]`. Soru kimlikleri `donem2/kurul2/kurul-sonu/cikmislar/data.json` içindendir; açıklamalar ortak veriden gelir.

İşaretler: `<g-p>` yeşil (+), `<g-n>` kırmızı (−), `<g-k>` hücre harfi, `<g-t class="en|pk|no">` endokrin/parakrin/nörokrin, `<mark>` çıkmışta sorulan bilgi, `.mek` etki mekanizması, `<sup>*</sup>` slaytta olmayan ders kitabı bilgisi.
