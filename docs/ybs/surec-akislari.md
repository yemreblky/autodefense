# AUTODEFENSE Senaryo 3 — Süreç Akışları ve Ortak Karar Protokolü

Bu belge "kim, ne zaman, neye karar verir?" sorusunu yanıtlar. Kural tablosu ve eşikler `kural-kitabi.md` içindedir. Makam adları ve süreler yarışma verisinden (`escalation_rules`) okunur.

## 1. Mevcut Durum (As-Is) — Manuel Akış

```mermaid
flowchart LR
    A["Arka Hat: Gecikme Bildirimi"] --> B["Lojistik: Manuel Teyit (Darboğaz 1)"]
    B --> C["Saha Planlama: Excel Analizi (Darboğaz 2)"]
    C --> D["Birimler: Kaynak Pazarlığı (Darboğaz 3)"]
    D --> E["Üst Komuta: Manuel İmza (Darboğaz 4)"]
    E --> F["Ön Hat: Güncel Görev Planı"]
```

| Darboğaz | Ne oluyor? | Sonucu |
|---|---|---|
| 1. Manuel teyit | Gecikme telefon ve e-postayla doğrulanıyor | Ön hat geç haber alıyor |
| 2. Excel analizi | Yalnızca doğrudan bağlı görevlere bakılıyor | Önceki görev ve ortak ekip üzerinden yayılan etki gözden kaçıyor |
| 3. Kaynak pazarlığı | Her birim kendi görevini savunuyor | Stok, önceliğe göre değil pazarlığa göre dağılıyor |
| 4. Manuel imza | Her karar aynı üst makamı bekliyor | Küçük kararlar büyük kararların önünü tıkıyor |

*As-Is akışı senaryodan çıkarılmış takım varsayımıdır; sahada süre ölçümü yapılmadı, bu yüzden süre yazılmadı.*

## 2. Hedef Durum (To-Be) — Sistem Önerir, Kararı İnsan Verir

```mermaid
flowchart TD
    A["Arka Hat: Gecikme veya eksik teslimat girilir"] --> B["Sistem: Etkilenen görevleri hesaplar"]
    B --> C["Sistem: Plan A, B ve C'yi hazırlar, birini önerir"]
    C --> D{"Sistem: Onay seviyesi kaç?"}
    D -- "0" --> E["Otomatik izleme, onay yok"]
    D -- "1" --> F["Saha Planlama Sorumlusu"]
    D -- "2" --> G["Operasyon & Lojistik Koordinasyon Merkezi"]
    D -- "3" --> H["1. adım: Koordinasyon Merkezi uygun görüş verir"]
    H --> I["2. adım: Üst Komuta / Kriz Masası onaylar"]
    F --> J{"Karar"}
    G --> J
    I --> J
    J -- "Onay veya revizyon" --> K["Karar kaydı ve PDF rapor"]
    J -- "Ret, gerekçeyle" --> C
    K --> L["Ön Hat: Güncel görev planı uygulanır"]
    K -- "Koşul değişirse onay düşer" --> B
```

Seviye 3'te iki adım aynı ekranda sırayla yürür. Ret her iki adımda da verilebilir.

### Darboğazlar nasıl çözülüyor?

| Eski darboğaz | Yeni süreç |
|---|---|
| Manuel teyit | Gecikme tek ekrana girilir, sonuç hemen yeniden hesaplanır |
| Excel analizi | Zincirleme etki malzeme, önceki görev ve ortak ekip üzerinden hesaplanır |
| Kaynak pazarlığı | Stok dağılımı yazılı öncelik sırasına uyar: `STRATEGIC > HIGH > NORMAL > DEFERRABLE` |
| Manuel imza | Karar, seviyesine uygun makama gider; yalnızca Seviye 3 Kriz Masası'na çıkar |

## 3. Kriz Eskalasyon Akışı

Onay seviyesi iki değerin **yüksek olanıdır:** krizin seviyesi ve seçilen plan uygulandıktan sonra kalan seviye.

