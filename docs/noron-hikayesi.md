# Nöron haritası: hikâye akışı (onay bekliyor)

Durum: senaryo hazır ve sınandı, arayüz yazılmadı. Bütün sayılar motordan gelir; ekrana sabit yazılmaz.

## Ağ

- **14 nöron:** 4 depo, 10 görev. Konum verisi `veriler/senaryo-3-sunum.json` içindeki `harita` alanında; motor bu alanı okumaz.
- **Derinlik:** 0 arka hat (depolar, en uzakta), 4 en ön hat (izleyiciye en yakın). Bağlantı her zaman arkadan öne gider.
- **Üç hat:** İnsan, Güvenlik, Destek.
- **Üç bağlantı türü:** malzeme (düz), önceki görev (oklu), aynı ekip (kesikli, plana göre değişir).
- **İki kesişme noktası:** Tahliye (hastane + radar) ve Köyler (tahliye + su). Dalga burada iki yönden gelir.

## Hikâye modu: 8 durak

| Durak | Kamera | Motora giden girdi | Görünen | Cümle |
|:-:|---|---|---|---|
| 1 | Uzaktan, bütün ağ | gecikme 0, teslimat %100 | Hepsi yeşil | "Sakin bir gece." |
| 2 | Yakıt nöronuna iner | aynı | Kar yolu kapanır | "Geçit kapandı, yakıt konvoyu yolda kaldı." |
| 3 | Yavaşça geri çekilir | gecikme 0 → 10 | Etkilenen 0 → 10, kırmızı öne yayılır | "Her saat bir görev daha." |
| 4 | Hastane | ana kriz (10 saat, %90) | +8 saat | "Yakıt olmadan ameliyathane çalışmaz." |
| 5 | Radar → Haberleşme → İHA → Sensörler | aynı | +6, +5, +4, +3 | "Üçünün malzemesi hazır. Yine de bekliyorlar." |
| 6 | Tahliye | aynı | İki kırmızı yol birleşir | "Hem hastaneyi hem radarı bekliyor." |
| 7 | Yukarıdan, üç yol | C, A, sonra B | C: ağ değişmez. A: hastane ve köyler düzelir, etkilenen 8. B: helikopter yolu açılır, etkilenen 2 | "Zincir baştan kırılıyor." |
| 8 | Sabit, ön cepheden | ana kriz, Plan B | Seviye 3 → 2, onay Kriz Masası | "Sistem önerdi. Kararı insan verir." |

5. durakta "üçünün" haberleşme, İHA ve sensörlerdir; kendi depoları sorunsuzdur.

## Serbest mod

Kamera sabit. Sahneler, kaydırıcılar, Müdahalesiz / A / B / C ve onay açık. Nörona tıklanınca kamera yaklaşır; ne oldu, neden ve kimi bekletiyor kartı açılır. Esc geri götürür.

## Dürüstlük kuralları

- Plan B'de 6 görev yeşil, 4 görev sarıdır: hastane ve radar eksik yakıtla, su ve konvoy geç yürür. Hepsi yeşil gösterilmez.
- Renk yanında her zaman yazı vardır.
- Hareket azaltma ayarı açıksa kamera uçuşu yapılmaz.

## Karar noktası

04.00'te akıcı ve okunaklı çalışmıyorsa aynı harita 2 boyutlu yapılır. O da yetişmezse bugünkü ekranla sunulur.
