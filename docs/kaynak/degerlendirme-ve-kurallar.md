**AUTODEFENSE — 24 Saatlik Sprint Akışı, Kurallar ve Değerlendirme Rubriği** 

Bu doküman, **12–13 Aralık (12.00–12.00)** tarihli **AUTODEFENSE — Akıllı Savunma Lojistiği ve Kriz Anı Tedarik Zinciri Yönetimi** hackathonunun zaman yönetimini, mentör kontrol noktalarını, zorunlu teslimat paketini ve jüri değerlendirme kriterlerini tanımlar. 

# **0. AUTODEFENSE Zaman Çizelgesi (12–13 Aralık, 12.00–12.00)** 

|**Tarih & Saat**|**Faz / Etkinlik**|**HSD & YBS Odağı**|**Kontrol Noktası**|
|---|---|---|---|
|**Cmt 13.30 –**<br>**15.00**|Problem Açıklaması & Hazırlık|Senaryo seçimi, JSON şeması ve kural<br>çerçevesinin incelenmesi|Takım içi görev dağılımı|
|**Cmt 15.00 –**<br>**17.00**|Geliştirme Başlangıcı &**1. Mentör**<br>**Turu**|Veri sözleşmesi, bütçe/risk/öncelik eşikleri ve<br>temel motor iskeleti|**CP1 (17.00):**Veri + kural listesi<br>kilitli|
|**Cmt 17.00 –**<br>**23.30**|Çekirdek Motor & Süreç_(Molalar &_<br>_Etkinlikler Dahil)_|İlk çalışan karar motoru (MVP) + As-Is → To-Be /<br>yetki matrisi / KPI|Ham JSON'dan gerçek<br>hesaplama çıktısı|
|**Cmt 23.30 – Paz**<br>**01.00**|Ara Kontrol (**2. Mentör Turu**)|MVP doğrulama ve YBS kurallarının arayüz<br>parametrelerine bağlanması|**CP2 (01.00):**Çalışan MVP +<br>YBS taslağı|
|**Paz 01.00 –**<br>**09.00**|Canlı Simülasyon & Final_(Gece_<br>_Molaları Dahil)_|İnteraktif "What-If" ekranı, karar açıklamaları ve<br>bonus özellikler|Uçtan uca canlı simülasyon<br>prototipi|
|**Paz 09.00 –**<br>**11.00**|Son Geliştirme &**3. Mentör Turu**|3 hazır stres testinin (<br>`TEST-A/B/C` ) denenmesi<br>ve uç durum kontrolü|**CP3 (11.00):**Kod dondurma<br>(code freeze)|
|**Paz 11.00 –**<br>**12.00**|Son Testler, Sunum Hazırlığı &<br>**Teslim**|Final sunumu (maks. 8–10 slayt),<br>`README`ve 90<br>sn yedek video|**CP4 (12.00):**Resmi proje<br>teslimi|
|**Paz 12.00**<br>**Sonrası**|Jüri Sunumu & Canlı Demo|**7 dk sunum**(en az 3 dk canlı demo) +**3 dk**<br>**Q&A**|100 puan üzerinden jüri<br>değerlendirmesi|



# **1. Zorunlu Teslimat Paketi** 

Her takım **13 Aralık Pazar saat 12.00'ye kadar** aşağıdaki **4 temel çıktıyı** eksiksiz teslim etmek zorundadır: 

1. **Çalışan Karar Motoru ve Canlı Simülasyon Arayüzü (HSD + YBS Entegre):** 

En az 1 gerçekçi başlangıç kriz veri seti ile açılmalıdır. 

- Kullanıcı/jüri arayüz üzerinden temel kısıtları (stok, gecikme, bütçe, araç sayısı, talep aciliyeti vb.) değiştirdiğinde çıktıyı **anlık yeniden hesaplamalıdır** . 

Kararın gerekçesini (skor kırılımı, kısıt durumu, tetiklenen yetki/eskalasyon seviyesi) ekranda göstermelidir. 

1. **Süreç ve Yönetişim Paketi (YBS):** 

Senaryoya özel süreç diyagramı (As-Is → To-Be veya kriz/eskalasyon akışı). 

