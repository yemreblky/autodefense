**YBS Süreç Dönüşümü, Yetki Matrisi ve KPI Şablonları** 

Bu dosya, 24 saatlik sprint boyunca YBS ekiplerinin sıfırdan format tasarlamakla vakit kaybetmeden doğrudan **iş kuralları, süreç dönüşümü, yetki sınırları ve KPI tasarımına** odaklanabilmesi için hazırlanmış doldurulabilir şablonları içerir. 

**Önemli:** Burada tanımladığınız tüm eşik değerler (bütçe, risk, gecikme saati, öncelik ağırlığı) HSD tarafının karar motoru ve simülasyon ekranında **birebir çalışır kural** olarak yer almalıdır. 

# **1. As-Is → To-Be Süreç Dönüşüm Şablonu (Senaryo 1 & Genel)** 

## **Mevcut Durum (As-Is) — Manuel ve Yavaş Akış** 

```
flowchart LR
```

```
    A["Stok Düşüşü / Kesinti Bildirimi"] --> B["Manuel E-posta / Telefon ile Teyit"]
```

- `B --> C["Excel Üzerinde Teklif Toplama"]` 

- `C --> D["Çok Katmanlı Islak/Manuel İmza"]` 

```
    D --> E["Satın Alma Emri ve Sevkiyat"]
```

**Mevcut Ortalama Karar Süresi:** `[Örn: 36 - 48 saat]` 

## **Tespit Edilen Başlıca Darboğazlar:** 

1. `[Darboğaz 1 — ör. stok tükenmesinin geç fark edilmesi]` 

2. `[Darboğaz 2 — ör. düşük tutarlı acil alımlarda bile üst yönetim onayı beklenmesi]` 

3. `[Darboğaz 3 — ör. tedarikçi kapasitesi ve rota riskinin anlık kıyaslanamaması]` 

## **Hedef Durum (To-Be) — Otonom Tetiklenen & İnsan-Döngüde Akış** 

### `flowchart LR` 

```
    A["Anlık Veri & Darboğaz Tespiti"] --> B["Karar Motoru: Alternatif Plan & Risk Skoru"]
```

```
    B --> C{"Yetki Eşiği Kontrolü"}
```

```
    C -- "Eşik Altı & Düşük Risk" --> D["Otonom Sipariş / Atama + Denetim İzi"]
```

```
    C -- "Orta Eşik / Orta Risk" --> E["Operasyon Yöneticisi Tek-Tık Onay"]
```

```
    C -- "Yüksek Eşik / Kritik Risk" --> F["Kriz Masası Eskalasyonu"]
```

## **Hedeflenen Ortalama Karar Süresi:** `[Örn: < 15 dakika]` 

**Beklenen Operasyonel Kazanım:** `[Örn: Kritik stok tükenme riskinde %80 azalma]` 

# **2. Yetki ve Onay Matrisi Şablonu (Senaryo 1 & Senaryo 3)** 

