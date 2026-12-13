# AUTODEFENSE Senaryo 3: Son Ana Plan (v3)

**Çalışma:** Cumartesi 13.30 – Pazar 09.30. Sonraki 2,5 saat (kod dondurma 11.00, teslim 12.00) prova ve teslim içindir.
**Hedef:** Arka hattaki gecikmenin ön hattaki görevlere etkisini hesaplayan, üç planı kıyaslayan ve doğru onay makamını anında gösteren tek ekran.

## 1. Bu sürümde ne değişti?

### v2'den korunanlar
Plan sonrası eskalasyon seviyesi, hava ikmali ayrıntısı, sonuçta KPI özeti, kaydırıcıda 100 ms gecikme (debounce), canlı bütçe sınırı ve 11.00'de hazır statik link.

### Düzeltilen hatalar

| # | v2'deki sorun | Sonucu ne olurdu? | Düzeltme |
|---|---|---|---|
| 1 | Kurallarda `MEDIUM` / `LOW`, veride `NORMAL` / `DEFERRABLE` yazıyor | MSN-06, 07 ve 08 için kural bulunamaz, motor çöker | Verideki adlar kullanıldı |
| 2 | SLA 15 / 30 / 60 dk, veride 10 / 15 / 30 dk; makam adları da farklı | Ekran, yarışma verisiyle çelişir | Makam ve SLA doğrudan senaryo verisinden okunuyor |
| 3 | Seviye 2 yalnızca HIGH görev toleransı *aşınca* tetikleniyor | 4 saatlik gecikme Seviye 1 görünür, 4 → 5 saat demosu bozulur | Veri kuralı: HIGH görev *etkilenince* veya kaynak kaydırılınca Seviye 2 |
| 4 | Yapılamayan HIGH görev için Seviye 3 vaat ediliyor ama kural yalnızca STRATEGIC diyor | MSN-03 yapılamazken Kriz Masası çağrılmaz | Ayrı kural: iptal edilemeyen görev yapılamıyorsa Seviye 3 |
| 5 | `minKapsamOrani` verideki `min_partial_units` ile aynı işi yapıyor | İki kaynak çelişebilir | Yalnızca veri esas alınıyor |
| 6 | What-If girdisi yalnızca gecikme, oran ve bütçe içeriyor | Tampon stok, ekip veya hava ikmali sorusu denenemez | Her alanı değiştirebilen tek biçim (bölüm 3) |
| 7 | Gece uykusu çizelgeden kalkmış | 24 saat uykusuz ekip sunum yapar | 3'er saatlik nöbetleşe uyku geri kondu |
| 8 | Bileşim sayısı ~3.500 yazıyor | – | Ölçülen: en fazla 6.144 bileşim, yaklaşık 50 ms |

### Uç testlerde ortaya çıkan ve kurala bağlanan boşluklar

| Boşluk | Kural |
|---|---|
| MSN-08'in kısmi alt sınırı 0. Motor, görevi "0 malzemeyle yürütüp" cezadan kaçabiliyordu | Alt sınır 0 ise kısmi kapsam yok: ya tam ya iptal |
| Yalnızca maliyete bakınca motor, 5.000 $'lık eğitim görevi için stratejik görevleri %80'e kısıyordu | Stratejik ve HIGH kısıntısı, maliyetten önce değerlendirilir |
| Öncül görev hiç yapılamazsa bağlı görev yine de başlıyordu | Öncülsüz görev başlayamaz (`ONCUL_YOK`) |
| 36 saatlik ufku aşan görevler | `UFUK_DISI` sayılır, iptal cezası yazılır |
| Geçerli plan çıkmayan durumlar (ör. TEST-3A) | En iyisi "en az zararlı" etiketiyle önerilir, karar insana kalır |
| Bütçe veya maliyet 0 olunca KPI'da sıfıra bölme | Ekranda "–" gösterilir |
| 0,29 × 100 bilgisayarda 28,999 çıkıyor | Yuvarlama payı eklendi |

## 2. Görev dağılımı

| Kişi | Ana sorumluluk | Teslim edeceği | Yedeği |
|---|---|---|---|
| **Furkan** | Karar motoru | Yayılım, Plan A/B/C, maliyet, eskalasyon, KPI, testler | Yunus |
| **Yunus** | Canlı arayüz | What-If paneli, plan kıyaslama, Gantt, onay ekranı | Furkan |
| **Yasir** | YBS ve sunum | Kural tabloları, `kurallar.json`, süreç akışları, KPI'lar, slaytlar, video | Furkan |

## 3. Mimari ve sözleşme

React + TypeScript (Vite). Motor tarayıcıda çalışır; sunucu, veritabanı ve giriş ekranı yok.

```
senaryo verisi ────┐
kurallar.json ─────┼─> hesapla(veri, kurallar, degisiklikler) ─> Sonuc ─> ekran
What-If panelleri ─┘
```

1. Motor, React'tan bağımsız saf bir fonksiyondur.
2. Eskalasyon koşulları, plan izinleri ve zarar eşikleri `kurallar.json`'dan; makam, SLA ve bütçe sınırı senaryo verisinden okunur.
3. **Plan seçim sırası motorun kodundadır**, JSON'da değildir. Jüriye aksini söylemeyin.

