# motor: hesap kısmı

Sorumlu: Furkan. Ekran buradaki işlevleri çağırır, hiçbir sonucu kendisi hesaplamaz.

| Dosya | Ne yapar? |
|---|---|
| `referans-motor.ts` | Gecikmeyi yayar, üç planı üretir, en iyisini seçer, onay makamını belirler |
| `gerekce.ts` | "Neden bu plan?" cümleleri |
| `analiz.ts` | Karar için ne kadar vakit var? Gecikme tahmini yanlışsa ne olur? |
| `acil-gorev.ts` | Kriz sırasında yeni görev ekler, değişen görevleri bulur |
| `karar-kaydi.ts` | Onay ve revizyon kaydı, karar süresi ve kabul oranı |
| `mali-etki.ts` | Zararın örnek şirketlere etkisi |
| `*-testi.ts`, `gercekci-test.ts`, `dogrula.ts` | Sınamalar; hepsi `npm test` ile çalışır |
| `uretec.ts` | Ölçek testleri için yapay senaryo üretir |
