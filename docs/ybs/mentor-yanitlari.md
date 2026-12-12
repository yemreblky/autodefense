# Mentör Yanıtları ve Takım Kararları

## 1. Mentör Soruları ve Kesinleşen Kararlar

### Soru 1 — HIGH görev tolerans aşımı seviyesi
- **Soru:** Yüksek öncelikli (`HIGH`) bir görev toleransını çok aşarsa (ör. 17 saat) Seviye 2 mi geçerli, Seviye 3 mü?
- **Mentör Yanıtı:** Mentör yanıtı yok (karar takıma bırakıldı).
- **Takım Kararı:** `HIGH` görevin etkilenmesi Seviye 2'dir (`ESK-2A`); toleransını aşarsa plan geçersiz olur ve yeni eklenen `ESK-3F` (`PLAN_GECERSIZ`) kuralıyla Seviye 3 (Üst Komuta / Kriz Masası) onaylar. Görev hiç yapılamazsa `ESK-3B` ile yine Seviye 3 tetiklenir.
- **Etkisi:** `kurallar.json` ve motor güncellendi (`ESK-3F` eklendi; `UC-05`, `UC-07`, `UC-30` ve `TEST-3A` plan sonrası Seviye 3 oldu).

### Soru 2 — TEST-3B beklenen sonucu
- **Soru:** TEST-3B için "MSN-08 iptal, MSN-04 ertelenir" bekleniyor; hava ikmali (Plan B) kullanılınca iptale gerek kalmıyor.
- **Mentör Yanıtı:** Mentör yanıtı yok (karar takıma bırakıldı).
- **Takım Kararı:** Plan B (Geçerli) önerisi korundu. Sunumda, hava ikmalsiz durumda (Plan A) stok yetersizliği yaşanırken Plan B'nin iptali önlediği ve bu maliyet–kapsam takasının ekranda şeffafça gösterildiği vurgulanacak.

### Soru 3 — 75.000 $ bütçe sınırı kapsamı
- **Soru:** 75.000 $ sınırı yalnızca ek harcamayı mı kapsıyor, gecikme cezalarını da mı?
- **Mentör Yanıtı:** 75.000 $ kesin bir sınır değildir, daha fazlasına çıkılabilir; ayrıca gecikme/iptal cezalarını kapsamaz.
- **Etkisi:** Mevcut `ESK-3C` kuralı (ek harcama 75.000 $'ı aşarsa plan yasaklanmaz, Seviye 3 onayı ister) doğrulandı.

### Soru 4 — Stratejik görevlerde %100 zorunluluğu ve kısmi kapsam
- **Mentör Yanıtı:** Stratejik görevlerde %100 kapsam için en uç noktaya kadar zorlanmalı; stratejik görev–`HIGH` görev dengesinde karar takıma bırakıldı.
- **Takım Kararı:**
  1. **Artan malzeme kuralı:** Kimsenin kullanmadığı kalan malzeme, kısmi yürüyen stratejik göreve eklenir. Başlangıç krizinde Plan B'de bu sayede `MSN-01` **%80**, `MSN-02` **%84** kapsamla yürür (maliyetler ve KPI değerleri değişmedi).
  2. **Stratejik–HIGH dengesi:** Stratejik görev, verideki asgari miktarla (`min_partial_units`) zamanında yürüyorsa %100 yapılmak için `HIGH` görev feda edilmez. Motor bunun için stratejik görevi asgari miktara indirebilir (ör. HUB-1 gecikmesiz ve %20 teslimatta `HIGH` görevi kurtarmak için stratejik görevler %80'e indirilir).
  3. **Dayanak:** `15 CFR 700.14` — ABD kuralı, bizi bağlamaz, benzetme olarak kullanıldı (ayrıntılar `PLAN.md` bölüm 11'de).
- **Etkisi:** `kurallar.json` aynı kaldı, motor güncellendi.

---

## 2. Takımca Onaylanan Kararlar Özeti

| # | Konu | Kesinleşen Uygulama | Kaynak |
|---|---|---|---|
| 1 | 75.000 $ sınırı kapsamı | Yalnızca ek harcama (cezalar hariç) | Mentör onaylı |
| 2 | Bütçe aşan planlar | Yasak değil; gösterilir ve `ESK-3C` ile Seviye 3 ister | Mentör onaylı |
| 3 | HIGH görev tolerans aşımı | Etkilenme Seviye 2 (`ESK-2A`); tolerans aşımı planı geçersiz kılar ve `ESK-3F` ile Seviye 3 onaylar | Takım kararı |
| 4 | TEST-3B sonucu | Plan B iptali gereksiz kılar; takas ekranda gösterilir | Takım kararı |
| 5 | Kısmi kapsam bedeli | Veride yok, ceza uydurulmaz; kapsam yüzdesi gösterilir | Takım kararı |
| 6 | Ekip kaybında devir | Yetkinlik verisi yok; devredilmez, Seviye 3'e taşınır | Takım kararı |
| 7 | Stratejik–HIGH stok dengesi | Asgari miktarla zamanında yürüyen stratejik görev %100 yapılmak için `HIGH` feda edilmez; artan stok kısmi stratejiğe eklenir (`15 CFR 700.14` benzetmesi) | Takım kararı |
| 8 | Kalan zarar eşikleri | ≥ 1.000.000 $ Seviye 3 (`ESK-3D`), ≥ 10.000.000 $ `yikici`, isteğe bağlı dayanma gücü (`ESK-3E`) | Takım kuralı (MIL-STD-882E benzetmesi) |