Yetki matrisi / karar kuralları tablosu / iptal-erteleme kuralları (senaryo gereksinimine göre). 

Operasyonel ve yönetsel KPI tanımları (formül + hedef eşik + ölçüm kaynağı). 

1. **Teknik Özet ve Veri Sözleşmesi (HSD):** 

Kullanılan algoritma/model mantığı (skorlama formülü, optimizasyon hedef fonksiyonu veya kural motoru akışı). 

Kullanılan örnek veri seti (JSON/CSV) ve kısa çalıştırma kılavuzu ( `README` ). 

## 1. **Sunum ve Yedek Demo Videosu:** 

Maksimum 8–10 slaytlık yönetici sunumu. 

Canlı demo aksaklığına karşı 90–120 saniyelik ekran kaydı (yedek). 

# **2. Genel Sprint Kuralları** 

**Teknoloji Serbestliği:** Web (React/Vue/HTML-JS), Python (Streamlit/Dash/FastAPI), masaüstü veya hibrit yaklaşımlar serbesttir. Önemli olan **çalışır, anlaşılır ve canlı değiştirilebilir** olmasıdır. 

**Yapay Zeka (AI) Kullanım Kuralı:** Kodlama ve dokümantasyon süreçlerinde AI araçları (Copilot, Cursor, ChatGPT vb.) serbesttir. Ancak değerlendirmede yalnızca ekran görünümü değil; **algoritmanın kısıtlara uyumu, canlı "What-If" stres testindeki** 

**doğruluğu, YBS kurallarıyla birebir örtüşmesi ve takımın kendi çözümüne hakimiyeti** puanlanır. Açıklayamadığınız veya canlı testte hatalı sonuç üreten kod/kural puan kaybettirir. 

- **Aşırı Mühendislikten Kaçının (Over-Engineering Uyarısı):** Kullanıcı girişi (Login/Auth), kurumsal veritabanı kurulumu 

- (PostgreSQL/Docker vb.) veya ücretli harita API'leri **zorunlu değildir** ve ekstra puan getirmez. Hazır JSON dosyalarını bellek-içi (in-memory) okuyan, karar motoru sağlam ve "What-If" ekranı akıcı çalışan bir prototip her zaman önceliklidir. 

- **Veri Kullanımı:** Senaryo kitapçıklarında verilen şema ve kısıtlar esas alınır. Takımlar `veriler/` klasöründeki hazır JSON setlerini doğrudan kullanabilir veya genişletebilir; önemli olan veri setinin senaryodaki darboğazı görünür kılmasıdır. 

- **Hard-Coded Sonuç Yasağı:** Yalnızca önceden hazırlanmış statik ekranlar (tıklanabilir Figma prototipi vb.) "çalışan karar motoru" olarak kabul edilmez. Girdi değiştiğinde sonuç gerçekten hesaplanmalıdır. 

- **İnsan-Döngüde (Human-in-the-Loop) İlkesi:** Hiçbir senaryoda sistemin sınırsız yetkiyle her kararı otomatik uygulaması beklenmez. Otonom aksiyon ile insan onayı arasındaki sınır net biçimde tanımlanmalı ve arayüzde görünür olmalıdır. 

- **Sunum Süresi ve Önerilen Akış (7 dk Sunum + 3 dk Q&A):** 

- **00:00 – 01:30 (YBS):** Kriz tanımı, As-Is darboğazı ve hedef süreç dönüşümü / yönetişim kuralları. 

- **01:30 – 02:30 (HSD + YBS):** Karar motoru mantığı ve YBS kurallarının koda nasıl bağlandığı. 

- **02:30 – 06:00 (Canlı Demo — Zorunlu en az 3 dk):** Başlangıç krizi + en az 2 canlı "What-If" stres testi ve yetki/eskalasyon geçişi. 

- **06:00 – 07:00 (YBS):** KPI kazanımları, iş etkisi ve kapanış. 

# **. Jüri Değerlendirme Rubriği (100 Puan)** 

## **A. HSD — Karar Motoru, Optimizasyon ve Simülasyon (35 Puan)** 

