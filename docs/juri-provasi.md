# Jüri provası: 7 dakika sunum, 3 dakika soru

Demo adımlarının ayrıntısı `sunum-senaryosu.md` dosyasında. Bu belge zamanı, konuşma sırasını, mimari anlatımını ve soru provasını içerir. Buradaki bütün sayılar motordan alındı.

## 1. Yedi dakikanın planı

| Süre | Kim | Slayt | Ne anlatılır? |
|---|---|---|---|
| 0.00 – 0.25 | Yasir | 1 | Kriz: tek depo gecikti, on görev etkilendi |
| 0.25 – 1.00 | Yasir | 2 | Bugünkü dört darboğaz ve yeni süreç |
| 1.00 – 1.30 | Yasir | 3 | Kim, hangi seviyede karar verir? |
| 1.30 – 2.05 | Furkan | 4 | Mimari: girdi, motor, planlar, onay, rapor |
| 2.05 – 2.30 | Furkan | 5 | Üç plan ve seçim sırası |
| 2.30 – 6.00 | Yunus kullanır, Furkan anlatır | 6, sonra canlı ekran | Canlı demo |
| 6.00 – 6.35 | Yasir | 7 | KPI sonuçları |
| 6.35 – 7.00 | Furkan | 8 | Sınırımız ve kapanış |

Slayt 9 ve 10 ektir, yalnızca soru gelirse açılır. Konuşan kişiler öneridir; biri gelemezse Furkan mimariyi ve demoyu, kalan kişi süreç ile KPI'ları anlatır.

**Uyarı:** Canlı demo en az 3 dakika ve en az 2 canlı değişiklik içermek zorunda. İlk iki bölüm uzarsa slayt 5'i atlayın, demodan kısmayın.

## 2. Mimari nasıl anlatılır? (35 saniye)

Slayttaki altı kutuyu soldan sağa gösterin:

1. **Girdi:** "Depo gecikmesi, gelen miktar, yedek, ekip, bütçe. Ekrandan değişir."
2. **Simülasyon:** "Motor her görevin ne zaman başlayabileceğini hesaplar. Bir görev üç şeyi bekler: malzeme, ekip ve önceki görev."
3. **Üç plan:** "A eldekini kaydırır, B helikopter kullanır, C erteler. Motor seçenekleri dener, kurala uymayanı eler."
4. **Öneri:** "Önce stratejik görev, sonra tolerans, en son para."
5. **Yetki:** "Onay seviyesi `kurallar.json` dosyasındaki koşullardan çıkar. Yasir'in kural tablosu ile kod aynı dosyayı okur."
6. **Karar ve rapor:** "İnsan bedelleri kabul eder, onaylar veya reddeder. Karar kaydı ve PDF oluşur."

Kapanış cümlesi: "Yapay zekâ tahmini yok. Aynı girdi her zaman aynı sonucu verir, bu yüzden her kararı açıklayabiliyoruz."

### Sorulursa: dosya dosya

| Adım | Dosya | Ne yapar? |
|---|---|---|
| Veri | `veriler/senaryo-3-sunum.json` | 4 depo, 4 ekip, 10 görev, makam adları, süreler, bütçe |
| Kurallar | `veriler/kurallar.json` | Seviye koşulları, plan izinleri, zarar eşikleri |
| Motor | `motor/referans-motor.ts` | `hesapla(veri, kurallar, değişiklikler)`: doğrula, simüle et, planları ara, öner, seviyeyi bul |
| Onay | `motor/onay.ts`, `motor/karar-kaydi.ts` | Kabul edilecek bedeller, çift onay, karar kaydı |
| Gerekçe | `motor/gerekce.ts` | Planın neden önerildiği veya elendiği |
| Ekran | `src/noron/` | Harita, hikâye, ayarlar, karar, PDF |

- Motor **saf bir fonksiyondur:** dışarıdan veri okumaz, saat kullanmaz, rastgelelik içermez.
- Hesap tarayıcının arka planında çalışır, bu yüzden çubuk oynarken ekran donmaz.
- Sunucu ve veritabanı yok. Kitapçık zaten gerekmediğini söylüyor.

