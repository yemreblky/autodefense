# AUTODEFENSE Senaryo 3

Arka hattaki ikmal gecikmesinin ön hat görevlerine etkisini hesaplayan, üç planı kıyaslayan ve onay makamını gösteren karar destek uygulaması. Sistem önerir, kararı insan verir.

## Çalıştırma

Node 24 veya üzeri gerekir.

```
npm install
npm run dev
```

- `http://localhost:5173/`: asıl ekran (`src/`)
- `http://localhost:5173/demo.html`: yedek ekran (`demo/`)

```
npm test         # bütün sınamalar, 1-2 dakika
npm run build    # dist/ klasörüne üretim çıktısı
```

## Kim hangi klasörü günceller?

| Kişi | Klasör | İçerik |
|---|---|---|
| **Yunus** | `src/` | Asıl ekran. Motorla bağlantı `src/motor-baglantisi.ts` dosyasında |
| **Yasir** | `docs/ybs/` | Kural kitabı, süreç akışları, KPI kartları, mentör yanıtları |
| **Furkan** | `motor/`, `veriler/`, `demo/`, `PLAN.md` | Karar motoru, veri setleri, testler |

Başkasının klasöründe değişiklik gerekiyorsa önce ona yazın. `veriler/kurallar.json` ve motorun `Sonuc` tipi yalnızca üç kişinin haberiyle değişir.

## Çalışma düzeni

Başlamadan önce güncel hali alın:

```
git pull
```

İş bitince yalnızca kendi klasörünüzü gönderin. Yunus için örnek (Yasir `src` yerine `docs/ybs` yazar):

```
git add src
git commit -m "Ekran: plan kartları"
git pull --rebase
git push
```

`main` her zaman çalışır kalmalı: göndermeden önce `npm run build` çalıştırın.

## Nereye bakmalı?

- `PLAN.md`: ana plan, veri sözleşmesi, kurallar ve bilinen sınırlar. Başka bir dosyayla çelişirse PLAN.md geçerlidir.
- `docs/sunum-senaryosu.md`: Kar Fırtınası senaryosu ve demo akışı
- `docs/veri-seti.md`: gerçekçi veri seti (testler üretir, elle değiştirmeyin)
- `docs/kaynak/`: yarışma kitapçıkları
- `gorevler/`: ilk günkü görev dağılımı ve promptlar
- `veriler/senaryo-3-entegre-verisi.json`: yarışma verisi, **değiştirilmez**