|**Karar Seviyesi**|**Tutar /**<br>**Maliyet Eşiği**|**Kritiklik / Risk**<br>**Koşulu**|**Sistem Yetkisi**|**Onay Merci**|**SLA (Karar**<br>**Süresi)**|**Denetim / Override**<br>**Kuralı**|
|---|---|---|---|---|---|---|
|**Seviye 0 —**<br>**Otonom**|`≤ 50.000 $`|Risk<br>`≤ 0.25` , Kritik<br>görev kesintisi yok|Otomatik aksiyon<br>alır & loglar|Sistem (Otonom)|Anlık|Yönetici 30 dk içinde<br>gerekçeli geri alabilir|
|**Seviye 1 —**<br>**Operasyonel**|`50.001 $ –`<br>`250.000 $`|Risk<br>`0.26 – 0.55`<br>veya orta sapma|Öneri paketi sunar,<br>onay bekler|Tedarik /<br>Operasyon<br>Yöneticisi|15–30 dk|Onay / revizyon<br>gerekçesi zorunlu|
|**Seviye 2 —**<br>**Stratejik / Kriz**|`> 250.000 $`|Risk<br>`> 0.55`veya<br>stratejik görev<br>tehlikede|Acil eskalasyon +<br>3 alternatif plan|Kriz Masası / Üst<br>Komuta|10 dk|Çift onay ve kriz<br>kayıt defteri|



# **3. Saha Önceliklendirme ve İnsan Müdahalesi Tablosu (Senaryo 2)** 

## **A. Öncelik Sınıflandırma Kuralları** 

|**Sınıf**|**Kapsam / Örnek Talepler**|**Hedef Müdahale (SLA)**|**Eşitlik Bozma (Tie-Breaker) Kuralı**|
|---|---|---|---|
|**P1**|Yaşam destek, acil tıbbi, kritik enerji kesintisi|`≤ 2 – 3 saat`|1) Kalan süre en az olan, 2) Bölge riski en yüksek olan|



|**P2**<br>**P3**|Haberleşme/teknik arıza, mobil bakım desteği<br>Rutin ikmal, yedek parça, düşük riskli destek|`≤ 4 – 6 saat`<br>`≤ 8 – 12 saat`|1) Etki ağırlığı yüksek olan, 2) Rota verimliliği<br>En yakın/boş kapasiteye ekleme|
|---|---|---|---|



## **B. İnsan Müdahalesi (Human-in-the-Loop) Tetikleyicileri** 

|**Tetikleyici**<br>**ID**|**Koşul**|**Sistem Davranışı**|**Müdahale Edecek Rol**|
|---|---|---|---|
|**HITL-01**|Bölge güvenlik riski<br>`> 0.80`|Atamayı taslakta bekletir, güvenlik onayı ister|C2 Operasyon<br>Komutanı|
|**HITL-02**|P1 talep mevcut araçlarla zamanında<br>karşılanamıyor|Kırmızı alarm + hangi görevin kaydırılacağını<br>önerir|C2 Operasyon Merkezi|
|**HITL-03**|İki P1 talep arasında skor farkı<br>`< %5`|İki alternatifi yan yana sunar, son seçimi insana<br>bırakır|Saha Planlama Amiri|



# **4. Görev İptal / Erteleme ve Kaynak Kaydırma Kuralları (Senaryo 3)** 

|**Görev**<br>**Önceliği**|**Ertelenebilir mi?**|**İptal Edilebilir mi?**|**Kaynak/Stok Alınabilir**<br>**mi?**|**Maksimum**<br>**Tolerans**|**Onay Seviyesi**|
|---|---|---|---|---|---|
|**STRATEGIC**|Yalnızca tolerans|Hayır|Hayır (öncelikli alıcıdır)|`≤ 2–3 saat`|Seviye 3 (Kriz Masası)|
||içinde|||||
|**HIGH**|Evet (kısmi kapsam<br>dahil)|Yalnızca Kriz Masası<br>onayıyla|Yalnızca STRATEGIC<br>lehine|`≤ 4–5 saat`|Seviye 2 (Taktik<br>Merkez)|
|**NORMAL**|Evet|Evet|Evet|`≤ 8–10 saat`|Seviye 1<br>(Operasyonel)|
|**DEFERRABLE**|Evet|Evet (ilk iptal adayı)|Evet (ilk kaynak havuzu)|`≤ 18 saat`|Seviye 0 / 1|



# **5. Operasyonel ve Yönetsel KPI Kartı Şablonu** 

Her takım kendi senaryosu için en az **4 ölçülebilir KPI** tanımlamalıdır: 

|**KPI Adı**|**Kategori**|**Hesaplama Formülü**|**Hedef**<br>**Eşik**|**Veri Kaynağı (HSD**<br>**Ekranı)**|
|---|---|---|---|---|
|`[Örn: Kritik Görev Koruma`|Operasyonel|`(Zamanında Korunan Kritik Görev / Toplam`|`≥ %95`|Yeniden Dengeleme|
|`Oranı]`||`Kritik Görev) × 100`||Özeti|
|`[Örn: Kriz Karar Süresi]`|Süreç|`Karar Onay Zamanı - Kesinti Tespit`<br>`Zamanı`|`≤ 15`<br>`dk`|Olay / Onay Logu|
|`[Örn: Acil Maliyet Sapması]`|Finansal|`((Acil Plan Maliyeti - Baz Plan`<br>`Maliyeti) / Baz Plan) × 100`|`≤ %18`|Maliyet Karşılaştırma<br>Paneli|
|`[Örn: Otonom Karar İsabet /`<br>`Override Oranı]`|Yönetişim|`(İnsan Tarafından Değiştirilmeyen Öneri`<br>`/ Toplam Öneri) × 100`|`≥ %85`|Denetim İzi (Audit<br>Log)|



