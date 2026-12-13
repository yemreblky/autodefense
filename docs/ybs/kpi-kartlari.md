# AUTODEFENSE Senaryo 3 — Operasyonel ve Yönetsel KPI Kartları

## 1. KPI Kartları

### KPI-1: Stratejik Görev Koruma Oranı
- **Tanım:** Stratejik görevlerin (`MSN-01`, `MSN-02`) maksimum gecikme toleransı içinde yürütülme oranı.
- **Formül:** `(Tolerans içindeki stratejik görev / Toplam stratejik görev) × 100`
- **Hedef:** `%100`
- **Sorumlu:** Üst Komuta / Kriz Masası ve Operasyon & Lojistik Koordinasyon Merkezi
- **Veri Kaynağı:** Karar motoru (`Sonuc.kpi.stratejikKorumaOrani`)
- **Hedef Tutmazsa Ne Yapılır:** `ESK-3A`, `ESK-3B` veya `ESK-3F` ile Seviye 3 tetiklenir; sistem en az zararlı planı etiketleyerek acil ikmal veya görev öncelik kararı için Kriz Masası'na sunar.

### KPI-2: Zincirleme Etki Kontrol Oranı
- **Tanım:** Müdahalesiz durumda geciken veya yapılamayan görevlerin önerilen planla azaltılma oranı.
- **Formül:** `((Müdahalesiz etkilenen − Planda etkilenen) / Müdahalesiz etkilenen) × 100`
- **Hedef:** `≥ %60`
- **Sorumlu:** Operasyon & Lojistik Koordinasyon Merkezi
- **Veri Kaynağı:** Karar motoru (`Sonuc.kpi.zincirlemeKontrolOrani`)
- **Hedef Tutmazsa Ne Yapılır:** Etkilenen görevlerin darboğaz nedeni (stok, ortak ekip veya öncül görev) ekranda incelenir; ek bütçe veya kapasite artışı için Seviye 2/3 değerlendirmesi açılır.

### KPI-3: Ek Bütçe Kullanım Oranı
- **Tanım:** Acil hava ikmali ek harcamasının yürürlükteki yeniden dengeleme bütçe sınırına (varsayılan 75.000 $) oranı.
- **Formül:** `(Ek harcama / Yürürlükteki bütçe sınırı) × 100` *(Sınır 0 ise "–" gösterilir)*
- **Hedef:** `≤ %100`
- **Sorumlu:** Operasyon & Lojistik Koordinasyon Merkezi (aşım durumunda Üst Komuta / Kriz Masası)
- **Veri Kaynağı:** Karar motoru (`Sonuc.kpi.butceKullanimOrani`)
- **Hedef Tutmazsa Ne Yapılır:** Sınır aşıldığında `ESK-3C` tetiklenir; plan yasaklanmaz ancak Seviye 3 (Kriz Masası) onayına taşınır.

### KPI-4: Maliyet Azaltma Oranı
- **Tanım:** Önerilen planın toplam maliyetinin müdahalesiz kriz maliyetine göre sağladığı tasarruf oranı.
- **Formül:** `((Müdahalesiz maliyet − Plan maliyeti) / Müdahalesiz maliyet) × 100` *(Müdahalesiz maliyet 0 ise "–" gösterilir)*
- **Hedef:** `≥ %50`
- **Sorumlu:** Operasyon & Lojistik Koordinasyon Merkezi
- **Veri Kaynağı:** Karar motoru (`Sonuc.kpi.maliyetAzaltmaOrani`)
- **Hedef Tutmazsa Ne Yapılır:** Yüksek ceza veya zorunlu hava ikmali nedeniyle tasarruf %50 altında kalıyorsa, maliyet–stratejik koruma takası gerekçesiyle onay ekranında sunulur.

### KPI-5: Karar Süresi
- **Tanım:** Kriz tespiti ile yetkili makamın kararı (onay, revizyon veya ret) arasında geçen süre.
- **Formül:** `Karar zamanı − Tespit zamanı`
- **Hedef:** Tetiklenen seviyenin SLA'sı (`Seviye 1 ≤ 30 dk`, `Seviye 2 ≤ 15 dk`, `Seviye 3 ≤ 10 dk`)
- **Sorumlu:** İlgili seviyedeki onay makamı
- **Veri Kaynağı:** Arayüz karar kaydı *(artık ekranda canlı olarak ölçülüyor)*
- **Hedef Tutmazsa Ne Yapılır:** Süreç tasarımındaki takım önerisi gereği karar bir üst makama bildirilir. Bu bir süreç kuralıdır; yazılım kararı otomatik devretmez, yalnızca süreyi ölçer ve aşımı kaydeder.

