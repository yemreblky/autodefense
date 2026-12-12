# Furkan: Karar motoru (şimdi – 20.00)

**Hedef:** Motoru jüriye anlatabilecek kadar öğrenmek, hatalarını bulmak ve kararların gerekçesini insan diliyle üretmek.

| Saat | Görev | Bitti sayılması için |
|---|---|---|
| **– 15.00** | Projeyi paylaş, motoru öğren (Prompt 1) | Başlangıç krizini kâğıt üzerinde hesaplayabiliyorsun |
| **15.00–17.00** | Motoru denetle, `Sonuc` tipini kilitle (Prompt 2) | `npm test` geçiyor, Yunus tipin kesinleştiğini biliyor |
| **17.00–20.00** | Gerekçe metinleri (Prompt 3) | Her önerinin nedeni düz Türkçe üretiliyor |

**15.00'te Yunus'a söyleyeceğin:** Gerekçeler `motor/gerekce.ts` dosyasından `planGerekcesi(sonuc, planId): string[]` olarak gelecek.

## Prompt 1: Motoru bana öğret

**Ver:** `PLAN.md`, `motor/referans-motor.ts`, `veriler/senaryo-3-entegre-verisi.json`, `veriler/kurallar.json`

```text
motor/referans-motor.ts dosyasını jüriye savunacağım. Kodu değiştirme, bana öğret.

1. Önce motorun akışını 8-10 cümlede anlat: girdi, stok zamanı, ekip takvimi, plan araması, seçim, eskalasyon.
2. Sonra başlangıç krizini (HUB-1 10 saat gecikme, %75 teslimat) müdahalesiz durumda görev görev elle hesaplat. Cevabı hemen verme; her görevde başlama saatini bana sor, yanlışsam düzelt. Doğru sonuçlar: MSN-01 14, MSN-02 14, MSN-03 17, MSN-04 18, MSN-05 9, MSN-06 21, MSN-07 12; MSN-08'e stok yetmiyor. Toplam maliyet 296.000 $.
3. Aynısını Plan B için yap: 75.500 $ nasıl oluşuyor?
4. simule, ara, kiyasla ve eskalasyon işlevlerini tek tek, kısa parçalar halinde açıkla. Her parçadan sonra beni bir soruyla yokla.
5. En sonda jüri gibi 5 zor soru sor ve cevaplarımı eleştir.
```

## Prompt 2: Motoru denetle

**Ver:** Prompt 1'deki dosyalar + `motor/dogrula.ts`, `veriler/uc-senaryolar.json`, `docs/kaynak/senaryo-3-entegre-yeniden-dengeleme.md`

```text
Bu motoru başka bir yapay zekâ yazdı. Ona güvenme; hatasını bulmaya çalış.

1. Motoru PLAN.md bölüm 4 ve kitapçıkla karşılaştır. Uyuşmayan her yeri dosya ve satırla listele.
2. dogrula.ts'in yakalamadığı en riskli 5 durumu bul. Her biri için beklenen sonucu önce elle hesapla, sonra motoru çalıştırıp kıyasla.
3. Gerçek hata varsa önce onu gösteren testi dogrula.ts'e ekle, sonra en küçük düzeltmeyi yap. Beklenen değeri teste uydurmak için değiştirme.
4. Kural tercihi olan konularda kodu değiştirme, bana sor.
5. Sonuc, Plan, GorevDurumu ve Eskalasyon tiplerinde alan adı değiştirme; Yunus bunlara göre ekran yazıyor.
6. npm test ve npm run build çalıştır, çıktının son satırlarını göster.

Hata bulamazsan bunu açıkça söyle, hata uydurma.
```

## Prompt 3: Gerekçe metinleri

**Ver:** `PLAN.md`, `motor/referans-motor.ts`, `veriler/senaryo-3-entegre-verisi.json`

```text
motor/gerekce.ts dosyasını yaz:
export function planGerekcesi(sonuc: Sonuc, planId: "A" | "B" | "C"): string[]

Amaç: yönetici, planın neden önerildiğini veya önerilmediğini 3-5 kısa cümlede anlasın.

İçerik sırası:
1. Sonuç: korunan stratejik görev sayısı ve varsa tolerans ihlalleri.
2. Bedel: ek harcama, toplam maliyet ve müdahalesiz duruma göre fark.
3. Takas: hangi görev kısmi, ertelenmiş veya iptal; kaç saat, yüzde kaç kapsam.
4. Önerilen plan değilse: önerilene göre neden geride kaldığı, seçim sırasındaki ilk farklı ölçütle.
5. oneriTuru "EN_AZ_ZARARLI" ise bunu ilk cümlede açıkça söyle.

Kurallar: Bütün sayılar sonuc nesnesinden gelsin. uygulanabilir: false ve sıfır maliyet durumlarını ele al. Motoru değiştirme. Yeni paket ekleme.

Sonra başlangıç krizi, TEST-3A, TEST-3B, TEST-3C, UC-01, UC-18 ve UC-31 için üç planın metnini yazdır; her cümleyi Sonuc verisiyle karşılaştır.
npm test ve npm run build geçmeli.
```