**What-If girdisi**, hazır testlerin `changes` biçimiyle aynıdır. Kaydırıcı, test düğmesi ve uç senaryo aynı yoldan geçer:

```ts
type Degisiklikler = Record<string, number | boolean>;
// { "SUP-HUB-1.delay_hours": 18, "local_buffer_inventory.SUP-HUB-1": 14,
//   "max_rebalancing_budget_usd": 60000, "TEAM-ALPHA.max_concurrent_missions": 0, "karar_saati": 5,
//   "kurum_dayanma_gucu_usd": 917754, "TEAM-BRAVO.ready_hour": 14 }   son üçü veride yoktur, isteğe bağlıdır
```

**Sonuç** (tam tipler: `motor/referans-motor.ts`)

```ts
type GorevDurumu = {
  id: string; oncelik: string; baslangic: number | null; gecikme: number; toleransAsimi: number;
  birim: number; kapsamOrani: number;
  kapsam: "TAM" | "KISMI" | "IPTAL" | "STOK_YOK" | "ONCUL_YOK" | "EKIP_YOK" | "UFUK_DISI";
  etki: "YOK" | "DOGRUDAN" | "ZINCIRLEME" | "IKISI";
  renk: "yesil" | "sari" | "kirmizi"; nedenler: string[];
};
type Eskalasyon = { seviye: 0 | 1 | 2 | 3; kuralId: string; tetiklenenler: string[]; makam: string; slaDk: number; neden: string };
type Plan = {
  id: "A" | "B" | "C"; uygulanabilir: boolean; gecerli: boolean; ihlaller: string[]; gorevler: GorevDurumu[];
  havaIkmalleri: { hub: string; birim: number; varisSaati: number; maliyet: number }[];
  ekHarcama: number; cezaMaliyeti: number; toplamMaliyet: number; toplamGecikme: number;
  korunanStratejik: number; kaydirmaSayisi: number; planSonrasiEskalasyon: Eskalasyon;
  uyarilar: string[];                // bütçe aşımı, müdahale etmemekten pahalı plan
  yikici: boolean;                   // planla kalan zarar yıkıcı düzeyde
};
type Sonuc = {
  hatalar: string[];                 // doluysa veri geçersizdir, diğer alanlar gelmez
  mudahalesizEtki: GorevDurumu[]; mudahalesizMaliyet: number; mudahalesizYikici: boolean; planlar: Plan[];
  onerilen: "A" | "B" | "C"; oneriTuru: "GECERLI" | "EN_AZ_ZARARLI";
  krizEskalasyonu: Eskalasyon;       // hiçbir şey yapılmazsa
  eskalasyon: Eskalasyon;            // onay makamı: kriz ile plan sonrasından yüksek olanı
  kpi: { stratejikKorumaOrani: number | null; zincirlemeKontrolOrani: number | null;
         butceKullanimOrani: number | null; maliyetAzaltmaOrani: number | null };
  denenenBilesim: number;
  aramaTuru: "TAM" | "SINIRLI";      // SINIRLI: sonuç en iyi olmayabilir
};
```

**Gerekçe metni:** `motor/gerekce.ts` içindeki `planGerekcesi(sonuc, planId)`, planın neden önerildiğini veya önerilmediğini 3–5 cümleyle döner. Veri hatalıysa tek cümle gelir.

**Ek özellikler:** Karar motorunu yalnızca çağırırlar; kural veya seçim sırası eklemezler. Ekranda `src/ekran/` klasöründeki Analiz, AcilGorevFormu ve Kararlar dosyaları kullanır.

| İşlev | Dosya | Cevapladığı soru |
|---|---|---|
| `vakit` | `motor/analiz.ts` | Hava ikmali kararı en geç kaçta verilmeli? Kaç saat gecikmeye kadar geçerli plan var? |
| `belirsizlik` | `motor/analiz.ts` | Gecikme bir aralıktaysa her plan kaç durumda geçerli? Olasılık değildir |
| `gorevEkle`, `planFarki` | `motor/acil-gorev.ts` | Yeni görev çıkarsa plan nasıl değişir, hangi görevler etkilenir? |
| `kararOlustur`, `kararKpi` | `motor/karar-kaydi.ts` | Kim, ne sürede, hangi planı seçti? Karar süresi ve kabul oranı |

İlk ikisi motoru onlarca kez çalıştırır (sunum senaryosunda yaklaşık 2, en ağır sahnede 13 saniye); arayüzde arka planda çalıştırılmalı (`src/ekran/analiz-isci.ts`).

**Hata durumu:** `hatalar` doluysa yalnızca o gösterilir. Bilinmeyen alan `BILINMEYEN_DEGISIKLIK`, bozuk kural dosyası `KURAL_HATASI`, yanlış türde hava ikmali değeri `GECERSIZ_DEGER` döner.

## 4. Karar motoru