## 3. Jüri canlı değişiklik isterse

**Önce "Başa dön"e basın**, sonra isteneni yapın. Aşağıdaki sonuçlar ana krizden başlar.

| Jüri derse ki | Yapılacak | Çıkacak sonuç | Söylenecek |
|---|---|---|---|
| "Gecikmeyi 6'dan 18 saate çıkarın" | Gecikme 6, "Bunu başlangıç yap", sonra 18 | Zarar 61.333 $ → 310.608 $, etkilenen 7 → 10. Plan B, **en az zararlı**. Onay Seviye 3 | "18 saatte hiçbir plan bütün sınırlara uymuyor. Sistem bunu söylüyor ve kararı Kriz Masası'na taşıyor." |
| "Bütçe eşiğini %20 düşürün" | Bütçe 75.000 → 60.000 $ | Plan değişmez. Uçuş 45.783 $, sınırın altında. Bütçe KPI'sı %61 → %76 | "Plan hâlâ bütçede. Onay zaten Seviye 3, çünkü stratejik görev tehlikede." |
| "Bütçe yetmezse?" | Bütçe 40.000 $ | Ek harcama kutusunda "40.000 $ sınırını aşıyor", KPI %114 ve kırmızı | "Planı yasaklamıyoruz. Aşımı gösterip üst makama soruyoruz." |
| "Helikopter uçamazsa?" | Yakıt deposunda "Helikopter uçabiliyor" işaretini kaldır | Öneri B → A, 72.982 $, stratejik 1/2, en az zararlı | "Hastane kurtuluyor, radar 6 saat gecikiyor. Sistem bunu saklamıyor." |
| "Bir ekibi çıkarın" | Bravo ekibi "Yok" | Zarar 6.696.179 $. Radar ve ona bağlı görevler yapılamıyor | "Parayla çözülmüyor. Ekibin yetkinlik verisi yok, o yüzden başka ekip uydurmuyor, Kriz Masası'na taşıyor." |
| "Gelen malzemeyi yarıya indirin" | Gelen malzeme %50 | Zarar 143.488 $ → 7.769.881 $, Plan B 52.165 $ | "Müdahale etmemenin bedeli büyüdü, helikopterin bedeli değişmedi." |
| "Yeni bir acil görev ekleyin" | Altta "Sade görünüm", oradaki acil görev formu | Sonuç girilen göreve göre değişir | "Acil görev ekleme sade görünümde var." **Provada bir kez deneyin** |
| "Yarışma verisiyle çalışıyor mu?" | "Sade görünüm", oradan yarışma verisi ve TEST-3A, 3B, 3C | 296.000 $ → 75.500 $ (başlangıç) | "Aynı motor, farklı veri." |

## 4. Soru provası

Cevaplar 20 saniyeyi geçmesin. Önce tek cümle cevap, sonra örnek.

**Motor**

1. **Yapay zekâ nerede?** Kararın içinde yok, bilerek. Yazılı kurallar ve arama var. Savunma kararında neden o sonucun çıktığını gösterebilmek gerekiyor.
2. **En iyi planı bulduğunuzdan emin misiniz?** Ana krizde motor 24.576 seçeneğin hepsini deniyor. Görev sayısı çok artarsa sınırlı aramaya geçiyor ve sonuçta bunu işaretliyor. "Her zaman en iyi" demiyoruz.
3. **Sonuçlar hazır mı, hesaplanıyor mu?** Hesaplanıyor. İstediğiniz değeri söyleyin, değiştirelim.
4. **Nasıl test ettiniz?** 8 test betiği ve ayrıca 3.000 rastgele krizde 8.909 plan. Çökme veya çelişkili öneri çıkmadı. Bu, her durum için kanıt değildir.
5. **Plan B neden önce geliyor, daha pahalı olsa bile?** Sıralamada önce stratejik görev, en son para var. 6 saatlik gecikmede Plan B 64.854 $, Plan A 19.071 $. Yine de B öneriliyor, çünkü A'da hastane tam yakıt almıyor. A seçilebilir durumda; kararı insan veriyor.