|**Kriter**|**Puan**|**Yüksek Puan (Mükemmel) Beklentisi**|
|---|---|---|
|**Karar Motoru & Algoritma**|15|Kısıtları doğru modeller, anlamlı ve tutarlı alternatifler/planlar üretir, uç durumlarda çökmez|
|**Kalitesi**||veya çelişkili öneri vermez.|
|**Canlı Simülasyon & "What-If"**<br>**Yetkinliği**|12|Kritik parametreler değiştirildiğinde sonuçlar anlık ve akıcı biçimde yeniden hesaplanır;<br>öncesi/sonrası farkı net görülür.|
|**Açıklanabilirlik & Veri Tutarlılığı**|8|Üretilen kararın nedeni (maliyet, süre, risk skoru, darboğaz) şeffaf biçimde gösterilir; veri modeli<br>senaryoyla tam uyumludur.|



## **B. YBS — Süreç Dönüşümü, İş Kuralları ve Yönetim (35 Puan)** 

|**Kriter**|**Puan**|**Yüksek Puan (Mükemmel) Beklentisi**|
|---|---|---|
|**Süreç Tasarımı & Dönüşüm Netliği**|12|Mevcut darboğazlar doğru tespit edilmiş, yeni akış (To-Be / C2 / Eskalasyon) uygulanabilir ve<br>rol bazlı olarak açıkça kurgulanmıştır.|
|**İş Kuralları, Yetki Sınırları & İnsan**<br>**Müdahalesi**|13|Otonom karar sınırları, insan onayı eşikleri ve acil eskalasyon tetikleyicileri belirsizliğe yer<br>bırakmadan net tanımlanmıştır.|
|**KPI ve Karar Kalitesi Metrikleri**|10|KPI'lar ölçülebilir formüllere dayanır, operasyonel gerçeklikle örtüşür ve sistem çıktılarıyla<br>doğrudan ilişkilendirilmiştir.|



## **C. HSD × YBS Entegrasyonu ve Operasyonel Gerçekçilik (20 Puan)** 

|**Kriter**|**Puan**|**Yüksek Puan (Mükemmel) Beklentisi**|
|---|---|---|
|**Kural–Kod Bütünlüğü**|12|YBS'nin tanımladığı yetki matrisi, öncelik kuralları veya eskalasyon eşikleri HSD'nin çalışan<br>simülasyonunda birebir tetiklenir.|
|**Kriz Gerçekçiliği & Takas (Trade-**|8|Maliyet–süre–risk veya hız–kapsama–kaynak dengesi gerçekçi biçimde ele alınmış; tek boyutlu|
|**off) Yönetimi**||çözümler yerine dengeli alternatifler sunulmuştur.|



## **D. Sunum, Canlı Demo ve Jüri Savunması (10 Puan)** 

|**Kriter**|**Puan**|**Yüksek Puan (Mükemmel) Beklentisi**|
|---|---|---|
|**Anlatım Netliği & Canlı Stres**|6|Problem, iş değeri ve canlı demo akıcı biçimde sunulur; jürinin istediği parametre değişikliği canlı|
|**Testi**||olarak başarıyla gösterilir.|
|**Soru-Cevap & Takım**|4|Hem HSD hem YBS üyeleri karar motoru ile iş kuralları arasındaki bağlantıyı tutarlı biçimde savunur.|
|**Hakimiyeti**|||



**5. Jüri Canlı Demo Kontrol Soruları (Örnek)** 

- Jüri, sunum sonunda her takımdan simülasyon ekranında şu tür **canlı bir değişiklik** yapmasını isteyebilir: 

   - **Senaryo 1:** _"Bütçe otonomi eşiğini %20 düşürün ve birincil tedarikçinin teslim süresini 3 gün uzatın — sistem hangi alternatife geçiyor ve kimin onayını istiyor?"_ 

   - **Senaryo 2:** _"Mevcut araç sayısını 1 azaltın ve yüksek riskli bölgeden yeni bir acil tıbbi talep ekleyin — hangi mevcut görev erteleniyor, neden?"_ 

   - **Senaryo 3:** _"Arka hattaki ikmal gecikmesini 6 saatten 18 saate çıkarın — ön hattaki hangi görevler etkileniyor ve sistem hangi eskalasyon seviyesini tetikliyor?"_ 

