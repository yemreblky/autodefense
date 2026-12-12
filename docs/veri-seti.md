# Gerçekçi veri seti: seviyeler, öncelikler ve şirkete etkisi

Bu dosyayı `motor/gercekci-test.ts` yazar; elle değiştirmeyin. Gerçekçi set yarışma verisi **değildir**, onun yanında ek test olarak kullanılır.

## 1. Hangi görev hangi seviyeyi tetikler?

Görev tek başına etkilendiğinde. Stok/ekip kaydırma veya hava ikmali eklenirse seviye en az 2 olur. Önce küçük öncelik numarası korunur.

### Yarışma verisi
| Görev | Ad | Öncelik | Tolerans | Tolerans içinde | Tolerans aşılınca | Yapılamazsa | Saatlik gecikme | İptal |
|---|---|---|---|---|---|---|---|---|
| MSN-01 | Kuzey İleri Gözetleme Noktası Devreye Alma | 1 Stratejik | 2 sa | 2 | 3 | 3 | 14.000 $ | 180.000 $ |
| MSN-02 | Doğu Mobil Radar Enerji Takviyesi | 1 Stratejik | 3 sa | 2 | 3 | 3 | 12.000 $ | 150.000 $ |
| MSN-03 | Güney Komuta Haberleşme Ağı Genişletme | 2 Yüksek | 4 sa | 2 | 2 | 3 | 7.500 $ | 85.000 $ |
| MSN-04 | Kuzey Sektörü Otonom İHA Şarj İstasyonu | 2 Yüksek | 5 sa | 2 | 2 | 3 | 6.500 $ | 72.000 $ |
| MSN-05 | Batı Saha Destek Üssü Yakıt İkmali | 2 Yüksek | 4 sa | 2 | 2 | 3 | 7.000 $ | 78.000 $ |
| MSN-06 | Doğu Sensör Kalibrasyonu ve Test | 3 Normal | 8 sa | 1 | 2 | 1 | 2.500 $ | 24.000 $ |
| MSN-07 | Yedek Jeneratör Saha Kurulumu | 3 Normal | 10 sa | 1 | 2 | 1 | 2.200 $ | 20.000 $ |
| MSN-08 | Eğitim ve Yedek Batarya Depolama | 4 Ertelenebilir | 18 sa | 1 | 2 | 1 | 600 $ | 5.000 $ |

### Gerçekçi set
| Görev | Ad | Öncelik | Tolerans | Tolerans içinde | Tolerans aşılınca | Yapılamazsa | Saatlik gecikme | İptal |
|---|---|---|---|---|---|---|---|---|
| MSN-01 | Kuzey Radar Mevzii Enerji Beslemesi | 1 Stratejik | 2 sa | 2 | 3 | 3 | 6.407 $ | 3.720.000 $ |
| MSN-02 | Komuta Merkezi Şifreli Haberleşme | 1 Stratejik | 3 sa | 2 | 3 | 3 | 6.157 $ | 2.790.000 $ |
| MSN-03 | İHA Şarj İstasyonu | 2 Yüksek | 5 sa | 2 | 2 | 3 | 1.925 $ | 1.240.000 $ |
| MSN-04 | Batı Üssü Yakıt İkmali | 2 Yüksek | 4 sa | 2 | 2 | 3 | 1.842 $ | 930.000 $ |
| MSN-05 | Radar Yedek Jeneratör Bağlantısı | 2 Yüksek | 6 sa | 2 | 2 | 3 | 2.009 $ | 1.550.000 $ |
| MSN-06 | Haberleşme Röle Hattı | 2 Yüksek | 5 sa | 2 | 2 | 3 | 1.842 $ | 930.000 $ |
| MSN-07 | Sensör Kalibrasyonu | 3 Normal | 8 sa | 1 | 2 | 1 | 403 $ | 310.000 $ |
| MSN-08 | Üs Yedek Jeneratör Kurulumu | 3 Normal | 10 sa | 1 | 2 | 1 | 420 $ | 372.000 $ |
| MSN-09 | Devriye Araçları Yakıt Dolumu | 3 Normal | 8 sa | 1 | 2 | 1 | 387 $ | 248.000 $ |
| MSN-10 | Eğitim Batarya Deposu | 4 Ertelenebilir | 10 sa | 1 | 2 | 1 | 172 $ | 46.500 $ |

