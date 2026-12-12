**Senaryo 3: Tedarik–Saha Bağlantılı Kesinti ve Yeniden Dengeleme Senaryosu** 

**Kulvar:** Arka Hat → Ön Hat (Uçtan Uca Entegre Karar Sistemi) 

- **Zorluk / Odak:** Sapma yayılım analizi (ripple effect), yeniden dengeleme (rebalancing), kriz eskalasyonu ve karar kalitesi metrikleri 

# **1. Durum / Kriz** 

Ön hattaki aktif görev planı belirli bir takvim ve kaynak tahsisine göre yürürken, **arka hattaki bir ikmal noktasında veya kritik tedarik sevkiyatında beklenmedik bir gecikme** (ör. 6–24 saatlik sevkiyat gecikmesi veya kısmi teslimat) yaşanır. 

Bu gecikme tek başına izole bir lojistik problem değildir: 

İlgili ikmale doğrudan bağımlı olan **ön hat görevlerinin başlama/tamamlanma zamanlaması** bozulur, 

- Bu görevlerle ortak ekip, araç veya malzeme paylaşan **diğer ön hat görevleri de zincirleme (domino/ripple) etkiyle** risk altına girer. 

Yönetimin tek bir ekran üzerinden hem **hangi görevlerin etkilendiğini** görmesi hem de **hangi görevi erteleyip hangi kaynağı kaydıracağına** dair kıyaslanabilir alternatif planlar alması gerekir. 

# **2. Takımların Görevi** 

Arka hattaki lojistik sapmanın ön hattaki operasyon planına etkisini anlık analiz eden: 

1. **Bağımlılık zinciri üzerinden sapma yayılımını hesaplayan** (doğrudan ve dolaylı etkilenen görevler), 

2. **Yeniden dengeleme alternatifleri üreten** (görev erteleme, kaynak/stok kaydırma, alternatif ikmal veya kısmi kapsamla devam), 

3. **Yöneticilere net, kıyaslanabilir 2–3 alternatif plan** sunan (maliyet, gecikme, görev tamamlama oranı, risk takası ile) ve **kriz eskalasyon kurallarını** otomatik işleten 

bir **Entegre Kriz ve Yeniden Dengeleme Karar Sistemi** geliştirmek. 

# **3. Önerilen Operasyonel Kısıtlar ve Başlangıç Parametreleri** 

Takımlar arka hat ve ön hat bağlantısını görünür kılmak için şu yapıyı kullanabilir: 

**Arka Hat İkmal Düğümleri:** 2–3 ikmal noktası / sevkiyat (teslim zamanı, miktarı, gecikme süresi veya kısmi teslimat oranı). 

**Ön Hat Görevleri:** En az 6–10 aktif/planlı görev; her görevin: 

- Bağlı olduğu ikmal kalemi ve minimum gerekli miktar, 

- Görev kritikliği (Stratejik / Yüksek / Normal / Ertelenebilir), 

- Paylaştığı kaynaklar (araç, ekip, yedek stok), 

- Tolerans penceresi (en fazla kaç saat ertelenebilir?). 

- **Yeniden Dengeleme Seçenekleri:** 

- _Plan A (Kritik Görev Koruma):_ Düşük öncelikli görevlerin stoğunu/kaynağını kritik göreve kaydır, düşük öncelikli görevleri ertele. _Plan B (Kısmi Kapsam / Hızlı İkmal):_ Acil maliyet pahasına alternatif ikmal/ek kaynak devreye al, ertelenen görev sayısını minimize et. 

- _Plan C (Zaman Kaydırma):_ Kaynakları bozmadan tüm bağımlı görevleri tolerans sınırları içinde ötele (yalnızca düşük gecikmelerde geçerli). 

- **Kriz Eskalasyon Seviyeleri Örneği:** 

- **Seviye 1 (Operasyonel):** Yalnızca düşük öncelikli görevler tolerans içinde öteleniyor → Saha Planlama Sorumlusu. 

- **Seviye 2 (Taktik):** Yüksek öncelikli görev etkileniyor veya kaynak kaydırma gerekiyor → Operasyon & Lojistik Koordinasyon Merkezi. 

- **Seviye 3 (Stratejik / Kriz Masası):** Stratejik görev iptal/erteleme riski altında veya gecikme eşiği aşıldı → Üst Komuta / Kriz Masası. 

**4. Örnek Girdi Veri Sözleşmesi (JSON Taslağı)** 

```
{
  "supply_disruption": {
    "supply_id": "SUP-HUB-2",
    "item": "Enerji Batarya Paketi",
    "planned_delivery_hour": 4,
    "delay_hours": 10,
    "delivered_ratio": 0.6
  },
  "frontline_missions": [
    {
      "mission_id": "MSN-01",
      "name": "İleri Gözetleme Noktası Devreye Alma",
      "priority": "STRATEGIC",
      "depends_on_supply": "SUP-HUB-2",
      "required_units": 20,
      "shared_team": "TEAM-ALPHA",
      "scheduled_start_hour": 6,
      "max_delay_tolerance_hours": 2,
      "can_be_cancelled": false
    }
  ]
}
```

# **5. HSD ve YBS Beklenen Çıktıları** 

## **HSD Çıktıları (Sapma Yayılımı, Yeniden Dengeleme & "What-If" Paneli)** 

1. **Sapma Yayılımı (Ripple Effect) ve Yeniden Dengeleme Motoru:** 

- Arka hat gecikmesi veya kısmi teslimat girildiğinde **doğrudan ve zincirleme etkilenen ön hat görevlerini** tespit eden bağımlılık grafiği/akışı. 

