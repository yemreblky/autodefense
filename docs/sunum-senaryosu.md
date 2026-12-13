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

| Süre | Yapılacak | Ekranda | Söylenecek |
|---|---|---|---|
| 0.00 | **SAHNE-1** | Seviye 0, zarar 0 $ | "Sakin bir gün. Sistem yalnızca izliyor." |
| 0.20 | Yakıt gecikmesini 0'dan 10'a kaydır | Etkilenen görev 0 → 1 → 3 → 5 → 6 → 8 → 10 | "Tek depo gecikiyor. 4 saatte ertelemek yetiyor; 5. saatte Kriz Masası devreye giriyor." |
| 1.00 | **Başlangıca dön** (ana kriz) | 143.488 $ → 52.165 $, Plan B | "C beklemek, yetmiyor. A eldeki yakıtla hastaneyi kurtarıyor. B radarı da kurtarıyor: 10 etkilenen görev 2'ye iniyor." |
| 1.40 | **SAHNE-4** | Plan A önerilir, 26.675 $ | "Her krize helikopter göndermiyor. Burada stok kaydırmak yetiyor." |
| 2.10 | **SAHNE-7** | Ek harcama 91.567 $, Seviye 3 | "Üç depo birden. Sınır aşılıyor; plan yasaklanmıyor, üst makama çıkıyor." |
| 2.40 | **SAHNE-8** | Korunan stratejik 1/2, en az zararlı | "Aynı kriz, aynı uçuş, yalnızca karar 9. saate kaldı. Artık radar kurtarılamıyor." |
| 3.10 | **SAHNE-10** | 10,2 milyon $, yıkıcı | "Her şey çökünce çözüm uydurmuyor, kararı Kriz Masası'na bırakıyor." |

**Yedekte:** SAHNE-2 (Seviye 1), SAHNE-3 (Plan C), SAHNE-5 (16 saat), SAHNE-6 (%50 teslimat), SAHNE-9 (uçuş yok), SAHNE-11 (Bravo karda).

Kitapçığın üç zorunlu testi: 4'ten 16 saate (SAHNE-3 → SAHNE-5), %100'den %50'ye (SAHNE-6), tolerans aşılınca Seviye 3 (4'ten 5 saate kaydırma).

**Nasıl gösterilir?** Ekrandaki öncesi/sonrası şeridi, hazır bir kriz seçilince onu başlangıç alır.

| Test | Yapılacak | Müdahalesiz zarar | Öneri | Onay seviyesi |
|---|---|---|---|:-:|
| 4 saatten 16 saate | "Yakıt 4 saat gecikti" krizini seç, gecikmeyi 16'ya çek | 14.275 $ → 257.569 $ | C → B | 2 → 3 |
| %100'den %50'ye | Ana krizde gelen malzemeyi %100 yap, "Bunu başlangıç yap"a bas, %50'ye indir | 131.251 $ → 7.769.881 $ | B → B | 3 → 3 |
| 6 saatten 18 saate (jüri örneği) | Ana krizde gecikmeyi 6 yap, "Bunu başlangıç yap"a bas, 18'e çek | 61.333 $ → 310.608 $ | B → B, en az zararlı | 3 → 3 |

**%50 testinde:** Plan B iki durumda da 52.165 $ tutar. Değişen, müdahale edilmezse oluşacak zarar ve yapılamayan görev sayısıdır (0 → 7). Etkilenen sayısı 10'dan 9'a iner, ama bu iyileşme değildir: yapılamayan görevler ekibi meşgul etmediği için eğitim zamanında yürür.

## Bütün sahneler

| Sahne | Durum | Seviye | Öneri | Müdahalesiz | Plan |
|---|---|:-:|---|---:|---:|
| Ana kriz | 10 saat, %90 | 3 → 2 | B | 143.488 $ | 52.165 $ |
| 1 | Sapma yok | 0 → 0 | C | 0 $ | 0 $ |
| 2 | Tıbbi setlerin %80'i | 1 → 1 | A | 93.000 $ | 0 $ |
| 3 | Yakıt 4 saat | 2 → 2 | C | 14.275 $ | 14.275 $ |
| 4 | Yakıt 4 saat, %80 | 3 → 2 | A | 1.192.275 $ | 26.675 $ |
| 5 | Yakıt 16 saat | 3 → 2 | B | 268.828 $ | 86.337 $ |
| 6 | Yakıt 10 saat, %50 | 3 → 2 | B | 7.769.881 $ | 52.165 $ |
| 7 | Üç depo birden | 3 → 3 | B, bütçe aşımı | 154.963 $ | 100.288 $ |
| 8 | Karar 9. saatte | 3 → 3 | B, en az zararlı | 143.488 $ | 116.591 $ |
| 9 | Uçuş yok | 3 → 3 | A, en az zararlı | 143.488 $ | 72.982 $ |
| 10 | Tam çöküş | 3 → 3 | A, en az zararlı, yıkıcı | 10.236.200 $ | 10.236.200 $ |
| 11 | Yakıt geldi, Bravo 14. saatte varıyor | 3 → 3 | A, en az zararlı | 66.927 $ | 66.927 $ |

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