## 2. Hangi olay şirketi batırır?

Hücreler: **müdahale edilmezse → önerilen planla**. Batma ölçütü: zarar özkaynağı aşar.

| Olay | Ne oldu | Seviye | Plan | Müdahalesiz zarar | Planla maliyet | Küçük | Orta | Büyük |
|---|---|---|---|---|---|---|---|---|
| GR-01 | Sapma yok | 0 | C | 0 $ | 0 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-02 | Batarya 1 saat geç, görevlerden önce geliyor | 0 | C | 0 $ | 0 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-03 | Jeneratör 4 saat geç, tampon ilk görevi karşılamıyor ama zamanında geliyor | 0 | C | 0 $ | 0 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-04 | Yakıt %80 geldi, toplam yetiyor | 0 | C | 0 $ | 0 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-05 | Yalnız eğitim deposuna batarya yetmiyor | 1 | A | 46.500 $ | 46.500 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-06 | Devriye yakıtı eksik | 1 | A | 248.000 $ | 0 $ | Özkaynak erir → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-07 | Devriye yakıtı eksik, hava ikmali yok | 1 | A | 248.000 $ | 0 $ | Özkaynak erir → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-08 | Radar bağlantısı 2 saat uzuyor, sensör görevi ekip bekliyor | 1 | C | 806 $ | 806 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-09 | Batarya 4 saat geç | 2 | C | 12.814 $ | 12.814 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-10 | Telsiz 5 saat geç | 2 | C | 20.313 $ | 20.313 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-11 | Yakıt 6 saat geç | 2 | C | 7.788 $ | 7.788 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-12 | Jeneratör 8 saat geç | 2 | C | 10.489 $ | 10.489 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-13 | Jeneratör 12 saat geç, HIGH toleransı aşılıyor | 2 | A | 24.053 $ | 3.780 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-14 | İkinci yakıt partisi 24 saat geç, NORMAL tolerans aşılıyor | 2 | B | 3.870 $ | 60.000 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-15 | Batarya 5 saat geç | 3 | B | 23.155 $ | 60.000 $ | Kârdan → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-16 | Batarya 10 saat geç | 3 | B | 76.816 $ | 60.000 $ | Nakit sıkışır → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-17 | Batarya 24 saat geç | 3 | B | 576.134 $ | 370.860 $ | Özkaynak erir → Özkaynak erir | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-18 | Batarya yarım geldi, 10 saat geç | 3 | B | 431.360 $ | 60.000 $ | Özkaynak erir → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-19 | Telsiz 12 saat geç | 3 | B | 76.306 $ | 45.610 $ | Nakit sıkışır → Kârdan | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-20 | Jeneratör hiç gelmiyor, hava ikmali mümkün değil | 3 | A (en az zararlı) | 1.922.000 $ | 1.922.000 $ | **BATAR** → **BATAR** | Özkaynak erir → Özkaynak erir | Kârdan → Kârdan |
| GR-21 | Yakıt hiç gelmiyor | 3 | B | 1.550.000 $ | 308.000 $ | **BATAR** → Özkaynak erir | Özkaynak erir → Kârdan | Kârdan → Kârdan |
| GR-22 | Batarya ve yakıt 12 saat geç | 3 | B | 121.943 $ | 120.000 $ | Özkaynak erir → Özkaynak erir | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-23 | Batarya ve telsiz 12 saat geç | 3 | B | 174.954 $ | 105.610 $ | Özkaynak erir → Özkaynak erir | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-24 | Dört ikmal noktası birden 12 saat geç | 3 | B | 198.249 $ | 169.390 $ | Özkaynak erir → Özkaynak erir | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-25 | Alpha ekibi kullanılamıyor | 3 | A (en az zararlı) | 6.510.000 $ | 6.510.000 $ | **BATAR** → **BATAR** | Özkaynak erir → Özkaynak erir | Nakit sıkışır → Nakit sıkışır |
| GR-26 | Delta ekibi kullanılamıyor | 3 | A (en az zararlı) | 1.906.500 $ | 1.906.500 $ | **BATAR** → **BATAR** | Özkaynak erir → Özkaynak erir | Kârdan → Kârdan |
| GR-27 | Batarya 10 saat geç, hava ikmali fiyatı 3 kat | 3 | B | 76.816 $ | 180.000 $ | Nakit sıkışır → Özkaynak erir | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-28 | Batarya 10 saat geç, kötü hava nedeniyle uçuş yok | 3 | A (en az zararlı) | 76.816 $ | 76.816 $ | Nakit sıkışır → Nakit sıkışır | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-29 | Batarya 10 saat geç, karar 4 saat gecikti | 3 | B | 76.816 $ | 66.407 $ | Nakit sıkışır → Nakit sıkışır | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-30 | Batarya 10 saat geç, karar 12 saat gecikti | 3 | A (en az zararlı) | 76.816 $ | 76.816 $ | Nakit sıkışır → Nakit sıkışır | Kârdan → Kârdan | Kârdan → Kârdan |
| GR-31 | Batarya ve telsiz hiç gelmiyor | 3 | B | 10.276.500 $ | 452.900 $ | **BATAR** → Özkaynak erir | **BATAR** → Kârdan | Özkaynak erir → Kârdan |
| GR-32 | Batarya ve telsiz hiç gelmiyor, tampon da boş | 3 | B (en az zararlı) | 10.586.500 $ | 2.622.900 $ | **BATAR** → **BATAR** | **BATAR** → Özkaynak erir | Özkaynak erir → Kârdan |
| GR-33 | Aynı kriz, uçuş da yok | 3 | A (en az zararlı) | 10.586.500 $ | 10.586.500 $ | **BATAR** → **BATAR** | **BATAR** → **BATAR** | Özkaynak erir → Özkaynak erir |
| GR-34 | Hiçbir ikmal gelmiyor, tampon var | 3 | B | 11.826.500 $ | 1.132.900 $ | **BATAR** → **BATAR** | **BATAR** → Özkaynak erir | Özkaynak erir → Kârdan |
| GR-35 | Tam çöküş: ikmal, tampon ve uçuş yok | 3 | A (en az zararlı) | 12.136.500 $ | 12.136.500 $ | **BATAR** → **BATAR** | **BATAR** → **BATAR** | Özkaynak erir → Özkaynak erir |
| GR-36 | Jeneratör hiç gelmiyor, küçük işletmenin özkaynağı dayanma gücü girildi | 3 | A (en az zararlı) | 1.922.000 $ | 1.922.000 $ | **BATAR** → **BATAR** | Özkaynak erir → Özkaynak erir | Kârdan → Kârdan |

