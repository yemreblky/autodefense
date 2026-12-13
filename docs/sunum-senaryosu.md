# Sunum senaryosu: Kar Fırtınası

Veri: `veriler/senaryo-3-sunum.json`. Sınama: `node motor/sunum-testi.ts`. **Yarışma verisi değildir;** yer ve görevler kurgudur.

## Hikâye

Kar fırtınası dağ geçidini kapatıyor. Yakıt konvoyu yolda kalıyor: **10 saat gecikme, yakıtın %90'ı geliyor.** Diğer üç depoda hiçbir sorun yok. Buna rağmen **10 görevin 10'u etkileniyor.**

Esin kaynağı gerçek: TAG Otoyolu 18 Ocak 2022 gecesi kardan kapandı, 1.780 araç ve 2.800 kişi kurtarıldı.

## Domino zinciri

```mermaid
flowchart LR
  Y["Yakıt 10 saat geç"] --> H["01 Sahra hastanesi +8"]
  Y --> R["02 Radar +6"]
  H -->|öncül| T["04 Yaralı tahliye +7"]
  R -->|öncül| T
  H -->|aynı ekip| S["05 Su arıtma +6"]
  T -->|aynı ekip| K["09 Köylere su ve tıbbi malzeme +1"]
  S -->|öncül| K
  R -->|aynı ekip| M["03 Haberleşme +5"]
  M -->|öncül| I["06 İHA keşfi +4"]
  I -->|öncül, aynı ekip| B["08 Sınır sensörleri +3"]
```

- **07 İkmal konvoyu** 7 saat gecikiyor, **10 Eğitim yedeği** hiç yapılamıyor. İkisi de yakıta bağlı.
- **İki zincir kesişiyor:** tahliye hem açık hastane hem çalışan radar ister. Köy dağıtımı hem tahliyeden dönen ekibi hem temiz suyu bekler.
- 03, 04, 06, 08 ve 09'un kendi deposu sorunsuz. Onları geciktiren yakıt değil, **bekledikleri görev ve ekip**.

## Ana krizin sonucu

| | Hiçbir şey yapılmazsa ve Plan C | Plan A | Plan B (önerilen) |
|---|---:|---:|---:|
| Maliyet | 143.488 $ | 72.982 $ | **52.165 $** (45.783 $ uçuş + 6.382 $ gecikme) |
| Etkilenen görev | 10/10 | 8/10 | **2/10** |
| Zamanında stratejik görev | 0/2 | 1/2 | **2/2** |
| Seviye | 3, Kriz Masası | 3, plan geçersiz | Plan sonrası 2 |

**Tek cümle:** "C beklemektir ve burada yetmez. A hastaneyi kurtarır, radarı kurtaramaz. B ikisini de kurtarır."

Plan A zararı yarıya indirir ama çözüm değildir: radar toleransını aştığı için kurallara göre geçersizdir. "Ara çözüm" deyin.

**Plan B'nin bedeli:** Hastane 96 saatlik yakıt yerine %97'siyle, yani yaklaşık 93 saatlik yakıtla; radar %75'iyle, yani 72 saatlik yakıtla açılıyor. Su arıtma 2, konvoy dolumu 8 saat gecikiyor.

## Canlı demo (yaklaşık 3,5 dakika)

Yedi dakikanın tamamı ve soru provası `juri-provasi.md` dosyasında. Demo, sunumun 2.30 – 6.00 arasıdır. Kitapçık en az 3 dakika ve en az 2 canlı değişiklik ister; aşağıda ikisi de var.

**Başlamadan önce:** `noron.html#yeni` adresini açın. Provadan kalan ayarları ve kararları siler, açılış ekranını getirir. Açılışı okumayın, doğrudan sağ oka basın. Süre, haritanın ilk göründüğü andan başlar.

### 1. Hikâye (0.00 – 1.10, yalnızca sağ ok)

