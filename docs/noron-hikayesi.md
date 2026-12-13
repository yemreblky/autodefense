# Nöron haritası: hikâye akışı

Durum: yazıldı. Bütün sayılar motordan gelir; ekrana sabit yazılmaz.

## Ağ

- **14 nöron:** 4 depo, 10 görev. Konum verisi `veriler/senaryo-3-sunum.json` içindeki `harita` alanında; motor bu alanı okumaz.
- **Derinlik:** 0 arka hat (depolar, en uzakta), 4 en ön hat (izleyiciye en yakın). Bağlantı her zaman arkadan öne gider.
- **Üç hat:** İnsan, Güvenlik, Destek.
- **Üç bağlantı türü:** malzeme (düz), önceki görev (oklu), aynı ekip (kesikli, plana göre değişir).
- **İki kesişme noktası:** Tahliye (hastane + radar) ve Köyler (tahliye + su). Dalga burada iki yönden gelir.

## Hikâye modu: 5 durak

Kod: `src/noron/Hikaye.tsx`. Sağ ve sol ok tuşlarıyla (veya sunum kumandasıyla) ilerler, Esc serbest moda geçirir. Dördüncü durakta üç plan sırayla gösterilir.

| Durak | Haritada | Söylenen |
|:-:|---|---|
| 1 | Hepsi yeşil | Sakin bir gün, her şey zamanında |
| 2 | Geçit kapanır, renk arka hattan ön hatta yayılır | Yakıt 10 saat gecikiyor, 10 görevin 10'u etkileniyor |
| 3 | Tahliyeye gelen iki yol vurgulanır | Tahliye hem hastaneyi hem radarı bekliyor |
| 4 | Plan C, Plan A, Plan B | C beklemek. A hastaneyi kurtarır, radarı kurtaramaz. B ikisini de kurtarır |
| 5 | Plan B | Sistem önerir, kararı insan verir |

Hikâye, serbest moddaki ayarları ve onayı değiştirmez.

## Serbest mod

Kamera sabit. Sahneler, kaydırıcılar, Müdahalesiz / A / B / C ve onay açık. Nörona tıklanınca kamera yaklaşır; ne oldu, neden ve kimi bekletiyor kartı açılır. Esc geri götürür.

## Dürüstlük kuralları

- Plan B'de 6 görev yeşil, 4 görev sarıdır: hastane ve radar eksik yakıtla, su ve konvoy geç yürür. Hepsi yeşil gösterilmez.
- Renk yanında her zaman yazı vardır.
- Hareket azaltma ayarı açıksa kamera uçuşu yapılmaz.