1. **Stok zamanı:** Tampon 0. saatte; hava ikmali `karar saati + hazırlık süresi`nde; ana sevkiyat `plan + gecikme` saatinde gelir.
2. **Başlama saati:** Planlanan saat, stokun yettiği saat, ekibin boşaldığı saat ve öncülün bitişinden en geç olanı. Ekip, isteğe bağlı `ready_hour` saatinden (görev yerine varış, varsayılan 0) önce iş alamaz.
3. **Stok sırası:** Müdahalesiz durumda takvim sırası, planlarda öncelik sırası.
4. **Ekip sırası:** A ve B planlarında ekip, bekleyen görev yerine hazır olanı öne alabilir.
5. **Seçim sırası:** Korunan stratejik görev → stratejik aşım saati → tolerans ihlali → stratejik kısıntı → yıkıcı zarar → HIGH kısıntısı → toplam maliyet → daha az müdahale.
   HIGH görev; stratejik görevi korumak, tolerans ihlalini azaltmak veya zararı yıkıcı olmaktan çıkarmak için kısmi yürütülebilir. Yalnızca para tasarrufu için kısılmaz.
6. **Artan malzeme:** Plan kurulduktan sonra kimsenin kullanmadığı birimler, kısmi yürüyen stratejik göreve eklenir. Hiçbir görevin başlama saati değişmez.

| Plan | İzin verilen hamleler |
|---|---|
| **A – Kritik görev koruma** | Stok/ekip kaydırma, kısmi kapsam, erteleme, uygun görevi iptal. Hava ikmali yok. |
| **B – Hızlı ikmal** | A'daki hamleler + en az bir hava ikmali. |
| **C – Zaman kaydırma** | Yalnızca öteleme. Bir görev toleransı aşar veya yapılamazsa geçersizdir. |

| Seviye | Koşul | Makam | SLA |
|---|---|---|---|
| **0** | Sapma yok | Otomatik izleme | – |
| **1** | Yalnızca NORMAL / DEFERRABLE görev etkileniyor | Saha Planlama Sorumlusu | 30 dk |
| **2** | STRATEGIC / HIGH görev etkileniyor, kaynak kaydırılıyor, hava ikmali gerekiyor veya düşük öncelikli görev toleransı aşıyor | Operasyon & Lojistik Koordinasyon Merkezi | 15 dk |
| **3** | Stratejik tolerans aşılıyor, iptal edilemeyen görev yapılamıyor, ek harcama sınırı geçiyor, kalan zarar eşiğe ulaşıyor veya plan geçerli değil | Üst Komuta / Kriz Masası | 10 dk |

## 5. Genişletilmiş veri setleri

| Dosya | İçerik |
|---|---|
| `veriler/senaryo-3-entegre-verisi.json` | Yarışmanın verisi, değiştirilmedi |
| `veriler/kurallar.json` | Düzeltilmiş kurallar |
| `veriler/senaryo-3-sunum.json` | Takımın sunum senaryosu: 10 görev, 4 depo, 11 sahne. Akış ve kaynaklar `docs/sunum-senaryosu.md` dosyasında |
| `veriler/uc-senaryolar.json` | 31 uç senaryo: değişiklik, beklenen ve ölçülen sonuç |
| `veriler/senaryo-3-genisletilmis.json` | 10 görevli takım seti: ekipler arası bağımlılık ve üç hava ikmali |
| `veriler/hatali-veri-testleri.json` | 14 bozuk girdi ve beklenen hata kodu |
| `veriler/duyarlilik-hub1.csv` | HUB-1 için 407 nokta: 0–36 saat × %0–100 teslimat |
| `motor/referans-motor.ts`, `motor/dogrula.ts` | Sonuçları üreten motor ve sınama betiği |

Genişletilmiş setteki MSN-09, MSN-10 ve HUB-2 hava ikmali değerleri **bizim varsayımımızdır**; yarışma verisi gibi sunulmamalı.

**Sınama sonucu:** 5 referans değer, 31 uç senaryo, 14 hatalı veri, 407 tarama noktası ve 1.000 rastgele girdi geçti. Uç senaryo beklentileri önce elle yazıldı; 31'in 30'u ilk seferde tuttu. UC-07'de elle yazılan beklenti yanlıştı ve düzeltildi. Ölçek testleriyle birlikte yaklaşık 80 saniye sürer (Node 24 ve üzeri):

```powershell
npm test
```

### Referans değerler

| Durum | Müdahalesiz | Plan B | Sonuç |
|---|---:|---:|---|
| Başlangıç (10 sa, %75) | 296.000 $ | 75.500 $ | Geçerli |
| HUB-1 16 sa | 551.000 $ | 115.700 $ | En az zararlı: MSN-04 +9 sa |
| TEST-3A (18 sa) | 636.000 $ | 129.900 $ | En az zararlı: MSN-04 +11 sa |
| TEST-3B (%50) | 322.500 $ | 75.500 $ | Geçerli |
| TEST-3C (12 + 10 sa) | 436.200 $ | 105.700 $ | Geçerli, iki hava ikmali |

### Uç senaryolar

"Seviye": müdahalesiz kriz → plan sonrası. "Korunan": toleransı içinde yürüyen stratejik görev.