| Süre | Ekranda | Söylenecek |
|---|---|---|
| 0.00 | Sakin bir gün, hepsi yeşil | "Dört depo, on görev. Her şey zamanında." |
| 0.08 | Geçit kapanır, 10/10, 143.488 $ | "Kar geçidi kapattı. Yalnızca yakıt deposu aksadı ama on görevin hepsi etkilendi." |
| 0.22 | Tahliyenin yolu parlak kalır | "Yaralı tahliyesi yakıt kullanmıyor. Yine de gecikiyor, çünkü hem hastaneyi hem radarı bekliyor." |
| 0.36 | Plan C, 143.488 $ | "Beklersek ikisi de sınırını aşıyor." |
| 0.43 | Plan A, 72.982 $ | "Eldeki yakıtı kaydırırsak hastane kurtuluyor, radar kurtulamıyor." |
| 0.51 | Plan B, 52.165 $, 2/10 | "Helikopterle ikisi de zamanında açılıyor." |
| 0.58 | Kararı insan verir | "Ama bedeli var: hastane yakıtın %97'siyle, radar %75'iyle çalışacak. Bunu sistem değil, insan kabul eder." |

### 2. Birinci değişiklik: helikopter uçamıyor (1.10 – 1.35)

| Yapılacak | Ekranda | Söylenecek |
|---|---|---|
| **Serbest moda geç**, **Helikopter uçabiliyor** işaretini kaldır | Öneri Plan B → Plan A | "Hava kapandı, helikopter uçamıyor. Öneri hemen değişti. Bu planla hastane kurtuluyor, radar kurtulamıyor." |

Helikopter işaretini geri koymaya gerek yok; sonraki adımda kriz seçilince kendiliğinden döner.

### 3. İkinci değişiklik: 4 saatten 16 saate (1.35 – 2.15)

| Yapılacak | Ekranda | Söylenecek |
|---|---|---|
| Kriz listesinden **Yakıt 4 saat gecikti** | 14.275 $, 3 görev, Plan C, onay Seviye 2 | "Gecikme 4 saatse helikopter istemiyor. Beklemek yetiyor, Koordinasyon Merkezi onaylıyor." |
| **Gecikme** çubuğunu 16 saate çek | 14.275 $ → 257.569 $, 3 → 10 görev, Plan C → Plan B, onay 2 → 3 | "16 saate çıkarıyorum. Zarar, öneri ve onay makamı aynı anda değişti. Artık karar Kriz Masası'nda." |

### 4. Karar (2.15 – 3.05)

| Yapılacak | Ekranda | Söylenecek |
|---|---|---|
| **Karar ver** sekmesi | Plan B 86.337 $, onay düğmesi kilitli | "Bedeller kabul edilmeden onay düğmesi açılmıyor." |
| Üç kutuyu tek tek işaretle | Eksik malzeme, yapılamayan konvoy dolumu, 45.783 $ uçuş | "Bu planda konvoy dolumu yapılamıyor. Sistem bunu saklamıyor, yetkiliye soruyor." |
| **Uygun görüş ver**, sonra **Plan B'yi onayla** | Plan B onaylandı, iki makam ve saat | "Seviye 3 olduğu için iki ayrı makam gerekiyor." |

### 5. Rapor (3.05 – 3.30)

| Yapılacak | Ekranda | Söylenecek |
|---|---|---|
| **Plan B raporu (PDF)** düğmesi, inen dosyayı aç | Onaylı acil durum kartı | "Sistem kapansa bile ekip bu kâğıtla devam eder." |

**Süre azalırsa:** Raporu atlayın, yalnızca düğmeyi gösterin. İki canlı değişikliği atlamayın, kitapçık bunları istiyor.

**Bir şey ters giderse:** Sayfayı yenileyin, kaldığı yerden açılır. Harita hiç açılmazsa sade görünüme geçin (adresten `noron.html` kısmını silin). O da olmazsa yedek videoyu oynatın.

**Yeniden başlamak için:** `#yeni` adresini yazın. `#acilis` de açılışı getirir ama eski ayarları silmez.

## Jüri koşul değiştirmek isterse

Üstteki şerit başlangıç ile yeni durumu yan yana gösterir. Hazır bir kriz seçilince başlangıç o kriz olur.

