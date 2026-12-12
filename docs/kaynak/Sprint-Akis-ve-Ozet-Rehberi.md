**AUTODEFENSE — Akıllı Savunma Lojistiği ve Kriz Anı Tedarik Zinciri** 

**AUTODEFENSE • 24 SAAT** 

12–13 Aralık (12.00–12.00) • Tek Bakışta Ne İstiyoruz, Ne Yapılacak, Ne Çıkacak? 

## **1 Biz Ne İstiyoruz? (30 Saniyede Özet)** 

**Temel Hedef:** İki ayrı proje değil, **HSD ve YBS'nin tek bir bütünleşik karar sistemi** üretmesi. Yarışmacılar; tedarik, stok, rota ve malzemenin sahaya doğru zamanda ulaştırılmasında yaşanan aksaklıkları **veri/algoritma ile çözen canlı bir simülasyon ekranı (HSD)** ve bu kararların **süreç akışını, yetki sınırlarını ve KPI'larını (YBS)** birlikte sunacaktır. 

**Konu Sınırı (Ne Değil?):** Bu sprint genel bir _"savunma sanayi kriz yönetimi"_ (ambargo, siber savunma, fabrika güvenliği vb.) değildir. Odağımız doğrudan **Akıllı Savunma Lojistiği** (malzemenin doğru yere, doğru zamanda, doğru öncelikle ulaştırılması) ve **Kriz Anı Tedarik Zinciri** (kesinti anında alternatif tedarik, rota ve stok yeniden dengeleme kararları) eksenindedir. 

## **2 Seçilecek 3 Senaryo (Ne Oluyor? → Ne Yapılacak? → Ne Çıkacak?)** 

|**Senaryo & Kulvar**|**Kriz / Problem Nedir?**|**Takım Ne Yapacak?**|**Somut Çıktı Ne Olacak?**|
|---|---|---|---|
|**Senaryo 1**<br>**Arka Hat**|Liman/rota kesintisi nedeniyle kritik<br>bileşen stokları birkaç gün içinde|Stok ömrünü hesaplayıp darboğazı<br>tespit eden, alternatif tedarik/rota|**HSD:**Maliyet/risk optimizasyonu +<br>canlı simülasyon.|
|Otonom Tedarik &<br>Alternatif Rota|tükenecek; alternatif tedarikçilerin<br>maliyeti, süresi ve riski farklı.|öneren ve bütçe/risk eşiğine göre<br>onay seviyesi belirleyen sistem<br>kurmak.|**YBS:**As-Is → To-Be süreç şeması +<br>Otonom/Yönetici/Kriz Masası yetki<br>matrisi.|
|**Senaryo 2**<br>**Ön Hat**<br>Saha İhtiyaç<br>Önceliklendirme|Farklı saha noktalarından eşzamanlı<br>10 talep (yakıt, tıbbi, teknik, mobil<br>destek) geliyor; ancak araç ve ekip<br>kapasitesi hepsine yetmiyor.|Aciliyet, bölge riski, kalan süre ve<br>kapasiteye göre öncelik puanlama<br>+ araç/rota atama planı üreten canlı<br>operasyon ekranı tasarlamak.|**HSD:**Öncelik puanlama & atama<br>algoritması + canlı operasyon<br>ekranı.<br>**YBS:**Talep sınıflandırma kuralları,<br>insan müdahalesi (HITL)<br>tetikleyicileri & KPI.|
|**Senaryo 3**<br>**Arka Hat → Ön Hat**<br>Tedarik–Saha Yeniden<br>Dengeleme|Arka hattaki ikmal deposunda<br>gecikme ve kısmi teslimat<br>yaşanıyor; bu gecikme ön hattaki<br>bağlı görevleri domino etkisiyle<br>bozuyor.|Gecikmenin hangi görevleri<br>vurduğunu anlık analiz edip görev<br>erteleme / stok kaydırma / acil<br>ikmal için 2–3 kıyaslanabilir plan<br>sunmak.|**HSD:**Sapma yayılım motoru + canlı<br>"What-If" paneli.<br>**YBS:**Seviye 1/2/3 eskalasyon akışı,<br>iptal/erteleme kuralları & karar<br>kalitesi KPI'ları.|



## **3 Kim Ne Yapacak? (HSD × YBS İş Bölümü)** 

### **HSD Tarafı (Algoritma & Canlı Simülasyon)** 

`veriler/` içindeki hazır JSON verisini okuyup gerçek hesaplama yapan **karar/optimizasyon motoru** . Parametre (stok, araç, gecikme, bütçe) değiştiğinde sonucu **anlık yeniden hesaplayan** canlı "What-If" arayüzü. **Açıklanabilirlik:** Sistem sadece öneriyi değil, _neden_ o kararı verdiğini (maliyet, risk, ertelenen görev) gösterir. 

### **YBS Tarafı (Süreç, Kurallar & Yönetişim)** 

`sablonlar/` içindeki hazır şablonla **As-Is → To-Be** veya **eskalasyon akışı** tasarımı. 

- **Net karar kuralları:** Hangi eşikte sistem otonom karar alır, hangisinde insan onayı/müdahalesi ister? 

- En az **4 ölçülebilir KPI** (formül, hedef eşik ve karar kalitesi göstergeleri). 

**Altın Kural (Kural–Kod Bütünlüğü):** YBS'nin belirlediği bütçe, risk, öncelik ve eskalasyon kuralları sadece slaytta kalmayacak; **HSD'nin ekranında canlı çalışacak** . Jüri bir parametreyi değiştirdiğinde ekrandaki yetki/eskalasyon seviyesi anlık değişmelidir. 

**AKIŞ & TESLİMAT** 

# **AUTODEFENSE — 24 Saatlik Akış, Teslimat Paketi ve Değerlendirme** 