| ID | Durum | Seviye | Öneri | Korunan | Önerilen planın maliyeti |
|---|---|:-:|---|:-:|---:|
| UC-01 | Sapma yok | 0 → 0 | C, geçerli | 2/2 | 0 $ |
| UC-02 | HUB-1 gecikme 4 sa, teslimat %100 | 2 → 2 | C, geçerli | 2/2 | 48.500 $ |
| UC-03 | HUB-1 gecikme 5 sa, teslimat %100 | 3 → 2 | B, geçerli | 2/2 | 68.000 $ |
| UC-04 | HUB-1 gecikme 4 sa, teslimat %75 | 2 → 2 | A, geçerli | 2/2 | 53.500 $ |
| UC-05 | HUB-1 gecikme 24 sa | 3 → 3 | B, en az zararlı | 2/2 | 171.500 $ |
| UC-06 | HUB-1 gecikme 36 sa | 3 → 3 | B, en az zararlı | 2/2 | 133.000 $ |
| UC-07 | Üç ikmal noktası 24 sa gecikmeli | 3 → 3 | B, en az zararlı | 2/2 | 360.500 $ |
| UC-08 | HUB-1 teslimat %0 | 3 → 3 | B, en az zararlı | 2/2 | 133.000 $ |
| UC-09 | HUB-3 teslimat %50, diğerleri tam | 1 → 1 | A, geçerli | 2/2 | 0 $ |
| UC-10 | HUB-3 teslimat %49, diğerleri tam | 1 → 1 | A, geçerli | 2/2 | 20.000 $ |
| UC-11 | HUB-2 teslimat %0, diğerleri tam | 3 → 3 | A, en az zararlı | 2/2 | 85.000 $ |
| UC-12 | Bütün teslimatlar %0 | 3 → 3 | B, en az zararlı | 2/2 | 248.000 $ |
| UC-13 | Ondalık yuvarlama: HUB-3 %29, tampon 41 | 1 → 1 | A, geçerli | 2/2 | 0 $ |
| UC-14 | HUB-1 tampon 14 | 3 → 2 | B, geçerli | 2/2 | 75.500 $ |
| UC-15 | HUB-1 tampon 13 | 3 → 3 | B, en az zararlı | 1/2 | 195.000 $ |
| UC-16 | HUB-1 tampon 25 | 3 → 2 | B, geçerli | 2/2 | 75.500 $ |
| UC-17 | Bütün tamponlar 0 | 3 → 3 | B, en az zararlı | 1/2 | 195.000 $ |
| UC-18 | HUB-1 hava ikmali kapalı | 3 → 3 | A, en az zararlı | 0/2 | 296.000 $ |
| UC-19 | HUB-1 hava ikmali 8 saatte gelir | 3 → 2 | B, geçerli | 2/2 | 103.500 $ |
| UC-20 | HUB-1 hava ikmali 9 saatte gelir | 3 → 3 | B, en az zararlı | 1/2 | 129.500 $ |
| UC-21 | HUB-1 hava ikmali kapasitesi 28 | 3 → 3 | B, en az zararlı | 1/2 | 195.000 $ |
| UC-22 | Karar 5. saatte veriliyor | 3 → 2 | B, geçerli | 2/2 | 103.500 $ |
| UC-23 | Karar 6. saatte veriliyor | 3 → 3 | B, en az zararlı | 1/2 | 129.500 $ |
| UC-24 | Hava ikmali 75.000 $ | 3 → 2 | B, geçerli | 2/2 | 108.500 $ |
| UC-25 | Hava ikmali 75.001 $ | 3 → 3 | B, geçerli | 2/2 | 108.501 $ |
| UC-26 | Bütçe sınırı %20 düşük (60.000 $) + TEST-3C | 3 → 3 | B, geçerli | 2/2 | 105.700 $ |
| UC-27 | Bütçe sınırı 0 $ | 3 → 3 | B, geçerli | 2/2 | 75.500 $ |
| UC-28 | TEAM-ALPHA kullanılamıyor | 3 → 3 | B, en az zararlı | 1/2 | 308.000 $ |
| UC-29 | TEAM-BRAVO aynı anda 2 görev yapabiliyor | 3 → 2 | B, geçerli | 2/2 | 75.500 $ |
| UC-30 | MSN-02 süresi 12 sa, ikmal tam | 2 → 3 | A, en az zararlı | 2/2 | 77.500 $ |
| UC-31 | En kötü durum | 3 → 3 | A, en az zararlı | 0/2 | 609.000 $ |

### Sınırların özeti

| Parametre | Güvenli | Bir adım ötesi |
|---|---|---|
| HUB-1 gecikmesi, müdahalesiz (teslimat %100) | 4 saat: Plan C yeter | 5 saat: Seviye 3, Plan B |
| HUB-1 gecikmesi, Plan B ile (teslimat %75) | 12 saat: tüm görevler tolerans içinde | 13 saat: MSN-04 toleransı aşar |
| HUB-1 tampon stoku | 14 birim: iki stratejik görev korunur | 13 birim: yalnızca biri |
| Hava ikmali varışı | 8. saat | 9. saat: MSN-01 kaybedilir |
| Karar saati | 5. saat | 6. saat: MSN-01 kaybedilir |
| Ek harcama | 75.000 $ | 75.001 $: plan sonrası da Seviye 3 |

