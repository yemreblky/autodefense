# AUTODEFENSE Senaryo 3 — İş Kuralları ve Yetki Kitabı

Bu belge, Furkan'ın güncel `veriler/kurallar.json` dosyası, `veriler/senaryo-3-entegre-verisi.json` ve `PLAN.md` ile birebir uyumlu karar kurallarını tanımlar.

**Kaynak Ayrımı:**
- **Eskalasyon koşulları, plan izinleri ve zarar eşikleri:** `veriler/kurallar.json`
- **Seviye 1–3 onay makamları, karar süreleri (SLA) ve varsayılan ek harcama sınırı (75.000 $):** `veriler/senaryo-3-entegre-verisi.json` (`escalation_rules` ve `max_rebalancing_budget_usd`)
- **Plan seçim sırası:** `motor/referans-motor.ts` (motor kodundadır, `kurallar.json`'da değildir)
- **Seviye 0 (`ESK-0`):** Yarışma verisinde yoktur; sapmasız durum için `kurallar.json` ve `PLAN.md` ile tanımlıdır.
- **Takım kuralları (`ESK-3D`, `ESK-3E`, `ESK-3F`):** 1.000.000 $ / 10.000.000 $ zarar eşikleri (MIL-STD-882E benzetmesi), isteğe bağlı kurum dayanma gücü ve geçersiz plan kuralı (`ESK-3F`) takımca belirlenmiştir.
- **Şablon uyarlaması:** YBS şablonundaki Seviye 0–2 ve 50.000 / 250.000 $ eşikleri Senaryo 1 içindir; bu sistemde Seviye 0–3 ve 75.000 $ geçerlidir.

---

## 1. Eskalasyon ve Yetki Matrisi

Sistem **Kriz Eskalasyonu** (müdahalesiz durum) ve **Plan Sonrası Eskalasyon** (önerilen plan) hesaplar; nihaî onay makamı bu ikisinden seviyesi yüksek olanıdır. Yetkili önerilenden farklı bir plan seçerse hesap **seçilen** plana göre yapılır. `ESK-3D` ve `ESK-3E` hem müdahalesiz krize hem plan sonrasına uygulanır. `ESK-3F` geçerli olmayan ("en az zararlı") her planı Seviye 3'e taşır.

**Kalan Zarar Tanımı:** `Kalan zarar = gecikme cezaları + iptal cezaları` (`cezaMaliyeti`). Hava ikmali harcaması kalan zarara dahil değildir; onun sınırı ayrıdır (75.000 $, `ESK-3C`).

| Kural ID | Seviye | Koşul Kodu | Tetikleme Koşulu | Onay Makamı | SLA | Örnek Senaryo (`PLAN.md` B.5) |
|---|:-:|---|---|---|:-:|---|
| **ESK-0** | 0 | `SAPMA_YOK` | Tüm görevler planlanan saatte ve tam kapsamda yürür. | Otomatik izleme | – | `UC-01` (0 → 0) |
| **ESK-1A** | 1 | `DUSUK_ONCELIK_ETKILENDI` | Yalnızca `NORMAL` veya `DEFERRABLE` görevler etkilenir. | Saha Planlama Sorumlusu | 30 dk | `UC-09` (1 → 1) |
| **ESK-2A** | 2 | `STRATEJIK_VEYA_HIGH_ETKILENDI` | `STRATEGIC` veya `HIGH` görev gecikir ya da kısmi kapsamda yürür. | Operasyon & Lojistik Koordinasyon Merkezi | 15 dk | `UC-02` (2 → 2) |
| **ESK-2B** | 2 | `KAYNAK_KAYDIRMA` | Görevler arasında stok veya ekip kaydırılır. | Operasyon & Lojistik Koordinasyon Merkezi | 15 dk | `UC-05` (3 → 3, Plan B en az zararlı, 171.500 $; `ESK-2B` plan sonrasında diğer kurallarla birlikte tetiklenir) |
| **ESK-2C** | 2 | `HAVA_IKMALI` | Acil hava ikmali harcaması yapılır. | Operasyon & Lojistik Koordinasyon Merkezi | 15 dk | `UC-03` (3 → 2; yalnızca plan sonrasında) |
| **ESK-2D** | 2 | `DUSUK_ONCELIK_TOLERANS_ASIMI` | `NORMAL` veya `DEFERRABLE` görev maksimum toleransını aşar. | Operasyon & Lojistik Koordinasyon Merkezi | 15 dk | `UC-07` (3 → 3, diğer kurallarla birlikte; yalnızca `UC-07` tetikler) |
| **ESK-3A** | 3 | `STRATEJIK_TOLERANS_ASIMI` | `STRATEGIC` görev maksimum gecikme toleransını aşar. | Üst Komuta / Kriz Masası | 10 dk | `UC-03` (3 → 2) |
| **ESK-3B** | 3 | `IPTAL_EDILEMEZ_YAPILAMIYOR` | `can_be_cancelled: false` olan bir görev yapılamaz. | Üst Komuta / Kriz Masası | 10 dk | `UC-08` (3 → 3) |
| **ESK-3C** | 3 | `EK_HARCAMA_SINIRI_ASILDI` | Planın ek harcaması yürürlükteki bütçe sınırını (varsayılan 75.000 $) aşar. | Üst Komuta / Kriz Masası | 10 dk | `UC-25` (3 → 3; yalnızca plan sonrasında) |
| **ESK-3D** *(Takım kuralı)* | 3 | `KALAN_ZARAR_KRITIK` | Görev önceliğinden bağımsız olarak kalan zarar ≥ 1.000.000 $. Kalan zarar ≥ 10.000.000 $ ise ayrıca `yikici` işareti atanır. | Üst Komuta / Kriz Masası | 10 dk | `UC-07` (krizde `ESK-3A` ile birlikte, müdahalesiz 1.054.000 $; 10 milyon $ eşiğine ulaşan UC yoktur) |
| **ESK-3E** *(Takım kuralı)* | 3 | `KURUM_DAYANMA_GUCU_ASILDI` | İsteğe bağlı `kurum_dayanma_gucu_usd` girilmişse ve kalan zarar bu değere ulaşırsa Seviye 3 ve `yikici` işareti atanır (girilmezse çalışmaz). | Üst Komuta / Kriz Masası | 10 dk | Başlangıç krizine `kurum_dayanma_gucu_usd = 200000` girilince `ESK-3A` ile birlikte tetiklenir |
| **ESK-3F** *(Takım kuralı)* | 3 | `PLAN_GECERSIZ` | Önerilen plan geçerli değilse ("en az zararlı" ise) planı her zaman Üst Komuta / Kriz Masası onaylar. | Üst Komuta / Kriz Masası | 10 dk | `UC-30` (2 → 3); ayrıca `UC-05`, `UC-07` ve `TEST-3A` plan sonrasında Seviye 3 olur |

**Çift Onay (Seviye 3):** Seviye 3'te karar iki adımda verilir: önce Operasyon & Lojistik Koordinasyon Merkezi uygun görüş verir, sonra Üst Komuta / Kriz Masası onaylar. Seviye 1 ve 2'de tek onay yeterlidir. *(Dayanak: `docs/kaynak/ybs-surec-ve-yetki-sablonu.md` bölüm 2, en üst seviyede "Çift onay ve kriz kayıt defteri". İlk adımın makamı takım kararıdır.)* Uygulandığı yer: `motor/onay.ts` (`CIFT_ONAY_SEVIYESI`) ve onay ekranı.

*Arayüz Durumu:* Yıkıcı zarar uyarısı (`yikici`) artık ekranda gösterilmektedir.

---

## 2. Görev Öncelik, Erteleme, İptal ve Kısmi Kapsam Tablosu

| Öncelik | Ertelenebilir mi? | İptal Edilebilir mi? | Kısmi Yürütülebilir mi? | Stok Verebilir mi? | Verideki Tolerans | Etkilendiğinde Onay Makamı |
|---|---|---|---|---|---|---|
| **STRATEGIC** | Yalnızca tolerans içinde (aşım: Seviye 3) | Hayır (`can_be_cancelled: false`) | Evet (`min_partial_units` ile: MSN-01 24/30, MSN-02 20/25); artan/kullanılmayan stok kısmi yürüyen stratejik göreve eklenir | Takım kararı: Stratejik görev verideki asgari miktarla zamanında yürüyorsa, %100 yapılmak için `HIGH` görev feda edilmez; motor stratejik görevi asgari miktara indirebilir *(ör. HUB-1 gecikmesiz ve %20 teslimatta)* | 2–3 saat | Tolerans içi: Seviye 2 / Aşım, yapılamama veya geçersiz plan: Seviye 3 |
| **HIGH** | Evet (tolerans aşımı planı geçersiz kılar ve `ESK-3F` ile Seviye 3'e taşır) | Hayır (motor iptal önermez; yapılamazsa `ESK-3B` ile Seviye 3) | Evet; stratejik görevi korumak, tolerans ihlalini azaltmak veya zararı yıkıcı olmaktan çıkarmak için kısılabilir (MSN-03/04 15/20, MSN-05 35/45). **Yalnızca para tasarrufu için kısılmaz.** | Stratejik görevi korumak, tolerans ihlalini azaltmak veya yıkıcı zararı önlemek için kısılabilir | 4–5 saat | Etkilenme: Seviye 2 / Tolerans aşımı (`ESK-3F`) veya yapılamama (`ESK-3B`): Seviye 3 |
| **NORMAL** | Evet | Evet (`can_be_cancelled: true`) | Evet (`min_partial_units` ile: MSN-06 10/15, MSN-07 25/35) | Evet (`STRATEGIC` ve `HIGH` lehine) | 8–10 saat | Tolerans içi: Seviye 1 / Tolerans aşımı: Seviye 2 (plan geçersizse Seviye 3) |
| **DEFERRABLE** | Evet | Evet (`can_be_cancelled: true`, ilk iptal adayı) | `min_partial_units > 0` ise; `MSN-08` için değer `0` olduğundan kısmi kapsam yok (ya tam ya iptal) | Evet (ilk kaynak havuzu) | 18 saat | Tolerans içi: Seviye 1 / Tolerans aşımı: Seviye 2 (plan geçersizse Seviye 3) |

**Kapsam, Artan Stok ve Seçim Kuralları:**
- **Artan malzeme kuralı:** Kimsenin kullanmadığı kalan malzeme, kısmi yürüyen stratejik göreve eklenir. Başlangıç krizinde Plan B'de bu kural sayesinde `MSN-01` **%80**, `MSN-02` **%84** kapsamla yürür.
- **Stratejik–HIGH denge kuralı (Takım kararı):** Stratejik görev, verideki asgari miktarla zamanında yürüyorsa %100 yapılmak için `HIGH` görev feda edilmez. *(Dayanak: `15 CFR 700.14` — ABD kuralı, bizi bağlamaz, benzetme olarak kullanıldı; ayrıntılar `PLAN.md` bölüm 11'de.)*
- Öncül görevi yapılamayan bağlı görev başlayamaz (`ONCUL_YOK`).
- 36 saatlik planlama ufkunu aşan görevler `UFUK_DISI` sayılır ve iptal cezası yazılır.
- Kısmi kapsamın ek para cezası yoktur; kapsam yüzdesi ekranda gösterilir.
- **Plan Seçim Sırası (motor kodunda):** `korunan stratejik görev > stratejik aşım > tolerans ihlali > stratejik kısıntı > yıkıcı zarar > HIGH kısıntısı > maliyet > daha az müdahale`.

---

## 3. Kaynak Kaydırma ve Plan Politikaları

- **Stok Sırası:** Müdahalesiz durumda takvim sırasıyla, planlarda öncelik sırasıyla (`STRATEGIC > HIGH > NORMAL > DEFERRABLE`) dağıtılır.
- **Ekip Kaydırma:** Plan A ve B'de ortak ekip, bekleyen görev yerine hazır olan görevi öne alabilir. Ekip, görev yerine varmadan iş alamaz. Görev başka bir ekibe devredilemez; ekip kapalıysa görev `EKIP_YOK` olur ve iptal edilemezse `ESK-3B` tetiklenir.
- **Ek Harcama Sınırı:** Varsayılan sınır 75.000 $'dır ve yalnızca acil hava ikmali harcamalarını kapsar. Sınırı aşan plan yasaklanmaz; `ESK-3C` ile Seviye 3 onayına taşınır.

| Plan | İzin Verilen Hamleler | Yasak Hamleler |
|---|---|---|
| **Plan A — Kritik Görev Koruma** | Stok/ekip kaydırma, kısmi kapsam, erteleme, uygun görevi iptal | Hava ikmali |
| **Plan B — Hızlı İkmal** | Plan A hamleleri + en az bir acil hava ikmali | Hava ikmalsiz çalışma |
| **Plan C — Zaman Kaydırma** | Yalnızca takvim öteleme | Hava ikmali, iptal, kısmi kapsam, ekip sırası değişikliği |

---

## 4. İnsan Onayı Sınırı (Human-in-the-Loop)

- **Sistemin Kendi Yaptığı İşler:** Sapma yayılımını hesaplama, Plan A/B/C üretme, maliyet/kalan zarar/KPI hesaplama, tetiklenen eskalasyon kuralını ve onay makamını belirleme.
- **İnsan Onayı Zorunlu İşler:** Stok veya ekip kaydırma, görev erteleme, görev iptali, kısmi kapsam uygulama ve acil hava ikmali harcaması. Sistem bu aksiyonları onaysız uygulamaz.
- **Geçerli Plan Çıkmayan Durumlar:** Hiçbir plan tüm kısıtları sağlamazsa sistem en iyi seçeneği **"en az zararlı"** etiketiyle önerir ve `ESK-3F` ile doğrudan Üst Komuta / Kriz Masası onayına taşır.
- **Karar Türleri:** **Onay** (önerilen plan kabul edildi), **Revizyon** (önerilenden farklı plan onaylandı, gerekçe zorunlu), **Ret** (plan onaylanmadı, yeniden değerlendirme istendi, gerekçe zorunlu).
- **Bedel Kabulü:** Yetkili, planın bedellerini tek tek kabul etmeden onay veremez. En fazla üç tür vardır: eksik malzemeyle yürüyen stratejik görev, sınırı aşan veya yapılamayan görev, ek harcama.
- **Onayın Düşmesi:** Koşullardan biri değişirse eski onay geçersiz olur, yeni duruma taşınmaz.
- **Kararda Kaydedilecek Bilgiler:** Tespit zamanı, karar zamanı, krizin kaçıncı saati olduğu, seçilen plan (A/B/C), karar türü (Onay/Revizyon/Ret), eskalasyon seviyesi, kural kimliği, onaylayan makam, Seviye 3'te uygun görüş veren makam, kabul edilen bedeller, revizyon ve rette zorunlu gerekçe metni.
- **Sınır:** Yazılımda kullanıcı girişi ve dijital imza yoktur; kararı veren kişinin kimliğini süreç güvence altına alır.

---

## 5. Sunum Senaryosu Varsayımı: 50 Bidon Yedek Yakıt

- Kar Fırtınası senaryosunda (`veriler/senaryo-3-sunum.json`) yakıt deposunda **50 bidon yedek** olduğu varsayılır. Bu **takım varsayımıdır**; yarışma verisi değildir ve yarışma verisini değiştirmez.
- Kurallar bu sayıya bağlı değildir. Yedek, ekrandaki çubukla değiştirilebilir ve sonuç yeniden hesaplanır.
- **Duyarlılık:** Sahra hastanesi en az 48 bidonla açılır. Yedek 47'ye inerse Plan A hastaneyi koruyamaz. Plan B, 36 bidona kadar iki stratejik görevi de korur.
