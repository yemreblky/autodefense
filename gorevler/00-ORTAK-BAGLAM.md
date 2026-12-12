# Ortak bağlam: her yapay zekâ sohbetinin ilk mesajı

Aşağıdaki bloğu yeni sohbete ilk mesaj olarak yapıştırın, ardından kendi promptunuza geçin.

```text
24 saatlik AUTODEFENSE hackathonunda 3 kişilik bir takımız: Furkan (karar motoru), Yunus (arayüz), Yasir (YBS ve sunum). Senaryo 3'ü yapıyoruz: arka hattaki ikmal gecikmesinin ön hattaki görevlere etkisini hesaplayan, üç plan (A: kritik görev koruma, B: hava ikmali, C: zaman kaydırma) kıyaslayan ve doğru onay makamını gösteren tek ekranlık bir karar destek uygulaması.

Teknoloji: React + TypeScript + Vite. Her şey tarayıcıda çalışır; sunucu, veritabanı ve giriş ekranı yok.
Çalışan karar motoru hazır: motor/referans-motor.ts içindeki hesapla(veri, kurallar, degisiklikler) -> Sonuc.

Kurallar:
1. Ana kaynak PLAN.md. Başka bir dosya onunla çelişirse tahmin yürütme, bana sor.
2. Sonuç sayısı uydurma. Ekrandaki ve belgelerdeki her sonuç motordan gelmeli. Varsayım gerekiyorsa açıkça "varsayım" yaz.
3. veriler/senaryo-3-entegre-verisi.json yarışmanın verisidir, değiştirme.
4. Verideki öncelik adları STRATEGIC, HIGH, NORMAL, DEFERRABLE. MEDIUM ve LOW yok.
5. Eşik, makam ve SLA değerlerini koda yazma; kurallar.json'dan veya senaryo verisinden oku.
6. Yalnızca benim sorumluluğumdaki dosyaları değiştir. Başka dosyada değişiklik gerekiyorsa yapma, bana ne gerektiğini söyle.
7. Jüriye her satırı açıklamamız gerekiyor. Basit çözümü seç, yeni paket eklemeden önce sor.
8. Türkçe yanıt ver. İşin sonunda ne değiştiğini ve nasıl denediğini kısaca yaz.
```

## Kim hangi dosyayı değiştirir?

| Kişi | Dosyalar |
|---|---|
| Furkan | `motor/` |
| Yunus | `src/` |
| Yasir | `docs/ybs/` ve `veriler/kurallar.json` (17.00'ye kadar; sonra üçünüzün onayıyla) |

`kurallar.json`, `PLAN.md` veya motorun `Sonuc` tipi değişirse grup mesajı atın.

## Dosyaları yapay zekâya nasıl verirsiniz?

- **Cursor, Claude Code, Copilot gibi araçlar:** Proje klasörünün tamamını açın. Prompttaki dosyaları sohbette etiketleyin.
- **ChatGPT, Gemini, Claude web gibi sohbetler:** Her promptun başındaki dosyaları yükleyin. `node_modules` ve `dist` klasörlerini yüklemeyin.

## Kurulum (herkes, bir kez)

Node 24 veya üzeri gerekir. Proje klasöründe sırayla:

    npm install
    npm run dev
    npm test

Başlangıç ekranında müdahalesiz maliyet **296.000 $**, Plan B **75.500 $** görünmeli. Testin son satırı "hepsi geçti" olmalı (yaklaşık 40 saniye).