**Jüri sorabilir:** Müdahalesiz maliyet gecikmeyle hep artmıyor. Teslimat %100 iken 25 saatte 911.600 $, 36 saatte 445.000 $ çıkıyor. Nedeni, ufka sığmayan görevlere saatlik gecikme cezası yerine daha düşük kalan iptal cezasının yazılması. Bu yüzden motor önce stratejik korumaya, sonra maliyete bakar.

### Ölçek testleri: en küçük olaydan şirketi batırabilecek olaya

`veriler/olcek-senaryolari.json` (12 olay) ve `motor/olcek-testi.ts`. Sayılar varsayımdır, yarışma verisi değildir.

| Olay | Öneri | Müdahalesiz | Plan | Uyarı |
|---|---|---|---|---|
| 1 saat gecikme, tampon karşılıyor | C, Seviye 0 | 0 $ | 0 $ | – |
| Başlangıç krizi, paralar 1.000 kat | B, Seviye 3 | 296 milyon $ | 75,5 milyon $ | – |
| Hava ikmali 50 milyon $ | B, Seviye 3 | 296.000 $ | 50.033.500 $ | Müdahale etmemekten 49.737.500 $ pahalı |
| Tek görevin iptali 1 milyar $, çözüm yok | A, en az zararlı, Seviye 3 | 1.000.265.000 $ | 1.000.265.000 $ | – |
| Stok, ikmal ve ekip tamamen yok | A, en az zararlı, Seviye 3 | 614.000 $ | 614.000 $ | – |

- Büyük olaylarda bütün bileşimler denenemez. Motor, plan başına 50.000 bileşimi aşınca sınırlı aramaya geçer ve `aramaTuru: "SINIRLI"` yazar; sonuç en iyi olmayabilir, ekranda belirtilmeli.
- Bütçeyi aşan veya müdahale etmemekten pahalı plan `uyarilar` alanında yazar, ekranda kırmızı gösterilmeli.
- **Açık karar:** Seçim sırası stratejik görevi paradan önce tutar. Bu yüzden 50 milyon $'lık çözüm uyarıyla birlikte hâlâ önerilir.

## 6. Takımın onaylaması gereken kararlar

17.00'ye kadar kesinleşmeli. Motor şu an öneri sütununa göre çalışıyor.

| # | Soru | Uygulanan öneri |
|---|---|---|
| 1 | 75.000 $ sınırı cezaları kapsıyor mu? | Hayır, yalnızca ek harcama. Aksi halde 75.500 $'lık Plan B sınırı aşar |
| 2 | Bütçe aşan plan yasak mı? | Hayır; gösterilir ve Seviye 3 onayı ister |
| 3 | HIGH görev toleransını çok aşarsa (ör. +17 sa) plan sonrası seviye? | **Karar:** Görevin etkilenmesi Seviye 2'dir. Ama HIGH toleransını aşınca plan geçersiz olur ve ESK-3F ile Seviye 3 onaylar |
| 4 | TEST-3B'de "08 iptal, 04 ertelenir" bekleniyor | Plan B iptali gereksiz kılıyor; Plan A'da 04'e stok yetmiyor. **Karar:** Plan B önerisi korunur, fark sunumda açıklanır |
| 5 | Kısmi kapsamın bedeli | Veride yok, ceza uydurulmuyor; kapsam yüzdesi gösteriliyor |
| 6 | Ekip kaybında görev başka ekibe geçebilir mi? | Veride yetkinlik bilgisi yok; hayır. Kriz Masası'na taşınır |

**Bilinen sınırlar**
- Kısmi kapsam en düşük miktarla planlanır. Kimsenin kullanmadığı malzeme sonra yalnızca stratejik göreve eklenir; diğer görevlerde ara değer denenmez.
- Kararın alındığı saat yalnızca hava ikmalinin varışını kaydırır.
- Plan başına 50.000 bileşim aşılınca arama sınırlıdır. Canlı demoda 8 görevli yarışma verisini kullanın.

## 7. Kalan akış (Cumartesi 20.00 – Pazar 12.00)

16 saat var; kod 11.00'de donuyor. Resmî kontroller: 23.30–01.00 ve 09.00–11.00 mentör turları, 12.00 teslim.