12–13 Aralık (12.00–12.00) • Saat saat ne yapılacak, Pazar 12.00'de ne teslim edilecek? 

## **4 24 Saat Nasıl Akacak? (12–13 Aralık Gerçek Program)** 

|**Tarih & Saat**|**Faz**|**Bu Fazda Ne Yapılacak?**|**Kontrol Noktası (Çıktı)**|
|---|---|---|---|
|**Cmt 13.30 – 17.00**|**Keşif & 1. Mentör**|Problem anlatımı sonrası senaryoyu seçin; hazır JSON<br>alanlarını inceleyin; HSD & YBS ortak eşik kurallarını<br>kilitleyin.|**CP1 (17.00):**Senaryo + veri<br>sözleşmesi + kural listesi kilitli.|
|**Cmt 17.00 – Paz**<br>**01.00**|**MVP & Ara Kontrol**|**HSD:**Ham JSON ile çalışan ilk karar motoru.<br>**YBS:**As-Is → To-Be şeması, yetki/kural tablosu ve KPI<br>taslağı.|**CP2 (23.30–01.00):**2. Mentör<br>Turu — çalışan MVP + YBS<br>taslağı.|
|**Paz 01.00 – 09.00**|**Canlı Simülasyon**|İnteraktif "What-If" arayüzünü kurun; YBS kurallarını<br>ekrana bağlayın; zaman kalırsa Bonus özellikleri<br>ekleyin.|Parametre değişince canlı<br>güncellenen uçtan uca prototip.|
|**Paz 09.00 – 12.00**|**Stres Testi & Teslim**|**09.00–11.00 (3. Mentör):**Yeni özellik durur, 3 stres<br>testi (`TEST-A/B/C`) denenir.**11.00–12.00:**Sunum & 90<br>sn yedek video.|**CP4 (Paz 12.00):**Resmi proje<br>teslimi (4 zorunlu çıktı).|
|**Paz 12.00 Sonrası**|**Final & Jüri**|**7 dk sunum**(en az**3 dk canlı demo**zorunlu) +**3 dk**<br>**jüri Q&A**. Jüri ekranda canlı 1 parametre değişikliği<br>isteyebilir.|**Final:**100 puan üzerinden yazılı<br>jüri değerlendirmesi.|



## **5 Pazar Saat 12.00'de Ne Teslim Edeceksiniz? (4 Zorunlu Çıktı)** 

### **1. Çalışan Karar Motoru & Canlı Simülasyon** 

Statik Figma/ekran görüntüsü kabul edilmez. Başlangıç JSON verisiyle açılan, parametre değişince anlık yeniden hesaplayan çalışan uygulama. 

**2. YBS Süreç, Yetki ve KPI Paketi** As-Is → To-Be veya eskalasyon diyagramı, yetki/öncelik/iptalerteleme kuralları tablosu ve en az 4 ölçülebilir KPI tanımı. 

### **3. Final Yönetici Sunumu (Maks. 8–10 Slayt)** 

7 dk akış: 1.5 dk kriz & süreç → 1 dk motor mantığı → **3+ dk canlı demo** → 1 dk KPI & iş etkisi. 

### **4. Teknik Özet + Yedek Demo Videosu** 

Kısa çalıştırma kılavuzu ( `README` ) ve canlı demo aksaklığına karşı 90–120 saniyelik ekran kaydı. 

## **6 Jüri Nasıl Puanlayacak? (100 Puan)** 

|**HSD — 35 Pua**|**n**<br>**YBS — 35 Puan**<br>**Entegrasyon — 20**|**Sunum —**<br>**10**|
|---|---|---|
|**HSD (35 Puan)**|Karar motoru & algoritma kalitesi (15) + Canlı "What-If" simülasyon yetkinliği (12) + Açıklan<br>tutarlılığı (8).|abilirlik & veri|
|**YBS (35 Puan)**|Süreç tasarımı & dönüşüm netliği (12) + İş kuralları, yetki sınırları & insan müdahalesi (13) +<br>KPI'lar (10).|Ölçülebilir|
|**Entegrasyon (20 Puan)**|**Kural–Kod Bütünlüğü (12):**YBS kuralları HSD ekranında canlı tetikleniyor mu? + Kriz gerçe<br>(trade-off) yönetimi (8).|kçiliği & takas|
|**Sunum (10 Puan)**|Anlatım netliği & canlı stres testi başarısı (6) + HSD ve YBS üyelerinin ortak soru-cevap haki|miyeti (4).|



## **7 Vakit Kaybetmemek İçin Altın Kurallar** 

**Aşırı Mühendislik Yapmayın:** Login/Auth, veritabanı (PostgreSQL/Docker) veya ücretli harita API'si **zorunlu değildir** . Hazır JSON dosyalarını bellek-içi (in-memory) okuyan temiz bir karar motoru + canlı ekran size puan kazandırır. 

**AI Araçları Serbesttir (Hakimiyet Şartıyla):** Kodlama ve dokümantasyonda AI kullanımı serbesttir; ancak canlı stres testinde hatalı çalışan veya takımın açıklayamadığı kod/kural puan kaybettirir. 

**Hazır Paketleri Kullanın & Önce MVP:** `veriler/` JSON setleri ve `sablonlar/` doğrudan hazırdır. Önce _Zorunlu MVP_ 'yi bitirin; Pazar 09.00'da yeni özellik eklemeyi durdurun. 

**İnsan-Döngüde (Human-in-the-Loop):** Otonom aksiyon ile insan onayı sınırı ekranda açıkça görünmelidir. 

AUTODEFENSE (12–13 Aralık) • Akıllı Savunma Lojistiği ve Kriz Anı Tedarik Zinciri Yönetimi — HSD × YBS Başlangıç Paketi 