- Kısıtlara göre otomatik olarak **en az 2–3 yeniden dengeleme planı** üreten ve her planın etkisini (kurtarılan kritik görev sayısı, toplam gecikme saati, ek maliyet, kaynak kaydırma sayısı) hesaplayan karar motoru. 

1. **Canlı Senaryo ("What-If") Paneli:** 

Gecikme süresi (saat), teslimat oranı (%) veya ek kaynak/stok kısıtı değiştirildiğinde: 

- Etkilenen görevleri (yeşil/sarı/kırmızı risk durumu), 

Önerilen yeniden dengeleme planlarının kıyaslamasını, 

Tetiklenen **kriz eskalasyon seviyesini** anlık güncelleyen interaktif panel. 

## **YBS Çıktıları (Eskalasyon Akışı, İptal-Erteleme Kuralları & Karar Kalitesi Metrikleri)** 

1. **Kriz Eskalasyon Akışı:** 

- Sapmanın şiddetine göre (Seviye 1 → 2 → 3) bilginin kimlere, hangi SLA içinde akacağını ve kimin hangi kararı onaylayacağını gösteren uçtan uca akış şeması. 

Arka hat (lojistik) ve ön hat (operasyon) birimleri arasındaki ortak karar protokolü. 

1. **Görev Öncelik ve İptal-Erteleme Kuralları:** 

- Hangi görevlerin kesinlikle ertelenemeyeceği, hangilerinin hangi koşullarda kısmi kapsamla yürütülebileceği veya iptal edilebileceğine dair açık karar tablosu. 

Bir görevden başka bir göreve kaynak/stok kaydırmanın (reallocation) kuralları ve limitleri. 

1. **Yönetsel Metrikler ve Karar Kalitesi KPI'ları:** 

- Önerilen metrikler: _Kritik Görev Koruma Oranı (%)_ , _Zincirleme Etki Kontrol Oranı (Yayılım Azaltma)_ , _Yeniden Dengeleme Karar Süresi_ , _Plan Sapma Maliyeti_ , _Yönetici Plan Kabul / Revizyon Oranı (Karar Kalitesi)_ . 

# **6. Zorunlu Canlı Demo Stres Testleri ("What-If")** 

Jüri sunumunda sistemin aşağıdaki 3 canlı değişikliğe anlık tepki verebilmesi beklenir: 

1. **Gecikme Şiddeti Artışı:** Arka hat ikmal gecikmesi 4 saatten 16 saate çıkarıldığında, etkilenen görev listesinin genişlediği, basit zaman kaydırmanın (Plan C) geçersiz kaldığı ve sistemin kaynak kaydırma/erteleme planına geçtiği görülmelidir. 

2. **Kısmi Teslimat (Stok Kısıtı):** Gecikmeye ek olarak teslimat oranı %100'den %50'ye düşürüldüğünde, eldeki sınırlı stoğun stratejik görevlere nasıl önceliklendirildiği ve hangi görevin ertelendiği/iptal edildiği netleşmelidir. 

3. **Eskalasyon Seviyesi Geçişi:** Stratejik bir görevin tolerans penceresi aşıldığında, ekranın otomatik olarak **Seviye 3 (Kriz Masası)** eskalasyonunu ve ilgili karar kuralını tetiklediği gösterilmelidir. 

# **7. 24 Saat İçin Katmanlı Kapsam (MVP vs. Bonus)** 

Senaryo 3 uçtan uca entegrasyon içerdiği için aşamalı ilerleme kritik önem taşır: 

## **Zorunlu MVP (İlk 10 Saat Hedefi):** 

- Arka hat ikmal gecikmesi ve kısmi teslimatın ön hat görevlerine **doğrudan + zincirleme (downstream)** etkisini hesaplama. 

- En az 2–3 kıyaslanabilir yeniden dengeleme planı ( _Kritik Görev Koruma_ , _Acil Hava İkmali_ , _Zaman Öteleme_ ) ve gecikme/iptal ceza maliyeti kıyaslaması. 

- Gecikme saati ve teslimat oranı değiştirildiğinde otomatik güncellenen "What-If" paneli + dinamik **Eskalasyon Seviyesi (Seviye 1/2/3)** göstergesi. 

YBS kriz eskalasyon akışı, iptal/erteleme kural tablosu ve karar kalitesi KPI'ları. 

## **Gelişmiş / Bonus (10–20. Saat):** 

- Ortak ekip ( `TEAM-ALPHA/BRAVO/CHARLIE` ) çakışma çözümü ve Gantt tarzı görev zaman çizelgesi. 

- Çift ikmal noktası kesintisinde ( `SUP-HUB-1` + `SUP-HUB-3` ) kombine yeniden dengeleme. 

- İnteraktif bağımlılık grafiği (düğüm/kenar renk değişimi ile yayılım görselleştirmesi). 

# **8. Teslimat Kontrol Listesi** 

- ☐ Arka hat → ön hat bağımlılık/sapma yayılımı ve yeniden dengeleme motoru 

- ☐ Gecikme süresi ve kaynak kısıtı değiştirilebilen canlı "What-If" paneli (en az 2–3 alternatif plan kıyaslamalı) 

- ☐ Seviye bazlı kriz eskalasyon akışı 

- ☐ Görev öncelik, kaynak kaydırma ve iptal-erteleme kuralları tablosu 

- ☐ Karar kalitesi ve operasyonel yönetsel metrikler + örnek veri seti 

