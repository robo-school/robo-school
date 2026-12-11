/* Decap CMS configuration (admin panel in Turkish) — build.js writes it to dist/admin/config.yml.
   The GitHub repo is detected automatically on Netlify (REPOSITORY_URL), or set CMS_REPO=owner/name.
   Field "name"s are the keys in content/*.json — don't rename them; labels/hints are free to change. */
const fromNetlify = (process.env.REPOSITORY_URL || '').match(/github\.com[/:]([^/]+\/[^/.]+)/);
const REPO = process.env.CMS_REPO || (fromNetlify && fromNetlify[1]) || 'robo-school/robo-school';
const SITE_URL = 'https://roboschool.pl';

const HL = 'İpucu: Bir kelimeyi renkli göstermek için *yıldız* içine alın.';
// iki dilli metin alanı: { en, pl }
const T = (label, name, opts = {}) => ({
  label, name, widget: 'object', collapsed: false, summary: '{{fields.en}}',
  ...(opts.hint ? { hint: opts.hint } : {}),
  fields: [
    { label: 'İngilizce (English)', name: 'en', widget: opts.long ? 'text' : 'string' },
    { label: 'Lehçe (Polski)', name: 'pl', widget: opts.long ? 'text' : 'string' }
  ]
});
const IMG = (label = 'Fotoğraf', name = 'image') => ({ label, name, widget: 'image', choose_url: false, hint: 'JPG veya PNG. Yatay fotoğraflar en iyi sonucu verir.' });
const IMG_LIST = (label, name) => ({ label, name, widget: 'list', summary: '{{fields.image}}', add_to_top: false, fields: [IMG()] });
const ICONS = [['Kod', 'code'], ['Küp (3D)', 'cube'], ['Robot', 'robot'], ['Şimşek (elektronik)', 'bolt'], ['Dişli', 'gear'], ['Ampul (fikir)', 'bulb'], ['Alet', 'tools'], ['Kişiler', 'users'], ['Kep (eğitim)', 'cap'], ['Kalp', 'heart'], ['Yıldız', 'star']].map(([label, value]) => ({ label, value }));
const DAYS = [['Pazartesi', 'Monday'], ['Salı', 'Tuesday'], ['Çarşamba', 'Wednesday'], ['Perşembe', 'Thursday'], ['Cuma', 'Friday'], ['Cumartesi', 'Saturday'], ['Pazar', 'Sunday']].map(([label, value]) => ({ label, value }));
const COLORS = [['Altın sarısı', 'gold'], ['Turkuaz', 'cyan'], ['Pembe', 'pink']].map(([label, value]) => ({ label, value }));

