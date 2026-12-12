**AUTODEFENSE — Akıllı Savunma Lojistiği ve Kriz Anı Tedarik Zinciri Yönetimi (24 Saatlik HSD × YBS Sprint Kitapçığı)** 

Bu paket, **12–13 Aralık (12.00–12.00)** tarihli **AUTODEFENSE** 24 saatlik hackathonunda takımların ilk saatlerde kapsam tartışmasıyla vakit kaybetmeden doğrudan **karar motoru** , **süreç dönüşümü** ve **canlı simülasyon ekranına** odaklanabilmesi için hazırlanmıştır. 

Sprint, iki ana kulvara ( **Arka Hat** ve **Ön Hat** ) ve bunların kesişimine dağılan **3 net senaryo** üzerinden yürütülür. Her senaryoda **HSD** (algoritma, optimizasyon, canlı simülasyon) ile **YBS** (iş kuralları, süreç dönüşümü, yetki sınırları, KPI) disiplinlerinin üreteceği somut çıktılar ve jüri değerlendirme kriterleri açıkça tanımlanmıştır. 

# **Doküman Haritası** 

|**Doküman / Dosya**|**İçerik**|
|---|---|
|**Sprint Akış ve Özet Rehberi (PDF)**|**İlk bunu okuyun!**2 sayfada ne istiyoruz, ne yapılacak, 24 saatlik akış ve ne çıkacak özeti|
|**Senaryo 1 — Arka Hat**|Kriz Anında Otonom Tedarik ve Alternatif Rota Karar Sistemi|
|**Senaryo 2 — Ön Hat**|Çoklu-Kaynak ve Saha İhtiyaç Önceliklendirme Motoru|
|**Senaryo 3 — Arka Hat → Ön Hat**|Tedarik–Saha Bağlantılı Kesinti ve Yeniden Dengeleme Senaryosu|
|**Değerlendirme ve Kurallar**|24 saatlik zaman çizelgesi, kontrol noktaları, teslimat listesi ve 100 puanlık jüri rubriği|
|**Veri Seti 1 — Arka Hat (JSON)**|5 kritik bileşen, 6 tedarikçi, kesinti olayı, yetki kuralları ve 3 "What-If" stres testi|
|**Veri Seti 2 — Ön Hat (JSON)**|10 saha talebi, 4 kısıtlı araç/ekip, ağırlıklar, HITL tetikleyicileri ve 3 "What-If" testi|
|**Veri Seti 3 — Entegre (JSON)**|3 ikmal düğümü, 8 ön hat görevi, ortak ekipler, eskalasyon kuralları ve 3 "What-If" testi|
|**YBS Süreç ve Yetki Şablonları**|Doldurulabilir As-Is → To-Be diyagramı, Yetki Matrisi, HITL, İptal/Erteleme ve KPI şablonları|



# **Senaryoların Karşılaştırmalı Özeti** 

|**Özellik**|**Senaryo 1 (Arka Hat)**|**Senaryo 2 (Ön Hat)**|**Senaryo 3 (Arka Hat → Ön Hat)**|
|---|---|---|---|
|**Odak Kulvarı**|Tedarik Zinciri & Lojistik|Saha Operasyonu & Komuta-Kontrol<br>(C2)|Uçtan Uca Tedarik–Saha Entegrasyonu|
|**Temel Kriz**|Liman/rota kesintisi nedeniyle kritik<br>bileşen darboğazı|Eşzamanlı çoklu saha talebine karşı kısıtlı<br>ekip/araç|Arka hat ikmal gecikmesinin ön hat<br>görev planını bozması|
|**HSD**<br>**Çekirdeği**|Kısıtlı kaynak/maliyet optimizasyonu &<br>risk skorlama + canlı simülasyon|Öncelik puanlama & kaynak atama/rota<br>algoritması + canlı operasyon ekranı|Sapma yayılım analizi & yeniden<br>dengeleme motoru + "What-If" paneli|
|**YBS**|As-Is → To-Be süreç dönüşümü +|Talep sınıflandırma/öncelik kuralları +|Kriz eskalasyon akışı + iptal/erteleme|
|**Çekirdeği**|bütçe/kritiklik yetki matrisi|insan müdahalesi tetikleyicileri + KPI|kuralları + karar kalitesi metrikleri|
|**Temel Karar**<br>**Sorusu**|_Hangi tedarikçiden, hangi rotayla, ne_<br>_zaman, kimin onayıyla?_|_Hangi saha talebine, hangi araç/ekip,_<br>_hangi sırayla?_|_Bu gecikme hangi görevi vurur, neyi_<br>_erteleyip neyi kaydırmalıyız?_|



# **HSD × YBS Entegrasyon İlkesi** 

Bu sprintte **iki ayrı proje değil, tek bir bütünleşik karar sistemi** beklenir: 

1. **Kurallar Koda Yansımalıdır:** YBS tarafının tanımladığı bütçe eşikleri, eskalasyon sınırları, öncelik ağırlıkları veya iptal/erteleme kuralları yalnızca dokümanda kalmamalı; HSD tarafının karar motoru ve simülasyon arayüzünde **çalışır parametre/kural** olarak yer almalıdır. 

2. **Simülasyon Karar Vermeyi Desteklemelidir:** Arayüz yalnızca statik grafikler göstermemelidir. Jüri sunumu sırasında kritik bir parametre (stok, gecikme süresi, araç sayısı, maliyet vb.) değiştirildiğinde sistemin **yeni öneriyi ve tetiklenen yetki/eskalasyon seviyesini anlık güncellemesi** zorunludur. 

3. **Şeffaf ve Açıklanabilir Karar (Explainability):** Sistem sadece "A tedarikçisini seç" veya "3. görevi ertele" dememeli; _neden_ bu kararı verdiğini (skor kırılımı, ihlal edilen kısıt, maliyet/süre takası) yöneticiye anlaşılır biçimde sunmalıdır. 

**İlk 2 Saat İçin Hızlı Başlangıç Rehberi** 

Takımların zaman kaybetmemesi için ilk 2 saatte şu 4 adımı tamamlaması önerilir: 

1. **Senaryo ve Varsayım Kilitleme (0–30 dk):** Seçilen senaryodaki temel kısıtları, örnek veri şemasını ve kapsama alınacak/alınmayacak (out-of-scope) sınırları netleştirin. 

2. **Karar Kuralları & Veri Sözleşmesi (30–75 dk):** YBS ve HSD birlikte tek bir veri sözleşmesi (JSON/CSV alanları) ve temel iş kuralları (eşikler, ağırlıklar, yetki seviyeleri) üzerinde anlaşın. 

3. **Paralel Üretim Başlangıcı (75–120 dk):** 

**HSD:** Örnek veri setiyle çalışan ilk karar motoru iskeletini (MVP) ayağa kaldırır. 

**YBS:** As-Is → To-Be akışını, yetki/eskalasyon matrisini ve KPI tablosunu taslak haline getirir. 

1. **Hizalama Kontrolü (2. Saat Sonu):** YBS'nin ürettiği kuralların HSD motorundaki parametrelere birebir oturduğunu doğrulayın. 