| Test | Yapılacak | Müdahalesiz zarar | Öneri | Onay seviyesi |
|---|---|---|---|:-:|
| 4 saatten 16 saate | "Yakıt 4 saat gecikti" krizini seç, gecikmeyi 16'ya çek | 14.275 $ → 257.569 $ | C → B | 2 → 3 |
| %100'den %50'ye | Ana krizde gelen malzemeyi %100 yap, "Bunu başlangıç yap"a bas, %50'ye indir | 131.251 $ → 7.769.881 $ | B → B | 3 → 3 |
| 6 saatten 18 saate (jüri örneği) | Ana krizde gecikmeyi 6 yap, "Bunu başlangıç yap"a bas, 18'e çek | 61.333 $ → 310.608 $ | B → B, en az zararlı | 3 → 3 |

**%50 testinde:** Plan B iki durumda da 52.165 $ tutar. Değişen, müdahale edilmezse oluşacak zarar ve yapılamayan görev sayısıdır (0 → 7). Etkilenen sayısı 10'dan 9'a iner, ama bu iyileşme değildir: yapılamayan görevler ekibi meşgul etmediği için eğitim zamanında yürür.

**Tolerans aşılınca Seviye 3:** "Yakıt 4 saat gecikti" krizinde gecikmeyi 5'e çekin, onay 2'den 3'e çıkar.

**Bütçe:** Ana krizde bütçeyi 40.000 $'a indirin. Plan yasaklanmaz; ek harcama kutusunda sınırın aşıldığı yazar, bütçe KPI'sı %114 olur.

**Vakit kalırsa gösterilecek üç kriz:**

- **Yakıt 4 saat geç, %80'i geldi:** Plan A önerilir, 26.675 $. "Her krize helikopter göndermiyor."
- **Onay gecikti: karar 9. saatte:** Korunan stratejik görev 1/2. "Aynı kriz, aynı uçuş, yalnızca karar geç kaldı. Artık radar kurtarılamıyor."
- **Tam çöküş:** 10,2 milyon $. "Çözüm uydurmuyor, kararı Kriz Masası'na bırakıyor."

## Bütün sahneler

| Sahne | Ekrandaki adı | Durum | Seviye | Öneri | Müdahalesiz | Plan |
|---|---|---|:-:|---|---:|---:|
| Ana kriz | Kar fırtınası: yakıt 10 saat geç | 10 saat, %90 | 3 → 2 | B | 143.488 $ | 52.165 $ |
| 1 | Sakin gün: her şey zamanında | Sapma yok | 0 → 0 | C | 0 $ | 0 $ |
| 2 | Tıbbi setlerin %80'i geldi | Tıbbi setlerin %80'i | 1 → 1 | A | 93.000 $ | 0 $ |
| 3 | Yakıt 4 saat gecikti | Yakıt 4 saat | 2 → 2 | C | 14.275 $ | 14.275 $ |
| 4 | Yakıt 4 saat geç, %80'i geldi: stok kaydırma yetiyor | Yakıt 4 saat, %80 | 3 → 2 | A | 1.192.275 $ | 26.675 $ |
| 5 | Fırtına büyüyor: 16 saat gecikme | Yakıt 16 saat | 3 → 2 | B | 268.828 $ | 86.337 $ |
| 6 | Yakıtın yarısı yolda kaldı (%50) | Yakıt 10 saat, %50 | 3 → 2 | B | 7.769.881 $ | 52.165 $ |
| 7 | Üç depo birden: yakıt, tıbbi set, batarya | Üç depo birden | 3 → 3 | B, bütçe aşımı | 154.963 $ | 100.288 $ |
| 8 | Onay gecikti: karar 9. saatte | Karar 9. saatte | 3 → 3 | B, en az zararlı | 143.488 $ | 116.591 $ |
| 9 | Fırtınada uçuş yok | Uçuş yok | 3 → 3 | A, en az zararlı | 143.488 $ | 72.982 $ |
| 10 | Tam çöküş: ikmal, yedek ve uçuş yok | Tam çöküş | 3 → 3 | A, en az zararlı, yıkıcı | 10.236.200 $ | 10.236.200 $ |
| 11 | Yakıt geldi ama Bravo ekibi karda kaldı | Yakıt geldi, Bravo 14. saatte varıyor | 3 → 3 | A, en az zararlı | 66.927 $ | 66.927 $ |

