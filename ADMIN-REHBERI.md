# Robo School — Yönetim Paneli Rehberi

Bu panelden web sitenizi kendiniz güncelleyebilirsiniz: metinler, fotoğraflar, iletişim bilgileri, fiyatlar, ders programı ve galeri. Kod bilgisi gerekmez.

**Panel adresi:** https://roboschool.pl/admin

---

## 1. Giriş yapma

1. **https://roboschool.pl/admin** adresini açın.
2. **GitHub ile giriş yap** düğmesine basın.
3. GitHub kullanıcı adınız ve şifrenizle giriş yapın. İlk girişte erişime izin vermeniz istenir: **Authorize** düğmesine basın.

> GitHub hesabınızın siteye erişimi olmalıdır. Erişim yoksa web tasarımcınıza GitHub kullanıcı adınızı gönderin, size davet göndersin. Daveti e-postanızdan kabul edin.

## 2. Panelin yapısı

Sol tarafta **Web sitesi** bölümü vardır. İçinde 7 sayfa bulunur:

| Bölüm | Neleri değiştirebilirsiniz |
|---|---|
| ⚙️ **İletişim ve ayarlar** | Telefon, e-posta, adres, Instagram, Facebook, kayıt formu bağlantıları, çalışma saatleri, sayfaların altındaki kayan yazı |
| 🏠 **Ana sayfa** | Büyük başlık, yuvarlak fotoğraf, 6 öğrenme alanı kartı, “Veliler neden bizi seçiyor” kartları, alıntı |
| 🧪 **Programlar sayfası** | Başlık, 4 adım (metin + fotoğraf), öğrenci projeleri fotoğrafları |
| 👋 **Hakkımızda sayfası** | “Biz kimiz” metni ve fotoğrafı, misyon ve felsefe |
| 📝 **Kayıt sayfası** | Programlar ve **fiyatlar**, **ders programı** (günler ve saatler), slayt fotoğrafları |
| 📞 **İletişim sayfası** | Başlık, metin, fotoğraf |
| 🖼 **Galeri** | Galerideki tüm fotoğraflar |

Üst menüdeki **Medya** sekmesinde sitedeki tüm fotoğrafları görebilirsiniz.

## 3. Metin değiştirme

Sitede iki dil vardır: **İngilizce** ve **Lehçe**. Bu yüzden her metin alanında iki kutu bulunur:

- **İngilizce (English)**: sitenin İngilizce hâli
- **Lehçe (Polski)**: sitenin Lehçe hâli

Bir metni değiştirdiğinizde **iki dili de güncellemeyi** unutmayın.

**Renkli kelime:** Bir kelimeyi renkli (altın sarısı) göstermek için yıldız içine alın:

```
Prepare Your Child for the *Future!*
```

Sitede **Future!** kelimesi renkli görünür. Yıldızlar sitede görünmez.

## 4. Fotoğraf değiştirme

1. Fotoğraf alanında **Farklı görsel seç** (Choose different image) düğmesine basın.
2. **Yükle** (Upload) düğmesiyle bilgisayarınızdan yeni bir fotoğraf seçin veya listeden mevcut bir fotoğrafı seçin.
3. **Seç** (Choose selected) düğmesine basın.

**İpuçları:**

- **Yatay** fotoğraflar en iyi sonucu verir.
- Dosya boyutu en fazla **2–3 MB** olsun. Telefondan çekilen fotoğraflar uygundur.
- Dosya adında Türkçe karakter ve boşluk kullanmamak daha iyidir (örn. `robot-sinifi.jpg`).
- Fotoğraflar sitede otomatik olarak küçültülür, ayrıca boyutlandırmanız gerekmez.

## 5. Listeler (kartlar, fotoğraflar, fiyatlar, saatler)

- **Ekle**: Listenin altındaki **Ekle** (Add) düğmesiyle yeni öğe ekleyin.
- **Sil**: Öğenin sağındaki **✕** işaretine basın.
- **Sırayı değiştir**: Öğeyi üstündeki tutamaçtan (**═**) tutup sürükleyin.
- **Aç / kapat**: Öğenin solundaki **›** okuna basarak içini görün.

**Örnek: yeni galeri fotoğrafı eklemek.** 🖼 Galeri → listenin en altında **Ekle** → fotoğraf seçin → yayınlayın.

## 6. Fiyat ve ders programı

**📝 Kayıt sayfası** bölümünde:

- **Programlar ve fiyatlar**: Her programın adı, haftada kaç gün olduğu, **aylık fiyat (PLN)** ve neleri kapsadığı. “Bu programı öne çıkar” seçeneği kartın çerçevesini altın rengi yapar.
- **Ders programı**: Her grup için **Dersler** listesinde günleri ve saati seçin. Haftada iki gün olan grup için iki günü birlikte seçin (örn. **Pazartesi + Perşembe**). Haftalık tablo sitede otomatik oluşturulur.

## 7. Çalışma saatleri

**⚙️ İletişim ve ayarlar → Çalışma saatleri**: Her gün için açılış ve kapanış saatini yazın (örn. `15:00`, `19:00`). Kapalı günler için **Bu gün kapalı** seçeneğini işaretleyin.

İletişim sayfasındaki “**OPEN NOW / CLOSED NOW**” (şu an açık / kapalı) göstergesi bu saatlere göre Varşova saatiyle otomatik çalışır.

### Yaklaşan etkinlikler (Upcoming events)

**🏠 Ana sayfa → 📅 Yaklaşan etkinlikler**: Büyük etkinlik afişleri gösterir: ana sayfada “Why Parents Choose” kartlarının altında, **Programs** ve **Enroll** sayfalarında ise “Ready to Start” bölümünün üstünde.

1. **Add etkinlik** düğmesine basın (her etkinlik için bir kez).
2. Fotoğrafı, başlığı, açıklamayı, tarihi, başlangıç ve bitiş saatini, yeri doldurun.
3. **“Join” düğmesinin bağlantısı**: kayıt için bir Google Form bağlantısı yapıştırın. Boş bırakırsanız ana kayıt formu açılır.
4. **Sitede göster** seçeneğinin açık olduğundan emin olun ve **Publish** ile yayınlayın.

- **Bir** etkinlik varsa tek büyük afiş görünür. **Birden fazla** etkinlik varsa afişler kaydırmalı (carousel) gösterilir: ← → okları, alttaki noktalar, telefonda parmakla kaydırma. Afişler birkaç saniyede bir kendiliğinden değişir.
- Sıralama otomatiktir: **en yakın tarihli etkinlik önce gelir**. Listedeki sırası önemli değildir.
- Her afişte etkinliğe kalan süre (gün / saat / dakika / saniye) otomatik sayılır.
- **Bitiş saatinden sonra etkinlik kendiliğinden gizlenir.** Hiç gelecek etkinlik kalmazsa blok tamamen kaybolur. Eski etkinlikleri isterseniz silebilirsiniz.
- Bir etkinliği silmeden geçici olarak gizlemek için **Sitede göster** seçeneğini kapatın (taslak olarak kalır).

## 8. Yayınlama (çok önemli)

Değişiklikler siz **yayınlayana** kadar sitede görünmez.

1. Değişikliklerinizi yapın.
2. Sağ üstteki **Yayınla** düğmesine basın → **Şimdi yayınla**.
3. **1–2 dakika** bekleyin, sonra siteyi yenileyin (telefonda sayfayı aşağı çekin, bilgisayarda **F5** veya **Cmd + R**).

**İpucu:** Birkaç değişikliği aynı anda yapıp **bir kez** yayınlamak daha iyidir. Her yayın sitenin yeniden oluşturulması demektir.

## 9. Sık sorulan sorular

**Bir hata yaptım, eski hâline nasıl dönerim?**
Endişelenmeyin, her değişikliğin geçmişi saklanır. Web tasarımcınız önceki hâli birkaç dakikada geri yükleyebilir.

**Yayınladım ama sitede değişiklik görünmüyor.**
2 dakika bekleyin ve sayfayı yenileyin. Hâlâ görünmüyorsa tarayıcı önbelleği olabilir: siteyi gizli pencerede açmayı deneyin.

**Bir alanı yanlışlıkla boş bıraktım.**
Panel zorunlu alanlar boşsa kaydetmenize izin vermez ve alanı kırmızı gösterir. Alanı doldurup tekrar deneyin.

**Tasarımı (renkler, düzen, animasyonlar) değiştirebilir miyim?**
Hayır. Panel yalnızca içerik içindir. Tasarım değişiklikleri için web tasarımcınızla iletişime geçin.

**Panel telefondan çalışır mı?**
Evet, ancak bilgisayarda daha rahattır.

---

**Yardım için:** web tasarımcınızla iletişime geçin.