| Saat | Furkan | Yunus | Yasir | Çıkış ölçütü |
|---|---|---|---|---|
| **20.00–21.30** | Ek özellikler: vakit, belirsizlik, acil görev, karar kaydı (hazır) | Repoyu al; üst bant, veri seçici, üç plan kartı | Süreç akışlarını tamamla | `surec-akislari.md` repoda |
| **21.30–23.00** | Yunus'un ekranını motora bağlamasına destek; ek özellikleri anlatma çalışması | Kaydırıcılar, sahne düğmeleri, görev tablosu | Slayt iskeleti (en çok 10) | Ana kriz Yunus'un ekranında 143.488 $ → 52.165 $ |
| **23.00–23.30** | Birleştir, testleri çalıştır | Birleştirme hataları | Kural–ekran eşleşmesi | `main` çalışıyor |
| **23.30–01.00** | 2. mentör turu: motor | 2. mentör turu: demo | 2. mentör turu: süreç ve kurallar | **CP2** |
| **01.00–04.00** | Mentör düzeltmeleri, jüri sorularına hazırlık | Gerekçe, uyarılar, onay ve karar kaydı | **Uyku** | Karar ekranda nedeniyle görünüyor |
| **04.00–07.30** | **Uyku** | 05.00'te **uyku** (08.30'a kadar) | Slaytlar, kaynak doğrulama, README | Slayt taslağı tamam |
| **07.30–09.00** | 11 sahneyi asıl ekranda dene, statik bağlantı | 08.30'da uyan, görsel son dokunuş | KPI sayılarını ekranla eşle | **09.00'da yeni özellik durur** |
| **09.00–11.00** | 3. mentör turu, hata düzeltme, 2 prova | Aynı | Aynı | Demo iki kez hatasız |

**Sonrası:** **11.00 kod dondurma** → 11.00–11.30 yedek video (90–120 sn) → 11.30–11.50 son prova → **11.50 teslim**.

**Ekran kararı:** Verildi. Asıl ekran `src/`, gerçek motora bağlandı ve bütün sahneler denendi. `demo/` yedek kalır. Yeni özellik eklenmez; kurum dayanma gücü girişi yalnızca `demo/` ekranında kalır. Vakit, belirsizlik ve acil görev kapalı "Gelişmiş" bölümündedir.

**Geride kalırsak çıkarma sırası:** bağımlılık grafiği → Gantt yerine saatli tablo → karar kaydının dışa aktarımı.
**Dokunulmayacaklar:** üç plan kıyaslaması, çift eskalasyon, karar gerekçesi, TEST-3A/B/C.

## 8. Ekran ve KPI'lar

- **Üst:** kriz seviyesi → plan sonrası seviye, tetikleyen kural, makam, SLA
- **Sol:** her ikmal noktası için gecikme ve oran; bütçe sınırı; TEST-3A/B/C ve sıfırlama. "Gelişmiş" altında tampon stok, hava ikmali, ekip ve karar saati
- **Orta:** görevler (renk, kapsam yüzdesi, neden) ve Gantt
- **Alt:** A/B/C kıyaslaması, "geçerli" veya "en az zararlı" etiketi, gerekçe, "Onayla" ve "Revize et"

**İnsan onayı sınırı:** Sistem hesaplar, önerir ve makamı belirler. Kaydırma, erteleme, iptal ve harcama onaysız uygulanmaz. Revizyonda ve rette gerekçe zorunludur. Seviye 3'te iki adımlı onay gerekir: Koordinasyon Merkezi uygun görüş verir, Kriz Masası onaylar. Koşul değişince onay düşer (13 Aralık, `motor/onay.ts`).

| KPI | Formül | Hedef | Başlangıçta Plan B |
|---|---|---|---|
| Stratejik görev koruma | Tolerans içindeki stratejik / toplam stratejik | %100 | %100 (müdahalesiz %0) |
| Zincirleme etki kontrolü | (Müdahalesiz etkilenen − planda etkilenen) / müdahalesiz etkilenen | ≥ %60 | %71 (7 → 2 görev) |
| Ek bütçe kullanımı | Ek harcama / yürürlükteki sınır | ≤ %100 | %56 |
| Maliyet azaltma | (Müdahalesiz − plan) / müdahalesiz | ≥ %50 | %74 |
| Karar süresi | Onay zamanı − tespit zamanı | Seviye SLA'sı | Karar kaydından |
| Plan kabul oranı | Revizyonsuz onay / toplam karar | ≥ %85 | Karar kaydından |

"Etkilenen", geciken veya yapılamayan görevdir. Kısmi kapsam ayrıca gösterilir: Plan B'de MSN-01 %80, MSN-02 %84 kapsamla yürür. TEST-3A'da zincirleme etki kontrolü %57'de kalır ve hedefi tutmaz; bunu gizlemeyin.

## 9. Sunum

| Süre | Konuşan | İçerik |
|---|---|---|
| 0.00–1.30 | Yasir | Kriz, As-Is darboğazı, To-Be |
| 1.30–2.30 | Furkan | Motor ve `kurallar.json` bağlantısı |
| 2.30–6.00 | Yunus (demo), Furkan (açıklama) | Başlangıç → 4'ten 5 saate geçiş → TEST-3B → TEST-3C + bütçe 60.000 $ |
| 6.00–7.00 | Yasir | KPI'lar ve iş etkisi |

**Sunum senaryosu:** Demo için `docs/sunum-senaryosu.md` akışı önerilir. Yarışma verisi de ekrandan seçilebilir kalmalı. Takım onayı bekliyor.

**Demo notu (yarışma verisi):** 4 → 5 saat geçişinde HUB-1 teslimatını önce %100 yapın. %75'te 4 saat için Plan C değil, Plan A önerilir.

