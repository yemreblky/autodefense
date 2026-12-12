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
  H -->|aynı ekip| S["05 Su arıtma +6"]
  T -->|aynı ekip| K["09 Köylere tıbbi malzeme +1"]
  R -->|aynı ekip| M["03 Haberleşme +5"]
  M -->|öncül| I["06 İHA keşfi +4"]
  I -->|öncül, aynı ekip| B["08 Sınır sensörleri +3"]
```

- **07 İkmal konvoyu** 7 saat gecikiyor, **10 Eğitim yedeği** hiç yapılamıyor. İkisi de yakıta bağlı.
- 03, 04, 06, 08 ve 09'un kendi deposu sorunsuz. Onları geciktiren yakıt değil, **bekledikleri görev ve ekip**.

## Ana krizin sonucu

| | Hiçbir şey yapılmazsa | Plan B |
|---|---:|---:|
| Maliyet | 143.488 $ | **52.165 $** (45.783 $ uçuş + 6.382 $ gecikme) |
| Etkilenen görev | 10/10 | 2/10 |
| Zamanında stratejik görev | 0/2 | **2/2** |
| Seviye | 3, Kriz Masası | Plan sonrası 2 |

**Bedeli:** Hastane 96 saatlik yakıt yerine %81'iyle, yani yaklaşık 78 saatlik yakıtla; radar %75'iyle, yani 72 saatlik yakıtla açılıyor. Su arıtma 2, konvoy dolumu 8 saat gecikiyor.

## Canlı demo (yaklaşık 3,5 dakika)

| Süre | Yapılacak | Ekranda | Söylenecek |
|---|---|---|---|
| 0.00 | **SAHNE-1** | Seviye 0, zarar 0 $ | "Sakin bir gün. Sistem yalnızca izliyor." |
| 0.20 | Yakıt gecikmesini 0'dan 10'a kaydır | Etkilenen görev 0 → 1 → 3 → 5 → 6 → 8 → 10 | "Tek depo gecikiyor. 4 saatte ertelemek yetiyor; 5. saatte Kriz Masası devreye giriyor." |
| 1.00 | **Başlangıca dön** (ana kriz) | 143.488 $ → 52.165 $, Plan B | "Hava ikmali zinciri kırıyor: 10 etkilenen görev 2'ye iniyor." |
| 1.40 | **SAHNE-4** | Plan A önerilir, 26.675 $ | "Her krize helikopter göndermiyor. Burada stok kaydırmak yetiyor." |
| 2.10 | **SAHNE-7** | Ek harcama 91.567 $, Seviye 3 | "Üç depo birden. Sınır aşılıyor; plan yasaklanmıyor, üst makama çıkıyor." |
| 2.40 | **SAHNE-8** | Korunan stratejik 1/2, en az zararlı | "Aynı kriz, aynı uçuş, yalnızca karar geç. Hastane toleransını aşıyor." |
| 3.10 | **SAHNE-10** | 10,2 milyon $, yıkıcı | "Her şey çökünce çözüm uydurmuyor, kararı Kriz Masası'na bırakıyor." |

**Yedekte:** SAHNE-2 (Seviye 1), SAHNE-3 (Plan C), SAHNE-5 (16 saat), SAHNE-6 (%50 teslimat), SAHNE-9 (uçuş yok), SAHNE-11 (Bravo karda).

Kitapçığın üç zorunlu testi: 4'ten 16 saate (SAHNE-3 → SAHNE-5), %100'den %50'ye (SAHNE-6), tolerans aşılınca Seviye 3 (4'ten 5 saate kaydırma).

## Bütün sahneler

| Sahne | Durum | Seviye | Öneri | Müdahalesiz | Plan |
|---|---|:-:|---|---:|---:|
| Ana kriz | 10 saat, %90 | 3 → 2 | B | 143.488 $ | 52.165 $ |
| 1 | Sapma yok | 0 → 0 | C | 0 $ | 0 $ |
| 2 | Tıbbi setlerin %80'i | 1 → 1 | A | 93.000 $ | 0 $ |
| 3 | Yakıt 4 saat | 2 → 2 | C | 14.275 $ | 14.275 $ |
| 4 | Yakıt 4 saat, %85 | 3 → 2 | A | 1.099.275 $ | 26.675 $ |
| 5 | Yakıt 16 saat | 3 → 2 | B | 268.828 $ | 85.647 $ |
| 6 | Yakıt 10 saat, %50 | 3 → 2 | B | 6.914.826 $ | 64.565 $ |
| 7 | Üç depo birden | 3 → 3 | B, bütçe aşımı | 154.963 $ | 100.288 $ |
| 8 | Karar 6. saatte | 3 → 3 | B, en az zararlı | 143.488 $ | 80.965 $ |
| 9 | Uçuş yok | 3 → 3 | A, en az zararlı | 143.488 $ | 143.488 $ |
| 10 | Tam çöküş | 3 → 3 | A, en az zararlı, yıkıcı | 10.236.200 $ | 10.236.200 $ |
| 11 | Yakıt geldi, Bravo 14. saatte varıyor | 3 → 3 | A, en az zararlı | 56.127 $ | 56.127 $ |

**SAHNE-11 neden önemli?** Malzeme hazır ama ekip karda. 5 görev etkileniyor ve sebep stok değil, ekip. Hava ikmali fazladan para harcar ama bir stratejik görev bile kurtarmaz; sistem bu yüzden önermiyor. Söylenecek: "Her soruna aynı cevabı vermiyor. Eksik olan yakıt değil, ekip."
## Jüri ne sorabilir?

1. **Yakıt miktarı nereden geliyor?** FEMA formülü: kW başına saatte 0,07 galon. Hastane 50 kW ve 96 saat için 64 bidon.
2. **Maliyetler gerçek mi?** Helikopter saati kaynaklı. Sözleşme bedelleri ve boşluk kapatma oranı bizim varsayımımız.
3. **5 saatlik gecikmede plan neden zarardan pahalı?** Plan 54.561 $, zarar 30.683 $. Hastane toleransını aştığı için para ikinci sırada. Sistem bunu uyarı olarak yazıyor, kararı insan veriyor.
4. **SAHNE-4 ve 6'da zarar neden milyonlarca?** Yakıt yetmeyince iptal edilemeyen görevler yapılamıyor ve sözleşmenin %31'i zarar yazılıyor. Bu oranın %25'i varsayım.
5. **Kaç saat gecikmeye dayanır?** Plan B 16 saate kadar geçerli. 17. saatte su arıtma toleransını aşıyor ve karar Kriz Masası'nda kalıyor.
6. **Kar yoldaysa ekip de gidemez mi?** Gidemeyebilir. Ekibin varış saati girilebiliyor. Bravo 11. saate kadar varırsa ertelemek yetiyor, 12. saatte radar toleransını aşıyor ve karar Kriz Masası'na çıkıyor. Görevler arası yol süresi ayrıca hesaplanmıyor, görev süresinin içinde varsayılıyor.
7. **Hava ikmali kararı ne kadar bekleyebilir?** En geç 5. saat. 6. saatte bir stratejik görev kaybediliyor.

## Sınırlar

- "Her koşulda en iyi kararı bulur" demeyin. 2.500 rastgele girdide çökme ve kural ihlali çıkmadı. Sınırlı arama kullanılan 120 örnekte sonuç tam aramayla aynıydı. Bu, her durum için kanıt değildir.
- Kaynakların okunma durumu veri dosyasındaki `kaynaklar.guven` alanında. "Arama özeti" yazanlar slayta girmeden önce kaynağından doğrulanmalı.
- Helikopterlerin kar fırtınasında uçabildiği varsayılıyor. Uçamazsa ne olacağını SAHNE-9 gösteriyor.