module.exports = {
  backend: { name: 'github', repo: REPO, branch: 'main', commit_messages: { update: 'Update {{collection}} “{{slug}}” (admin panel)' } },
  local_backend: true,
  site_url: SITE_URL,
  display_url: SITE_URL,
  logo_url: '/admin/logo.svg',
  locale: 'tr',
  publish_mode: 'simple',
  media_folder: 'images',
  public_folder: '/images',
  collections: [{
    name: 'site', label: 'Web sitesi', label_singular: 'Sayfa',
    description: 'Metinleri (İngilizce + Lehçe), fotoğrafları, iletişim bilgilerini, fiyatları ve ders programını buradan düzenleyin. “Yayınla” düğmesine bastıktan yaklaşık 1–2 dakika sonra site güncellenir.',
    editor: { preview: false },
    files: [
      {
        name: 'settings', label: '⚙️ İletişim ve ayarlar', file: 'content/settings.json',
        fields: [
          { label: 'Telefon (WhatsApp için de)', name: 'phone', widget: 'string' },
          { label: 'E-posta', name: 'email', widget: 'string' },
          { label: 'Adres', name: 'address', widget: 'string' },
          { label: 'Google Haritalar için adres', name: 'map_query', widget: 'string', hint: 'Sokak, numara ve şehir — harita ve “Google Haritalar’da aç” düğmesi için kullanılır.' },
          { label: 'Instagram adı', name: 'instagram_handle', widget: 'string' },
          { label: 'Instagram bağlantısı', name: 'instagram_url', widget: 'string' },
          { label: 'Facebook adı', name: 'facebook_name', widget: 'string' },
          { label: 'Facebook bağlantısı', name: 'facebook_url', widget: 'string' },
          { label: 'Kayıt formu bağlantısı (Ana sayfa, Programlar, İletişim)', name: 'enroll_form_main', widget: 'string' },
          { label: 'Kayıt formu bağlantısı (Kayıt sayfası)', name: 'enroll_form_enroll_page', widget: 'string' },
          { label: 'Çalışma saatleri', name: 'hours', widget: 'list', summary: '{{fields.day}}  {{fields.open}}–{{fields.close}}', fields: [
            { label: 'Gün', name: 'day', widget: 'select', options: DAYS },
            { label: 'Açılış', name: 'open', widget: 'string', required: false, hint: 'örn. 15:00' },
            { label: 'Kapanış', name: 'close', widget: 'string', required: false, hint: 'örn. 19:00' },
            { label: 'Bu gün kapalı', name: 'closed', widget: 'boolean', default: false }] },
          T('Her sayfanın altındaki kayan yazı', 'marquee')
        ]
      },
      {
        name: 'home', label: '🏠 Ana sayfa', file: 'content/home.json',
        fields: [
          { label: 'Üst bölüm', name: 'hero', widget: 'object', collapsed: false, fields: [
            T('Büyük başlık', 'title', { hint: HL }), T('Başlığın altındaki metin', 'lead', { long: true }), IMG('Yuvarlak fotoğraf'),
            { label: 'Fotoğrafın etrafındaki etiketler (en fazla 5)', name: 'orbit', widget: 'list', max: 5, summary: '{{fields.en}}', fields: [
              { label: 'İngilizce (English)', name: 'en', widget: 'string' }, { label: 'Lehçe (Polski)', name: 'pl', widget: 'string' }] }] },
          { label: '📅 Yaklaşan etkinlikler', name: 'events', widget: 'list', collapsed: true, required: false, label_singular: 'etkinlik',
            summary: '{{fields.date | date(\'DD.MM.YYYY\')}} — {{fields.title.en}}',
            hint: 'Ana sayfada (“Veliler neden bizi seçiyor” kartlarının altında), Programlar ve Kayıt sayfalarında (“Ready to Start” bölümünün üstünde) görünür. Birden fazla etkinlik varsa kaydırmalı (carousel) gösterilir; en yakın tarihli etkinlik önce gelir. Etkinlik bittikten sonra kendiliğinden gizlenir.', fields: [
            { label: 'Sitede göster', name: 'show', widget: 'boolean', default: true, hint: 'Kapalıysa bu etkinlik sitede görünmez (taslak olarak kalır).' },
            T('Başlık', 'title', { hint: HL }), T('Açıklama', 'text', { long: true }), IMG(),
            { label: 'Tarih', name: 'date', widget: 'datetime', time_format: false, date_format: 'DD.MM.YYYY', format: 'YYYY-MM-DD', picker_utc: true },
            { label: 'Başlangıç saati', name: 'start', widget: 'string', hint: 'Örnek: 10:30 (Varşova saati). Geri sayım bu saate göre yapılır.' },
            { label: 'Bitiş saati', name: 'end', widget: 'string', required: false, hint: 'Örnek: 14:00. Bu saatten sonra etkinlik gizlenir.' },
            T('Yer', 'place'),
            { label: '“Join” düğmesinin bağlantısı', name: 'join_url', widget: 'string', required: false, hint: 'Örneğin bir Google Form bağlantısı. Boş bırakılırsa ana kayıt formu açılır.' },
            T('“Join” düğmesinin yazısı', 'join_label'),
            { label: '“Learn more” düğmesinin bağlantısı', name: 'more_url', widget: 'string', required: false, hint: 'İsteğe bağlı. Boş bırakılırsa bu düğme görünmez.' }] },
          { label: 'Öğrenme alanları', name: 'areas', widget: 'object', fields: [
            T('Bölüm başlığı', 'title', { hint: HL }),
            { label: 'Kartlar', name: 'items', widget: 'list', summary: '{{fields.title.en}}', fields: [
              { label: 'Simge', name: 'icon', widget: 'select', options: ICONS }, T('Başlık', 'title'), T('Metin', 'text', { long: true }), IMG()] }] },
          { label: 'Veliler neden bizi seçiyor', name: 'why', widget: 'object', fields: [
            T('Bölüm başlığı', 'title'),
            { label: 'Kartlar', name: 'items', widget: 'list', summary: '{{fields.title.en}}', fields: [
              { label: 'Simge', name: 'icon', widget: 'select', options: ICONS }, T('Başlık', 'title'), T('Metin', 'text', { long: true }), { ...IMG(), required: false, hint: 'İsteğe bağlı. Fotoğraf eklerseniz kart, öğrenme alanları kartları gibi görünür.' }] }] },
          T('Dişlilerin yanındaki alıntı', 'quote', { long: true, hint: HL })
        ]
      },
      {
        name: 'programs', label: '🧪 Programlar sayfası', file: 'content/programs.json',
        fields: [
          { label: 'Üst bölüm', name: 'hero', widget: 'object', collapsed: false, fields: [T('Başlık', 'title', { hint: HL }), T('Metin', 'lead', { long: true })] },
          { label: 'Nasıl çalışır (adımlar)', name: 'steps', widget: 'object', fields: [
            T('Bölüm başlığı', 'title'),
            { label: 'Adımlar', name: 'items', widget: 'list', summary: '{{fields.title.en}}', fields: [T('Adım adı', 'title'), T('Metin', 'text', { long: true }), IMG()] }] },
          { label: 'Öğrenci projeleri', name: 'projects', widget: 'object', fields: [T('Bölüm başlığı', 'title'), IMG_LIST('Proje fotoğrafları', 'images')] },
          { label: 'Alttaki sarı bölüm', name: 'cta', widget: 'object', fields: [T('Başlık', 'title'), T('Metin', 'text', { long: true })] }
        ]
      },
      {
        name: 'about', label: '👋 Hakkımızda sayfası', file: 'content/about.json',
        fields: [
          { label: 'Biz kimiz', name: 'hero', widget: 'object', collapsed: false, fields: [T('Başlık', 'title', { hint: HL }), T('Paragraf 1', 'p1', { long: true }), T('Paragraf 2', 'p2', { long: true }), IMG()] },
          { label: 'Misyon ve felsefe', name: 'mission', widget: 'object', fields: [
            T('Başlık', 'title'), T('Paragraf 1', 'p1', { long: true }), T('Paragraf 2', 'p2', { long: true }), T('Paragraf 3', 'p3', { long: true }), T('Vurgulanan cümle', 'quote', { long: true, hint: HL })] }
        ]
      },
      {
        name: 'enroll', label: '📝 Kayıt sayfası (fiyatlar ve ders programı)', file: 'content/enroll.json',
        fields: [
          { label: 'Üst bölüm', name: 'hero', widget: 'object', collapsed: false, fields: [T('Başlık', 'title', { long: true, hint: HL }), IMG_LIST('Slayt gösterisi fotoğrafları', 'slides')] },
          { label: 'Programlar ve fiyatlar', name: 'plans', widget: 'list', summary: '{{fields.name.en}} — {{fields.price}} PLN', fields: [
            T('Program adı', 'name'), T('Haftada kaç gün', 'days'),
            { label: 'Aylık fiyat (PLN)', name: 'price', widget: 'string', hint: 'örn. 1,200' },
            { label: 'Bu programı öne çıkar', name: 'highlight', widget: 'boolean', default: false },
            { label: 'Neler dahil', name: 'features', widget: 'list', summary: '{{fields.emoji}} {{fields.text.en}}', fields: [
              { label: 'Emoji', name: 'emoji', widget: 'string', default: '✓' }, T('Metin', 'text')] }] },
          { label: 'Ders programı', name: 'schedule', widget: 'object', fields: [
            T('Bölüm başlığı', 'title'),
            { label: 'Programdaki gruplar', name: 'groups', widget: 'list', summary: '{{fields.name.en}}', fields: [
              T('Ad', 'name'), T('Kısa ad (haftalık tabloda görünür)', 'short'),
              { label: 'Renk', name: 'color', widget: 'select', options: COLORS, default: 'gold' },
              { label: 'Dersler', name: 'entries', widget: 'list', summary: '{{fields.days}}  {{fields.time}}', fields: [
                { label: 'Günler (birlikte)', name: 'days', widget: 'select', multiple: true, options: DAYS, hint: 'Haftada 2 gün olan grup için iki gün seçin, örn. Pazartesi + Perşembe.' },
                { label: 'Saat', name: 'time', widget: 'string', hint: 'örn. 17:30–19:00' }] }] }] },
          { label: 'Alttaki sarı bölüm', name: 'cta', widget: 'object', fields: [T('Başlık', 'title'), T('Metin', 'text', { long: true })] }
        ]
      },
      {
        name: 'contact', label: '📞 İletişim sayfası', file: 'content/contact.json',
        fields: [
          { label: 'Üst bölüm', name: 'hero', widget: 'object', collapsed: false, fields: [T('Başlık', 'title', { hint: HL }), T('Metin', 'lead', { long: true }), IMG()] },
          { label: 'Bize ulaşın', name: 'touch', widget: 'object', fields: [T('Başlık', 'title'), T('Metin', 'question', { long: true })] }
        ]
      },
      {
        name: 'gallery', label: '🖼 Galeri', file: 'content/gallery.json',
        fields: [T('Başlık', 'title', { hint: HL }), IMG_LIST('Fotoğraflar (sırayı değiştirmek için sürükleyin)', 'images')]
      }
    ]
  }]
};
