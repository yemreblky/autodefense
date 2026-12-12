# Yunus: Canlı arayüz (şimdi – 20.00)

**Hedef:** Jüri bir değeri değiştirdiğinde seviye, görevler ve planlar aynı ekranda anında güncellensin.

Proje iskeleti hazır: `src/App.tsx` motora bağlı ama çok basit. Gerçek ekranı sen kuracaksın.

| Saat | Görev | Bitti sayılması için |
|---|---|---|
| **– 15.00** | Projeyi çalıştır, yerleşimi kur (Prompt 1) | Dört bölge ve eskalasyon bandı görünüyor |
| **15.00–17.00** | What-If paneli (Prompt 2) | Kaydırıcı ve test düğmeleri sonucu değiştiriyor |
| **17.00–20.00** | Görev listesi ve plan kartları (Prompt 3) | TEST-3A/B/C ekrandan doğru okunuyor |

## Prompt 1: Yerleşim ve eskalasyon bandı

**Ver:** `PLAN.md`, `motor/referans-motor.ts` (yalnızca tipler için), `src/App.tsx`, `src/stil.css`, `veriler/senaryo-3-entegre-verisi.json`, `veriler/kurallar.json`

```text
src/ altındaki başlangıç ekranını gerçek uygulamaya çevireceğiz. Hesabı motor yapıyor; ekranda hiçbir sonuç yeniden hesaplanmasın.

Bu adımda:
1. Durum tek yerde, App.tsx'te dursun: degisiklikler (Degisiklikler tipi). Sonuç: hesapla(veri, kurallar, degisiklikler).
2. PLAN.md bölüm 8'deki dört bölgeyi kur: üst bant, sol panel, orta alan, alt plan alanı. Bileşenler src/ekran/ içinde ayrı dosyalar olsun.
3. Üst bandı tamamla: kriz seviyesi -> plan sonrası seviye, tetikleyen kural kimliği ve açıklaması, onay makamı, karar süresi. Kriz için krizEskalasyonu, plan sonrası için önerilen planın planSonrasiEskalasyon alanı, makam için eskalasyon kullanılacak.
4. sonuc.hatalar doluysa diğer alanlar gelmez: hata kodlarını anlaşılır bir uyarı olarak göster, ekran çökmesin.
5. Diğer bölgelere kısa yer tutucu koy.

Tasarım: Bu bir kriz masası ekranı; projeksiyonda arkadan okunabilmeli. Sakin, açık zemin; büyük ve net sayılar. Renk yalnızca durum anlatsın (yeşil, sarı, kırmızı) ve her rengin yanında metin de olsun. Düz CSS kullan, yeni paket ekleme. 1366x768 ve 1920x1080'de dene.

Bitince npm run build çalıştır.
```

## Prompt 2: What-If paneli

**Ver:** Prompt 1'deki dosyalar + `src/ekran/` klasörü

```text
Sol paneli yap. Bütün girdiler degisiklikler nesnesindeki yolları günceller, örneğin "SUP-HUB-1.delay_hours".

1. Üç ikmal noktasının her biri için: gecikme (0-36 saat, adım 1) ve teslimat oranı (%0-100, adım 5; veride 0-1 olarak sakla).
2. Bütçe sınırı: "max_rebalancing_budget_usd", 0-100.000 $, adım 1.000. Varsayılan değer senaryo verisinden gelsin.
3. Test düğmeleri: veri.stress_test_presets içinden oluştur. Düğme önce sıfırlasın, sonra kendi değişikliklerini uygulasın.
4. "Başlangıca dön" düğmesi.
5. Kapalı gelen "Gelişmiş" bölümü: tampon stok, hava ikmali açık/kapalı, ekip kapasitesi (0-2), karar saati (0-12). Yollar:
   "local_buffer_inventory.SUP-HUB-1", "SUP-HUB-1.emergency_airlift_available", "TEAM-ALPHA.max_concurrent_missions", "karar_saati"
6. Kaydırıcının sayısı anında değişsin, motor ise son hareketten 100 ms sonra çalışsın. Bir hesap yaklaşık 50 ms sürüyor.
7. Başlangıçtan farklı olan girdiler belli olsun.
8. Her kaydırıcının yanında sayı kutusu da olsun; jüri tam değer isteyebilir. Boş veya sınır dışı giriş ekranı bozmasın.

Kontrol: Başlangıç 296.000 $ müdahalesiz, 75.500 $ Plan B. HUB-1 teslimatı %100 iken gecikme 4 saatte Seviye 2, 5 saatte Seviye 3. Ekran tazelenmeden hepsini dene ve sonucu yaz.
```

## Prompt 3: Görev listesi ve plan kartları

**Ver:** Prompt 2'deki dosyalar + varsa `motor/gerekce.ts`

```text
Orta alanı ve plan kartlarını yap.

Görev listesi:
1. 8 görev için: ad, öncelik, planlanan -> yeni başlama saati, gecikme, kapsam yüzdesi, durum ve nedenler.
2. "Müdahalesiz" ile "Seçilen plan" arasında geçiş olsun; plan seçilince liste o planı göstersin. Başlangıçta önerilen plan seçili gelsin.
3. Renk görevin renk alanından gelsin, yanında metin olsun. STOK_YOK, ONCUL_YOK, EKIP_YOK, UFUK_DISI ve IPTAL Türkçe yazılsın.
4. etki alanını göster: doğrudan, zincirleme, ikisi.

Plan kartları (A, B, C yan yana):
1. Korunan stratejik görev, toplam maliyet, ek harcama, toplam gecikme, kaydırma sayısı, hava ikmali (nokta, birim, varış saati), plan sonrası seviye.
2. Önerilen kart belli olsun. oneriTuru "EN_AZ_ZARARLI" ise "Geçerli plan yok: en az zararlı seçenek" yaz.
3. uygulanabilir: false olan planda sayı yerine nedeni göster.
4. Geçersiz planda ihlalleri listele.
5. Gerekçe, motor/gerekce.ts içindeki planGerekcesi(sonuc, planId) işlevinden gelecek. Dosya yoksa ihlalleri göster ve geçici olduğunu bana söyle.

Kontrol: TEST-3A Plan B 129.900 $ ve "en az zararlı"; TEST-3B Plan B 75.500 $ ve geçerli; TEST-3C Plan B 105.700 $ ve iki hava ikmali. Üçünü tarayıcıda dene, npm run build çalıştır.
```