**SAHNE-9 ana krizin yedeğidir:** Helikopter uçamazsa Plan A hastaneyi yine kurtarır, radar kaybedilir.

**SAHNE-11 neden önemli?** Malzeme hazır ama ekip karda. 6 görev etkileniyor ve sebep stok değil, ekip. Radar açılmadığı için insan zinciri de etkileniyor: hastane açık, ama tahliye başlayamıyor. Hava ikmali fazladan para harcar ama bir stratejik görev bile kurtarmaz; sistem bu yüzden önermiyor. Söylenecek: "Her soruna aynı cevabı vermiyor. Eksik olan yakıt değil, ekip."

## Jüri ne sorabilir?

1. **Yakıt miktarı nereden geliyor?** FEMA formülü: kW başına saatte 0,07 galon. Hastane 50 kW ve 96 saat için 64 bidon.
2. **Maliyetler gerçek mi?** Helikopter saati kaynaklı. Sözleşme bedelleri ve boşluk kapatma oranı bizim varsayımımız.
3. **5 saatlik gecikmede plan neden zarardan pahalı?** Plan B 54.561 $, zarar 30.683 $. Üstelik Plan A geçerli ve 8.778 $. Yine de B öneriliyor, çünkü A'da hastane %78 yakıtla açılıyor. Kuralımızda stratejik göreve tam malzeme vermek paradan önce gelir. A ekranda seçilebilir durumda; kararı insan veriyor.
4. **SAHNE-4 ve 6'da zarar neden milyonlarca?** Yakıt yetmeyince iptal edilemeyen görevler yapılamıyor ve sözleşmenin %31'i zarar yazılıyor. Bu oranın %25'i varsayım.
5. **Kaç saat gecikmeye dayanır?** Plan B 16 saate kadar geçerli. 17. saatte su arıtma toleransını aşıyor ve karar Kriz Masası'nda kalıyor.
6. **Kar yoldaysa ekip de gidemez mi?** Gidemeyebilir. Ekibin varış saati girilebiliyor. Bravo 11. saate kadar varırsa ertelemek yetiyor, 12. saatte radar toleransını aşıyor ve karar Kriz Masası'na çıkıyor. Görevler arası yol süresi ayrıca hesaplanmıyor, görev süresinin içinde varsayılıyor.
7. **Hava ikmali kararı ne kadar bekleyebilir?** En geç 8. saat. 9. saatte radar toleransını aşıyor ve bir stratejik görev kaybediliyor.
8. **Yedek neden 50 bidon?** Bizim varsayımımız; kurallar sayıdan bağımsız çalışıyor. Hastane en az 48 bidonla açılır. Kaydırıcıyı 47'ye indirin: Plan A artık hastaneyi kurtaramaz. Plan B 36 bidona kadar iki stratejik görevi de korur.
9. **Plan A geçersizse neden gösteriliyor?** Karşılaştırma için. Helikopter yoksa en az zararlı seçenek odur (SAHNE-9). Ekranda geçersiz olduğu açıkça yazar.
10. **SAHNE-8'de Plan A daha ucuz, neden B?** İkisi de bir stratejik görev koruyor ama A'da radar sınırı 3 saat, B'de 1 saat aşıyor. Kuralımızda bu, paradan önce gelir.

## Sınırlar

- "Her koşulda en iyi kararı bulur" demeyin. 2.500 rastgele girdide çökme ve kural ihlali çıkmadı. Sınırlı arama kullanılan 120 örnekte sonuç tam aramayla aynıydı. Bu, her durum için kanıt değildir.
- Kaynakların okunma durumu veri dosyasındaki `kaynaklar.guven` alanında. "Arama özeti" yazanlar slayta girmeden önce kaynağından doğrulanmalı.
- Helikopterlerin kar fırtınasında uçabildiği varsayılıyor. Uçamazsa ne olacağını SAHNE-9 gösteriyor.