### KPI-6: Plan Kabul Oranı (Karar Kalitesi)
- **Tanım:** Önerilen planların yönetici tarafından revizyonsuz onaylanma oranı.
- **Formül:** `(Revizyonsuz onay sayısı / Toplam karar sayısı) × 100` *(Revizyon ve ret toplam karara dahildir, kabul sayılmaz)*
- **Hedef:** `≥ %85`
- **Sorumlu:** YBS Süreç Sahibi ve Karar Motoru Ekibi
- **Veri Kaynağı:** Arayüz karar kaydı *(artık ekranda canlı olarak ölçülüyor)*
- **Hedef Tutmazsa Ne Yapılır:** Revizyon ve ret gerekçeleri incelenir; tekrarlayan sapmalarda `kurallar.json` eşikleri veya motor öncelikleri takımca güncellenir.

---

## 2. Motordan Alınan Senaryo Bazlı KPI Değerleri

Başlangıç, TEST-3A, TEST-3B ve TEST-3C'de önerilen plan **Plan B**, kriz eskalasyonu **Seviye 3**'tür; Kar Fırtınası ana krizi de böyledir. Plan sonrası eskalasyon Başlangıç, TEST-3B, TEST-3C ve Kar Fırtınası'nda **Seviye 2**; TEST-3A'da ise plan geçersiz ("en az zararlı") olduğundan `ESK-3F` ile **Seviye 3**'tür.

| Senaryo | Plan Durumu | Seviye (Kriz → Plan) | Stratejik Koruma (Hedef: %100) | Zincirleme Kontrol (Hedef: ≥ %60) | Bütçe Kullanımı (Hedef: ≤ %100) | Maliyet Azaltma (Hedef: ≥ %50) | Müdahalesiz | Önerilen Plan |
|---|---|:-:|---:|---:|---:|---:|---:|---:|
| **Başlangıç** (10 sa, %75) | Geçerli | 3 → 2 | %100 | %71 | %56 | %74 | 296.000 $ | 75.500 $ |
| **TEST-3A** (HUB-1: 18 sa) | En az zararlı | **3 → 3** | %100 | **%57** *(hedef altı)* | %56 | %80 | 636.000 $ | 129.900 $ |
| **TEST-3B** (HUB-1: %50) | Geçerli | 3 → 2 | %100 | %71 | %56 | %77 | 322.500 $ | 75.500 $ |
| **TEST-3C** (12 + 10 sa) | Geçerli | 3 → 2 | %100 | %63 | %88 | %76 | 436.200 $ | 105.700 $ |
| **Kar Fırtınası** *(sunum senaryosu; 10 sa, %90, 50 bidon yedek)* | Geçerli | 3 → 2 | %100 | %80 | %61 | %64 | 143.488 $ | 52.165 $ |

*Notlar:*
- Karar Süresi (KPI-5) ve Plan Kabul Oranı (KPI-6) onay ve revizyon işlemleri üzerinden ekranda canlı olarak ölçülmektedir.
- Kısmi kapsam ekranda ayrıca gösterilir: artan malzemenin kısmi yürüyen stratejik göreve eklenmesiyle Başlangıç Plan B'de `MSN-01` **%80**, `MSN-02` **%84** kapsamla yürür (maliyetler ve KPI değerleri değişmemiştir).

---

## 3. Jüri İçin Şeffaflık Notları

### TEST-3A'da Hedef Altı Kalan Zincirleme Etki Kontrolü (%57)
TEST-3A'da 18 saatlik ağır gecikme nedeniyle zincirleme etki kontrolü %57'de kalarak %60 hedefinin altında gerçekleşir; sistem bu sapmayı gizlemeden şeffaf biçimde raporlar. Bu senaryoda stratejik görevler korunmasına karşın `MSN-04` 11 saat gecikir, toleransını 6 saat aşar; plan "en az zararlı" (geçersiz) etiketlenir ve `ESK-3F` ile Seviye 3 (Üst Komuta / Kriz Masası) onayına taşınır.

### Maliyet Azaltma KPI'sının Sınırı
HUB-1 gecikmesi 25 saati geçtiğinde (ör. %100 teslimatta 25 saatte 911.600 $, 36 saatte 445.000 $) müdahalesiz maliyet düşebilmektedir. Nedeni, 36 saatlik planlama ufkuna sığmayan görevlere yüksek saatlik gecikme cezası yerine daha düşük kalan iptal cezasının yazılmasıdır; bu nedenle motor maliyetten önce stratejik görev korumasına bakar.