### Yarışma verisi
| Olay | Müdahalesiz zarar | Planla maliyet | Küçük | Orta | Büyük |
|---|---|---|---|---|---|
| Başlangıç krizi | 296.000 $ | 75.500 $ | Özkaynak erir → Nakit sıkışır | Kârdan → Kârdan | Kârdan → Kârdan |
| TEST-3A | 636.000 $ | 129.900 $ | Özkaynak erir → Özkaynak erir | Nakit sıkışır → Kârdan | Kârdan → Kârdan |
| TEST-3B | 322.500 $ | 75.500 $ | Özkaynak erir → Nakit sıkışır | Kârdan → Kârdan | Kârdan → Kârdan |
| TEST-3C | 436.200 $ | 105.700 $ | Özkaynak erir → Özkaynak erir | Kârdan → Kârdan | Kârdan → Kârdan |

## 3. Örnek şirketler

| Şirket | Yıllık net kâr | Nakit (varsayım) | Özkaynak |
|---|---|---|---|
| Küçük işletme (100 milyon TL ciro) | 60.529 $ | 98.261 $ | 917.754 $ |
| Orta işletme (1 milyar TL ciro) | 605.285 $ | 982.606 $ | 9.177.539 $ |
| Büyük işletme (10 milyar TL ciro, varsayım) | 6.052.852 $ | 9.826.059 $ | 91.775.392 $ |

## 4. Fiyat kaynakları

