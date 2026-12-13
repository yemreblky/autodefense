# AUTODEFENSE Senaryo 3

Arka hattaki ikmal gecikmesinin ön hat görevlerine etkisini hesaplayan, üç planı kıyaslayan ve onay makamını gösteren karar destek uygulaması. Sistem önerir, kararı insan verir.

## Çalıştırma

Node 24 veya üzeri gerekir.

```
npm install
npm run dev
```

- `http://localhost:5173/noron.html`: **sunum ekranı**, 3 boyutlu vadi haritası (`src/noron/`)
- `http://localhost:5173/`: sade görünüm, haritasız yedek (`src/`)
- `http://localhost:5173/demo.html`: ilk günkü yedek ekran (`demo/`, yalnızca `npm run dev` ile açılır)

```
npm test         # bütün sınamalar, 1-2 dakika
npm run build    # dist/ klasörüne üretim çıktısı
```

## Sunum ekranı nasıl ilerler?

1. **Açılış:** Sorun, çalışma adımları, farkımız ve sınırımız. "Vadiye geç" düğmesi veya sağ ok hikâyeyi başlatır.
2. **Hikâye:** Beş durak. Sağ ve sol ok ilerletir ve geri alır, Esc serbest moda geçirir. Dördüncü durakta üç plan sırayla gösterilir.
3. **Koşulları ayarla:** Hazır krizler, gecikme, gelen malzeme, yedek, ekip, helikopter, bütçe ve karar saati. Üstteki şerit başlangıç ile yeni durumu yan yana gösterir.
4. **Karar ver:** Planlar ve KPI'lar görünür, bedeller tek tek kabul edilir, yetkili onaylar veya gerekçesiyle reddeder. Seviye 3'te iki ayrı onay gerekir. Plan raporu PDF olarak iner.

Sunuma başlarken `noron.html#yeni` adresini açın: önceki ayarları ve kararları siler, açılış ekranını getirir. Açılış yalnızca ilk girişte kendiliğinden gelir, sonraki girişlerde ekran kaldığı yerden devam eder. Hikâyeyi doğrudan açmak için adresin sonuna `#hikaye` yazın.

Ayarlar ve kararlar yalnızca o tarayıcıda saklanır. Sunucu, veritabanı ve kullanıcı girişi yoktur.

## Kim hangi klasörü günceller?

| Kişi | Klasör | İçerik |
|---|---|---|
| **Yunus** | `src/` | Sade görünüm. Motorla bağlantı `src/motor-baglantisi.ts` dosyasında |
| **Yasir** | `docs/ybs/` | Kural kitabı, süreç akışları, KPI kartları, mentör yanıtları |
| **Furkan** | `motor/`, `src/noron/`, `veriler/`, `demo/`, `PLAN.md` | Karar motoru, sunum ekranı, veri setleri, testler |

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
- `docs/juri-provasi.md`: 7 dakikanın planı, mimari anlatımı, soru provası
- `docs/noron-hikayesi.md`: haritanın yapısı ve hikâyenin durakları
- `docs/veri-seti.md`: gerçekçi veri seti (testler üretir, elle değiştirmeyin)
- `docs/kaynak/`: yarışma kitapçıkları
- `gorevler/`: ilk günkü görev dağılımı ve promptlar
- `veriler/senaryo-3-entegre-verisi.json`: yarışma verisi, **değiştirilmez**