**Herkesin cevaplaması gereken sorular**
1. **Neden Plan A değil?** Tampon 15 birim, en küçük stratejik ihtiyaç 20. Hava ikmali olmadan iki görev de kurtulmuyor.
2. **MSN-03'ün stoku zamanında geldiği halde neden gecikiyor?** Ekibi BRAVO, geciken MSN-02'de.
3. **Sistem neyi kendi başına yapamaz?** Kaydırma, erteleme, iptal ve harcama; hepsi onay ister.
4. **Bu eşik nerede?** Seviye koşulları `kurallar.json`'da; makam, SLA ve 75.000 $ senaryo verisinde.
5. **Kısmi kapsamın bedeli nedir?** Veride yok; ceza uydurmadık, kapsam yüzdesini gösteriyoruz.
6. **Hiçbir plan işe yaramazsa?** Sistem en az zararlıyı etiketleyip Kriz Masası'na taşır (UC-18, UC-31).

## 10. Çalışma düzeni

- `main` her zaman çalışır kalır. Herkes kendi klasöründe çalışır, küçük ve sık birleştirir.
- Sözleşme ve `kurallar.json` 17.00'den sonra yalnızca üçünüzün haberi olarak değişir; her değişiklikten sonra `dogrula.ts` çalıştırılır.
- 20.00, 23.30, 04.00 ve 08.30'da 10 dakikalık durum kontrolü yapılır.
- Referans motor yapay zekâ ile yazıldı. Furkan satır satır anlatabilmeden projeye alınmamalı.

## 11. Gerçek ölçek ve yıkıcı zarar

**Durum:** 12 Aralık'ta Furkan onayladı. Motor tarafı **kodlandı ve sınandı**; ekran durumu aşağıdaki tabloda. Bölüm 4'teki kurallar geçerli kalır, bunlar üzerine eklenir.

**İlke:** Yarışma verisi değişmez ve başlangıç ekranı olarak kalır. Tutarlar örnektir; eşikler ayarlanabilir olur. Kaynağı olmayan her sayı "varsayım" etiketi taşır.

### Kurallar ve durumları

| # | Kural | Ayrıntı | Motor | Ekran |
|---|---|---|---|---|
| 1 | **Zarar eşiği** | Kalan zarar 1.000.000 $ ve üzeriyse, öncelik ne olursa olsun Seviye 3 (ESK-3D). 10.000.000 $ ve üzeriyse ayrıca `yikici` işareti. Eşikler `kurallar.json`'da | Var | Var |
| 2 | **Kurum dayanma gücü** | İsteğe bağlı `kurum_dayanma_gucu_usd`. Kalan zarar buna ulaşırsa Seviye 3 (ESK-3E) ve `yikici` işareti. Girilmezse kural çalışmaz | Var | Yalnızca `demo/` |
| 3 | **Orantısız harcama uyarısı** | Plan müdahale etmemekten pahalıysa `uyarilar` alanına yazılır. Plan yasaklanmaz | Var | Var |
| 4 | **Veri ve kural kontrolü** | Geçersiz sayı, boş makam, bilinmeyen alan ve bozuk `kurallar.json` reddedilir | Var | Hata kodu görünüyor |
| 5 | **Çok görev** | Bileşim 50.000'i aşınca sınırlı arama, `aramaTuru: "SINIRLI"` | Var | Var |
| 6 | **Geçersiz plan** | ESK-3F: geçerli olmayan planda plan sonrası Seviye 3 | Var | Seviye görünüyor |
| 7 | **Gerekçe metni** | `motor/gerekce.ts` | Var | Var |

- **Kalan zarar:** Gecikme ve iptal cezalarının toplamı (`cezaMaliyeti`). Ek harcama dahil değildir, onun sınırı ayrıdır.
- 1 ve 2, hem müdahalesiz krize hem plan sonrasına uygulanır.
- Yıkıcı zarar seçim sırasında stratejik ölçütlerden sonra, HIGH kısıntısından önce gelir (bölüm 4). Stratejik görev bu gerekçeyle kısılmaz.
- Başlangıç krizi bu kurallarla değişmedi. Uç senaryolardan yalnızca UC-05, UC-07 ve UC-30'un plan sonrası seviyesi ESK-3F ile değişti.

### Testler

`npm test` yedi betiği sırayla çalıştırır:

| Betik | Neyi sınar? |
|---|---|
| `dogrula.ts` | Referans değerler, 31 uç senaryo, hatalı veri, tarama, rastgele girdi |
| `olcek-testi.ts` | 12 ölçek olayı, 1–250 görev, sınırlı arama, bozuk veri |
| `gercekci-test.ts` | Gerçekçi fiyatlı sette 36 olay ve şirkete etkisi; `docs/veri-seti.md` dosyasını yazar |
| `kural-testi.ts` | Zarar eşikleri, dayanma gücü, boş makam, bilinmeyen alan, bozuk kurallar |
| `gerekce-testi.ts` | Gerekçe metinlerinin verilerle uyumu |
| `sunum-testi.ts` | Sunum senaryosunun formülleri, sahneleri ve sınırları |
| `ozellik-testi.ts` | Vakit, belirsizlik, acil görev ve karar kaydı |