| Seviye | Ne zaman? | Kim karar verir? | Süre hedefi | Onay adımı | Kar Fırtınası örneği |
|:-:|---|---|:-:|:-:|---|
| **0** | Sapma yok | Otomatik izleme | – | Yok | Sakin gün |
| **1** | Yalnızca `NORMAL` veya `DEFERRABLE` görev, tolerans içinde | Saha Planlama Sorumlusu | 30 dk | 1 | Tıbbi setlerin %80'i geldi |
| **2** | `STRATEGIC` veya `HIGH` görev etkileniyor, kaynak kaydırılıyor ya da hava ikmali var | Operasyon & Lojistik Koordinasyon Merkezi | 15 dk | 1 | Yakıt 4 saat gecikti |
| **3** | Stratejik tolerans aşımı, yapılamayan zorunlu görev, bütçe aşımı, büyük zarar veya geçersiz plan | Üst Komuta / Kriz Masası | 10 dk | **2** | Ana kriz: yakıt 10 saat gecikti |

Tablo özettir. Kuralların tamamı `kural-kitabi.md` bölüm 1'dedir.

**Seviye 3'te neden iki adım var?** Yarışmanın yetki şablonu en üst seviyede çift onay ister (`docs/kaynak/ybs-surec-ve-yetki-sablonu.md`, bölüm 2). İlk adımın Koordinasyon Merkezi olması takım kararıdır.

**Süre aşılırsa:** Karar bir üst makama bildirilir; Seviye 3'te zaten en üst makamdadır. Bu adım **süreç kuralıdır, yazılım otomatik devretmez.** Yazılım süreyi ölçer ve kararın süresinde verilip verilmediğini kaydeder.

## 4. Arka Hat – Ön Hat Ortak Karar Protokolü

| Adım | Arka hat (lojistik) | Sistem | Ön hat (operasyon) | Onay makamı |
|---|---|---|---|---|
| 1. Bildirim | Gecikmeyi, gelen oranı ve yedek stoğu bildirir | Girdiyi kontrol eder | Ekip durumunu bildirir | – |
| 2. Etki | – | Etkilenen görevleri, zararı ve seviyeyi gösterir | Etkilenen görevleri doğrular | Haberdar olur |
| 3. Plan | Stok ve uçuş imkânını doğrular | Üç planı ve önerisini sunar | Ertelenen görevlerin uygunluğunu bildirir | Planları karşılaştırır |
| 4. Karar | – | Bedelleri tek tek gösterir, kararı kaydeder | – | Onaylar, revize eder veya reddeder |
| 5. Uygulama | Sevkiyatı ve stok kaydırmayı yapar | PDF raporu hazırlar | Yeni takvimi uygular | – |
| 6. Yeni gelişme | Değişikliği bildirir | Onayı düşürür, yeniden hesaplar | Değişikliği bildirir | Yeniden karar verir |

**Ortak kural:** Hiçbir birim stok, ekip veya görev saatini onaysız değiştirmez.

## 5. Karar Türleri

| Karar | Anlamı | Gerekçe |
|---|---|:-:|
| **Onay** | Önerilen plan kabul edildi | İsteğe bağlı |
| **Revizyon** | Önerilenden farklı bir plan onaylandı | **Zorunlu** |
| **Ret** | Plan onaylanmadı, yeniden değerlendirme istendi | **Zorunlu** |

**Bedel kabulü:** Yetkili, planın bedellerini tek tek işaretlemeden onay veremez. En fazla üç bedel türü vardır:

1. Stratejik görevin eksik malzemeyle yürümesi
2. Sınırı aşan veya yapılamayan görev
3. Ek harcama

**Onayın düşmesi:** Gecikme, gelen oran, yedek, ekip, uçuş izni veya karar saati değişirse eski onay yeni duruma taşınmaz. Ekran yeniden onay ister.

## 6. Sistem Kesintisinde Ne Olur?

| Durum | Davranış |
|---|---|
| Sayfa yenilendi | Son ayarlar ve tamamlanmış onay geri gelir, planlar yeniden hesaplanır |
| Onay yarıda kaldı | Kaydedilmez, baştan alınır |
| Yeni koşullar hesaplanamadı | Son geçerli sonuç "güncel değil" uyarısıyla kalır, onay kilitlenir |
| Ekran tamamen kapandı | Önceden indirilen PDF'in ilk sayfasındaki acil durum kartı kullanılır |

## 7. Yazılımda Olan ve Olmayan

- **Yazılımda var:** Seviye ve makam hesabı, bedel kabulü, Seviye 3'te iki adım, ret ve revizyon gerekçesi, onayın düşmesi, süre ölçümü, PDF rapor.
- **Yazılımda yok:** Kullanıcı girişi ve dijital imza. Demo tek bilgisayarda çalışır; iki adımın farklı kişilerce verildiğini **süreç** sağlar, yazılım kimlik doğrulamaz. Makamlara otomatik mesaj da gönderilmez.
