# Yasir: Süreç, kurallar ve KPI (şimdi – 20.00)

**Hedef:** Jürinin okuyacağı her kuralın ekranda birebir çalışması. YBS 35, kural–kod bütünlüğü 12 puan.

| Saat | Görev | Bitti sayılması için |
|---|---|---|
| **– 15.00** | Kural kitabı (Prompt 1) | PLAN bölüm 6'daki 6 karar takımca konuşuldu |
| **15.00–17.00** | Mentör soruları, kuralları kilitleme | Yanıtlar yazıldı, Furkan'a iletildi |
| **17.00–20.00** | Süreç akışları (Prompt 2), KPI kartları (Prompt 3) | Üç belge de takımca okundu |

Çıktılar `docs/ybs/` klasörüne gider.

## Mentöre sorulacaklar

1. Yüksek öncelikli bir görev toleransını çok aşarsa (örneğin 17 saat) Seviye 2 mi geçerli, Seviye 3 mü? Verideki kural Seviye 2 diyor; kitapçıkta Seviye 3 için "gecikme eşiği aşıldı" ifadesi var.
2. TEST-3B için "MSN-08 iptal, MSN-04 ertelenir" bekleniyor. Hava ikmali kullanılınca iptale gerek kalmıyor. Beklenen sonuç hava ikmalsiz plan için mi yazıldı?
3. 75.000 $ sınırı yalnızca ek harcamayı mı kapsıyor, gecikme cezalarını da mı?

Yanıtları `docs/ybs/mentor-yanitlari.md` dosyasına aynen yazın.

## Prompt 1: Kural kitabı

**Ver:** `PLAN.md`, `veriler/kurallar.json`, `veriler/senaryo-3-entegre-verisi.json`, `docs/kaynak/ybs-surec-ve-yetki-sablonu.md`, `docs/kaynak/senaryo-3-entegre-yeniden-dengeleme.md`

```text
docs/ybs/kural-kitabi.md belgesini hazırla. Jüri, buradaki her kuralı ekranda deneyecek; belge çalışan kurallarla birebir aynı olmalı.

Bölümler:
1. Eskalasyon ve yetki matrisi: kurallar.json'daki her kural kimliği (ESK-0 ... ESK-3C) için koşul, seviye, onay makamı, karar süresi. Makam ve süreyi senaryo verisindeki escalation_rules alanından al.
2. Görev öncelik, erteleme ve iptal tablosu: dört öncelik için ertelenebilir mi, iptal edilebilir mi, kısmi yürütülebilir mi, stok verebilir mi, veride geçen tolerans, kimin onayı.
3. Kaynak kaydırma kuralları: kim kimden alabilir, sınırı ne.
4. İnsan onayı sınırı: sistemin kendi yaptığı ve onay istediği işler; onay ve revizyonda kaydedilecek bilgiler.
5. Her kural için ekranda nasıl tetikleneceği. Yalnızca PLAN.md bölüm 5'teki uç senaryoları kullan.

Dikkat: Şablon Seviye 0-2 ve 50.000/250.000 $ eşikleri kullanıyor; bunlar Senaryo 1 içindir. Biz Seviye 0-3 ve 75.000 $ kullanıyoruz. HIGH görev iptalini motor hiç önermez; yapılamıyorsa Seviye 3'e taşır.

kurallar.json'u değiştirme. Belge ile JSON veya veri arasında bulduğun her uyuşmazlığı ayrı bir liste olarak bana ver. Kural metinleri kısa ve kesin olsun; "gerekirse", "uygun görülürse" gibi belirsiz ifade kullanma.
```

## Prompt 2: Süreç akışları

**Ver:** Prompt 1'deki dosyalar + `docs/ybs/kural-kitabi.md`, varsa `docs/ybs/mentor-yanitlari.md`

```text
docs/ybs/surec-akislari.md belgesini Mermaid diyagramlarıyla hazırla:

1. As-Is: ikmal gecikmesi bildiriminden yeni görev planına kadar bugünkü elle yürüyen akış. Sorumlu rolleri göster ve en fazla 4 darboğazı işaretle.
2. To-Be: veri -> yayılım analizi -> üç plan -> yetki kontrolü -> insan onayı veya revizyon -> uygulama -> karar kaydı.
3. Kriz eskalasyon akışı: Seviye 0-3, her seviyede makam ve karar süresi; süre aşılırsa bir üst makama geçiş. Süre aşımı geçişi kurallar.json'da yok, bunu "takım önerisi" diye işaretle.
4. Ortak karar protokolü: arka hat ve ön hat birimlerinden kim bilgi verir, kim onaylar, kim uygular (tablo).

As-Is süreleri için ölçümümüz yok. Süre yazacaksan "varsayım" etiketi koy ve bana hangi sayıları doğrulamam gerektiğini listele. Her diyagram bir slayta sığsın: en fazla 9 kutu, kutu başına en fazla 6 kelime.
```

## Prompt 3: KPI kartları

**Ver:** `PLAN.md`, `motor/referans-motor.ts`, `veriler/uc-senaryolar.json`, `docs/kaynak/ybs-surec-ve-yetki-sablonu.md`

```text
docs/ybs/kpi-kartlari.md belgesini hazırla. PLAN.md bölüm 8'deki 6 KPI için birer kart: tanım, formül, hedef, sorumlu, veri kaynağı, hedef tutmazsa ne yapılır.

1. İlk dört KPI'nın formülünü motordaki kpi alanıyla karşılaştır. Fark varsa bana bildir, sessizce düzeltme.
2. Başlangıç krizi ve TEST-3A/B/C için bu dört KPI'nın değerini tabloya yaz. Değerleri motoru çalıştırarak al; çalıştıramıyorsan hücreyi "motordan alınacak" diye bırak.
3. Karar süresi ve plan kabul oranı henüz ölçülmüyor; onay ekranı 04.00'ten sonra gelecek. Örnek değer uydurma.
4. Hedefi tutmayan sonuçları gizleme. TEST-3A'da zincirleme etki kontrolü %57, hedef en az %60; jüriye verilecek iki cümlelik açıklamayı yaz.
5. Maliyet azaltma KPI'sının sınırını açıkla: HUB-1 gecikmesi 25 saati geçince müdahalesiz maliyet düşebiliyor, çünkü ufka sığmayan görevlere gecikme cezası yerine iptal cezası yazılıyor.
```