Gerçekçi set (`senaryo-3-gercekci.json`) yarışma verisi değildir; sözleşme bedelleri ve bazı oranlar varsayımdır.

### Bilinen sınırlar

- **Dayanma gücü ek harcamayı saymaz.** Güç 70.000 $ iken 75.500 $'lık Plan B yıkıcı sayılmaz, çünkü cezası 33.500 $. `mali-etki.ts` ise toplam maliyete bakar; ikisi aynı ekranda çelişebilir.
- **Yıkıcı plan `GECERLI` olabilir.** Geçerlilik tolerans ve yapılabilirliğe bakar. Ekranda `yikici` öne çıkarılmalı.
- **Zarar yıkıcı düzeyin altına inmiyorsa HIGH kısılmaz.** 510 milyon $'lık zarar kısmen azaltılabilse bile motor bunu yapmaz.
- **Sınırlı arama her zaman en iyiyi bulmaz.** 8–11 görevli 540 yapay senaryonun 521'inde tam aramayla aynı sonucu verdi, 1'inde bir stratejik görev eksik korundu (zarar eşiğinden önceki sürümde ölçüldü).
- **Yol süresi ayrıca hesaplanmaz.** Ekibin ilk varış saati girilebilir (`ready_hour`); görevler arası geçiş görev süresinin içinde varsayılır.
- **Çok büyük setler yavaştır:** 500 görev yaklaşık 5, 1.000 görev 24 saniye (aynı sürümde ölçüldü).

### Emsale dayanan takım kararları

Mentörler kararı takıma bıraktı. 12 Aralık'ta Furkan onayladı; Yunus ve Yasir'e bildirilecek.

| Karar | Gerekçe | Ölçülen etki |
|---|---|---|
| Stratejik görev, verideki asgari miktarla zamanında yürüyorsa %100 yapılmak için HIGH görev feda edilmez | Üst öncelik öne geçer, alttaki yalnızca gerektiği kadar etkilenir | 143 HUB-1 durumunun 8'inde fark eder. Önce %100 denseydi 8'inde de bir HIGH görev kaybedilir, plan geçersiz olurdu |
| Yıkıcı zarar, stratejik görev korumasının önüne geçmez | Üst öncelik her zaman öndedir; büyük zararı zaten Seviye 3 onaylar | Seçim sırası değişmedi |
| **ESK-3F:** Geçerli olmayan planı her zaman Seviye 3 onaylar | Çözülemeyen çakışma üst mercie taşınır | Plan sonrası seviye TEST-3A, UC-05, UC-07 ve UC-30'da 2'den 3'e çıktı. Onay makamı yalnızca UC-30'da değişti |

**Emsal:** [15 CFR 700.14](https://www.law.cornell.edu/cfr/text/15/700.14), ABD savunma siparişlerinde öncelik kuralı. Üretim siparişleri içindir ve bizi bağlamaz; benzetme olarak kullanıyoruz.

**Zayıf nokta:** Birinci karar, `min_partial_units` değerinin görevin asgari şartı olduğu varsayımına dayanır. Gereken miktar %100 sayılırsa aynı emsal tersine işler.

### Dayanaklar

| Konu | Değer | Kaynak |
|---|---|---|
| Zarar şiddeti | 1–10 milyon $ "kritik", 10 milyon $ ve üzeri "felaket" | MIL-STD-882E, [aktaran makale](https://arxiv.org/pdf/1501.00820). Sistem güvenliği standardıdır, benzetme olarak kullanılır |
| Askeri uçuş | C-130J saati 10.281–11.053 $ (2025) | [ABD Savunma Bakanlığı](https://comptroller.defense.gov/Portals/45/documents/rates/fy2025/2025_b_c.pdf) |
| ABD satın alma eşikleri | 15.000 $ ve 350.000 $ | [FAR](https://www.federalregister.gov/documents/2025/08/27/2025-16412/federal-acquisition-regulation-inflation-adjustment-of-acquisition-related-thresholds), [CRS](https://www.congress.gov/crs_external_products/IF/PDF/IF13123/IF13123.1.pdf) |
| Türkiye doğrudan temin (22/d, 2026) | Büyükşehir 1.021.827 TL, diğer 340.391 TL | [KİK](https://dosyalar.kik.gov.tr/yardim/dokumanlar/2026_Esik_Degerler_Parasal_Limitler_Karsilastirma.pdf) |
| Yıkıcı örnek | Ericsson, 2000: tek kaynağa bağımlılık, aylarca aksayan üretim | [MIT Sloan](https://sloanreview.mit.edu/article/managing-risk-to-avoid-supplychain-breakdown) |

Sayılar arama özetlerinden alındı; slayta girmeden önce kaynağın kendisinden doğrulanmalı. Görevlerin saatlik cezaları için gerçek kaynak bulunamadı.

**Jüriye:** "Her koşulda doğru karar verir" demeyin. "Sınırlarını biliyor, zarar büyüdüğünde kararı üst makama taşıyor" deyin.