| Kalem | Değer | Güven | Kaynak |
|---|---|---|---|
| Batarya (BB-2590 tipi, 251 Wh) | 523 $/adet | orta | [Satıcı liste fiyatı](https://www.thesupplynet.com/bb-2590-hi-capacity-battery-251-wh) |
| Şifreli el telsizi (AN/PRC-152A tipi) | 17.500 $/adet | düşük | [15.000-20.000 $ aralığının ortası; satıcı rehberi, sayfası doğrulanamadı](https://electronics.alibaba.com/buyingguides/us-military-walkie-talkie-guide-what-civilians-should-know) |
| Motorin | 1,68 $/litre | yüksek | [İstanbul 85,50 TL (8 Aralık 2026), kur 50,89](https://paratic.com/motorine-5-72-tl-indirim-geldi-litre-fiyati-85-50-tlye-geriledi/) |
| Römorklu jeneratör 100 kW | 90.000 $/adet | orta | [2026 model satıcı ilanı](https://surplusrecord.com/listing/100kw-wanco-wsp140-trailer-mounted-tier-4f-sound-attenuated-enclosure-277-480v-0-hours-2026-90k-1160431/) |
| An-12 kargo uçağı kiralama | 10.000 $/uçuş saati | orta | [8.600-10.000+ $ aralığının üstü](https://www.aircharterservice.com/aircraft-guide/cargo/antonov-ukraine/antonovan-12) |
| An-26 kargo uçağı kiralama | 5.600 $/uçuş saati | orta | [3.900-5.600 $ aralığının üstü](https://aviapages.com/aircraft-type/an-26-an26/) |
| CH-47F yük helikopteri | 8.089 $/uçuş saati | orta | [ABD savunma ücreti (federal olmayan kullanıcı), ikincil kaynak, 2025](https://militarymachine.com/chinook-helicopter-cost) |
| UH-60M helikopter | 5.087 $/uçuş saati | orta | [ABD savunma ücreti (federal olmayan kullanıcı), ikincil kaynak, 2025](https://militarymachine.com/black-hawk-helicopter-cost) |
| Kamu mal alımı gecikme cezası | 0,002 sözleşme bedeli/gün | orta | [Makina ve Kimya Endüstrisi Kurumu genelgesi, 2008; en düşük oran](https://www.lexpera.com.tr/mevzuat/genelgeler/2557-sayili-genelge-2557) |
| Kesin teminat | 0,06 sözleşme bedeline oran | orta | [4734 sayılı Kanun m. 43](https://www.lexpera.com.tr/resmi-gazete/metin/kamu-ihale-sozlesmeleri-kanunu-24648-4735) |
| KOBİ ciro/bilanço üst sınırı | 1.000.000.000 TL | yüksek | [Ağustos 2025 değişikliği](https://www.bloomberght.com/kobi-taniminda-degisiklik-3754346) |
| İmalatçı net kâr marjı 2025 | 0,0308 ciroya oran | yüksek | [TCMB verisini aktaran haber](https://www.ekonomigazetesi.com/ekonomi/imalatcinin-3-yillik-hasar-kaydi-agir-oldu-89349) |
| İmalatçı borç/varlık oranı 2025 | 0,533 varlığa oran | yüksek | [TCMB verisini aktaran haber](https://www.ekonomigazetesi.com/ekonomi/imalatcinin-3-yillik-hasar-kaydi-agir-oldu-89349) |
| Dolar kuru | 50,8851 TL | yüksek | [TCMB gösterge satış kuru, 3 Aralık 2026](https://www.hisse.net/haber/amp/2026-doviz-karnesi-yilbasindan-bugune-euro-ve-dolarda-aylik-degisim-110164) |

## 5. Varsayımlarımız

- Acil uçuş çarpanı 1,5
- Uçuş süresi: uçak 4 saat, helikopter 3 saat (konumlanma dahil)
- Ekip bekleme 320 $/saat (8 kişi x 40 $), ertelenebilir görevde 160 $
- Stratejik görev gecikince boşluk UH-60M ile kapatılır (5.087 $/saat), HIGH görevde bunun %25'i
- Saatlik ceza = bekleme + boşluk kapatma + sözleşme x binde 2 / 24
- İptal bedeli = sözleşme x (%6 kesin teminat + %25 elde kalan stok). %25 kaynaksız varsayımdır
- Görevlerin sözleşme bedelleri (toplam 39,15 milyon $, orta işletmenin yaklaşık 2 yıllık işi)
- Şirketin varlığı cirosuna eşit, nakdi cironun %5'i, büyük işletmenin cirosu 10 milyar TL