**Süreç ve kurallar**

6. **Sistem kendi başına ne yapabilir?** Yalnızca hesaplar ve önerir. Kaydırma, erteleme, iptal ve harcama insan onayı ister.
7. **Seviye 3 neden iki onay?** Yarışmanın yetki şablonu en üst seviyede çift onay istiyor. İlk makamın Koordinasyon Merkezi olması bizim kararımız.
8. **Kriz seviyesi 3 ama plan sonrası 2. Onayı kim verir?** Yüksek olan geçerli: Seviye 3, yani Kriz Masası.
9. **Yetkili süreyi aşarsa?** Süreç kuralına göre bir üst makama bildirilir. Yazılım kararı otomatik devretmez, süreyi ölçüp kaydeder.
10. **Koşul onaydan sonra değişirse?** Onay düşer, ekranda uyarı çıkar ve yeniden karar istenir.
11. **Kural değişirse kod değişir mi?** Seviye koşulları ve zarar eşikleri `kurallar.json` dosyasında. Plan seçim sırası ise motorun kodunda.

**Veri ve gerçekçilik**

12. **Bu sayılar gerçek mi?** Senaryo kurgu. Uçuş saati ve yakıt formülü kaynaklı. Sözleşme bedelleri ve 50 bidon yedek bizim varsayımımız.
13. **Radar %75 yakıtla çalışır mı?** Veride asgari miktar bu ve plan onu karşılıyor: 96 saat yerine 72 saat. Eksiği yetkili ayrıca kabul ediyor.
14. **Görevler arası yol süresi nerede?** Ayrıca hesaplamıyoruz, görev süresinin içinde varsayıyoruz. Ekibin ilk varış saati girilebiliyor. Bu bilinen bir sınırımız.
15. **Gerçekte kullanmak için ne eksik?** Kullanıcı girişi, dijital imza, gerçek stok sistemine bağlantı ve sahada ölçülmüş maliyetler.

**Tuzak sorular**

- **"Etkilenen 10'dan 9'a indi, iyileşme mi?"** Hayır. %50 teslimatta yapılamayan görev 0'dan 7'ye çıkıyor. Yapılamayan görev ekibi meşgul etmediği için eğitim zamanında yürüyor.
- **"Bu oyun gibi duruyor."** Harita, zincirin nereden yayıldığını göstermek için. Aynı motorun haritasız sade görünümü de var; karar ve rapor aynı hesaptan çıkar.

**Bilmediğiniz soruda:** "Bunu hesaplamıyoruz, sınırlarımız arasında" deyin. Sayı uydurmayın.

## 5. Prova sırası

1. **Tek başına, sesli:** Slaytları bir kez okuyun, takıldığınız cümleyi kısaltın.
2. **Saatli prova:** Baştan sona, hiç durmadan. 7 dakikayı geçerse önce slayt 5, sonra demonun rapor kısmı kısalır.
3. **Bozuk prova:** Demonun ortasında sayfayı yenileyin, kaldığı yerden devam edin. Sonra yedek videoya geçişi deneyin.
4. **Soru provası:** Bir kişi bölüm 3'ten iki değişiklik, bölüm 4'ten üç soru sorar. Her üye en az bir motor, bir süreç sorusu cevaplar.

## 6. Sahneye çıkmadan hemen önce

- [ ] `noron.html#yeni` adresini açın. Provanın ayarlarını ve kararlarını siler, açılış ekranını getirir.
- [ ] Slaytlar ayrı pencerede açık, slayt 1'de
- [ ] Tarayıcı tam ekran (F11), yakınlaştırma %100
- [ ] PDF'nin açıldığı denendi
- [ ] Bilgisayar prizde, uyku ve bildirimler kapalı
- [ ] Yedek video masaüstünde
- [ ] Uygulama internetsiz de açılıyor mu, denendi
