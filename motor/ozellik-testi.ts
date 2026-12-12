// Çalıştırma: node motor/ozellik-testi.ts
// Motoru çağıran ek özellikleri sınar: vakit, belirsizlik, acil görev, karar kaydı.
import { readFileSync } from "node:fs";
import { hesapla } from "./referans-motor.ts";
import { belirsizlik, vakit } from "./analiz.ts";
import { gorevEkle, ortalamaCeza, planFarki, type AcilGorev } from "./acil-gorev.ts";
import { kararKpi, kararOlustur } from "./karar-kaydi.ts";

const oku = (f: string) => JSON.parse(readFileSync(new URL(`../veriler/${f}`, import.meta.url), "utf8"));
const yarisma = oku("senaryo-3-entegre-verisi.json"), sunum = oku("senaryo-3-sunum.json"), kurallar = oku("kurallar.json");
let hata = 0, sayi = 0;
const bekle = (ad: string, cikan: unknown, beklenen: unknown) => { sayi++; if (JSON.stringify(cikan) !== JSON.stringify(beklenen)) { hata++; console.log(`  ✗ ${ad}: beklenen ${JSON.stringify(beklenen)}, çıkan ${JSON.stringify(cikan)}`); } };
const sahne = (id: string) => sunum.stress_test_presets.find((s: any) => s.id === id).changes;

// 1) Vakit. Değerler uç senaryolardan biliniyor: UC-22/23 (karar 5/6), PLAN bölüm 5 (12 saat), sunum senaryosu (5 ve 16 saat)
const v1 = vakit(yarisma, kurallar), v2 = vakit(sunum, kurallar);
bekle("Yarışma: son karar saati", v1.sonKararSaati, 5);
bekle("Sunum: son karar saati", [v2.sonKararSaati, v2.gecikince], [5, ["MSN-01 toleransı 1 saat aşıyor"]]);
bekle("Yarışma: dayanılan gecikme", v1.depolar.map((d) => [d.hub, d.simdiki, d.sinirVar && d.sonGecikme]), [["SUP-HUB-1", 10, 12], ["SUP-HUB-3", 4, false]]);
// HUB-3: tampon 20 + hava ikmali 25 = 45, MSN-05'e tam yeter; MSN-07 iptal edilebilir. Sevkiyat hiç gelmese de plan geçerli
bekle("Yarışma: yakıt hiç gelmese de geçerli plan var", hesapla(yarisma, kurallar, { "SUP-HUB-3.delivered_ratio": 0 }).oneriTuru, "GECERLI");
bekle("Sunum: dayanılan gecikme", v2.depolar.map((d) => [d.hub, d.simdiki, d.sonGecikme]), [["SUP-HUB-1", 10, 16]]);
bekle("Karar 3. saatteyse de son saat 5", vakit(sunum, kurallar, { karar_saati: 3 }).sonKararSaati, 5);
bekle("Hava ikmali önerilmiyorsa son saat yok", [vakit(sunum, kurallar, sahne("SAHNE-4")).sonKararSaati, vakit(sunum, kurallar, sahne("SAHNE-9")).sonKararSaati], [null, null]);
bekle("Sakin günde sapan depo yok", vakit(sunum, kurallar, sahne("SAHNE-1")).depolar, []);
bekle("Geçerli plan zaten yoksa dayanma payı yok", vakit(sunum, kurallar, sahne("SAHNE-9")).depolar.map((d) => d.sonGecikme), [null]);
bekle("Hatalı girdi", vakit(sunum, kurallar, { karar_saati: -1 }).hatalar.length > 0, true);
// Bulunan sınır motorla doğrulanır: sınırda sorun yok, bir saat sonrasında var
for (const [ad, veri, d] of [["yarışma", yarisma, v1], ["sunum", sunum, v2]] as [string, any, typeof v1][]) {
  const iyi = (c: any) => hesapla(veri, kurallar, c).planlar.some((p) => p.uygulanabilir && p.gecerli);
  for (const x of d.depolar.filter((y) => y.sinirVar)) bekle(`${ad} ${x.hub} sınırı`, [iyi({ [`${x.hub}.delay_hours`]: x.sonGecikme }), iyi({ [`${x.hub}.delay_hours`]: x.sonGecikme! + 1 })], [true, false]);
}

// 2) Belirsizlik
const b = belirsizlik(sunum, kurallar, {}, "SUP-HUB-1", 8, 16);
bekle("8-16 saat: geçerli olduğu durum sayısı", [b.satirlar.length, b.gecerliSayisi], [9, { A: 0, B: 9, C: 0 }]);
bekle("3-5 saat: C ikisinde yetiyor", belirsizlik(sunum, kurallar, { "SUP-HUB-1.delivered_ratio": 1 }, "SUP-HUB-1", 3, 5).gecerliSayisi.C, 2);
bekle("Satırlar motorla aynı", b.satirlar.map((s) => s.maliyet), b.satirlar.map((s) => { const r = hesapla(sunum, kurallar, { "SUP-HUB-1.delay_hours": s.gecikme }); return r.planlar.find((p) => p.id === r.onerilen)!.toplamMaliyet; }));
bekle("15-18 saat: sınır görülüyor", belirsizlik(sunum, kurallar, {}, "SUP-HUB-1", 15, 18).satirlar.map((s) => s.gecerliPlanVar), [true, true, false, false]);
for (const [a, c] of [[9, 8], [-1, 5], [0, 100], [1.5, 3]]) bekle(`Geçersiz aralık ${a}-${c}`, belirsizlik(sunum, kurallar, {}, "SUP-HUB-1", a, c).hatalar.length > 0, true);
bekle("Bilinmeyen depo", belirsizlik(sunum, kurallar, {}, "YOK", 1, 2).hatalar.length > 0, true);

// 3) Acil görev
const acil: AcilGorev = { ad: "Mahsur konvoya yakıt", oncelik: "HIGH", depo: "SUP-HUB-1", miktar: 20, asgari: 15, ekip: "TEAM-DELTA", saat: 8, sure: 2, tolerans: 2, saatlikCeza: 1800, iptalCezasi: 500000 };
const ekli = gorevEkle(sunum, acil), once = hesapla(sunum, kurallar), sonra = hesapla(ekli, kurallar);
bekle("Asıl veri değişmez", [sunum.frontline_missions.length, ekli.frontline_missions.length, ekli.frontline_missions[10].mission_id], [10, 11, "ACIL-1"]);
bekle("İkinci görev ayrı kimlik alır", gorevEkle(ekli, acil).frontline_missions[11].mission_id, "ACIL-2");
bekle("İptal hakkı önceliğe göre", (["STRATEGIC", "HIGH", "NORMAL", "DEFERRABLE"] as const).map((o) => gorevEkle(sunum, { ...acil, oncelik: o }).frontline_missions[10].can_be_cancelled), [false, false, true, true]);
// Hava ikmaliyle 110 bidon var. 48 + 58 stratejiklere gider, 4 kalır; 20'lik acil görev 14. saatteki sevkiyatı bekler: 6 saat gecikme, tolerans 2
const a1 = sonra.planlar[1].gorevler.find((g) => g.id === "ACIL-1")!;
bekle("Acil görev stratejik görevin payını alamaz", [a1.baslangic, a1.toleransAsimi, sonra.planlar[1].korunanStratejik], [14, 4, 2]);
bekle("Geçerli plan kalmayınca Kriz Masası", [sonra.oneriTuru, sonra.eskalasyon.seviye], ["EN_AZ_ZARARLI", 3]);
bekle("Farkı yalnızca acil görev yaratıyor", planFarki(once, hesapla(gorevEkle(sunum, { ...acil, depo: "SUP-HUB-2", miktar: 1, asgari: 1, ekip: "TEAM-DELTA", saat: 8 }), kurallar)), []);
const ekipCakisir = hesapla(gorevEkle(sunum, { ...acil, depo: "SUP-HUB-2", miktar: 1, asgari: 1, ekip: "TEAM-DELTA", saat: 16, sure: 3, tolerans: 0 }), kurallar);
bekle("Aynı ekipteki görev geriye kayar", planFarki(once, ekipCakisir).map((f) => [f.id, f.onceki, f.yeni]), [["MSN-06", 17, 19], ["MSN-08", 21, 22], ["MSN-10", 26, 26]].slice(0, 2));
bekle("Hatalı acil görev reddedilir", [{ miktar: 0 }, { asgari: 30 }, { depo: "YOK" }, { sure: -1 }, { oncelik: "ACIL" as any }].map((x) => hesapla(gorevEkle(sunum, { ...acil, ...x }), kurallar).hatalar.length > 0), [true, true, true, true, true]);
bekle("Önerilen ceza, aynı öncelikteki görevlerin ortalaması", ortalamaCeza(yarisma, "HIGH"), { saatlik: 7000, iptal: 78333 });

// 4) Karar kaydı
const t0 = 1_000_000, dk = 60_000, kayit = (s: any, x: any) => kararOlustur(s, { senaryo: "x", tespit: t0, karar: t0 + 4 * dk, secilen: s.onerilen, gerekce: "", ...x });
const onay = kayit(once, {}), geç = kayit(once, { karar: t0 + 12 * dk });
bekle("Onay kaydı", [onay.hata, onay.kayit?.tur, onay.kayit?.seviye, onay.kayit?.sureDk, onay.kayit?.slaUygun], [undefined, "ONAY", 3, 4, true]);
bekle("SLA aşımı", geç.kayit?.slaUygun, false);
bekle("SLA sınırı dahildir", kayit(once, { karar: t0 + 10 * dk }).kayit?.slaUygun, true);
bekle("Revizyonda gerekçe zorunlu", [kayit(once, { secilen: "C" }).hata, kayit(once, { secilen: "C", gerekce: "   " }).hata].every(Boolean), true);
const rev = kayit(once, { secilen: "C", gerekce: "Uçuş riski yüksek" });
bekle("Revizyon kaydı", [rev.kayit?.tur, rev.kayit?.onerilen, rev.kayit?.secilen], ["REVIZYON", "B", "C"]);
const uc30 = hesapla(sunum, kurallar, { "SUP-HUB-1.delay_hours": 4, "SUP-HUB-1.delivered_ratio": 1 });
bekle("Seçilen plan daha yüksek makam isterse o makam yazılır", [uc30.eskalasyon.seviye, kayit(hesapla(sunum, kurallar, { "SUP-HUB-1.delay_hours": 4, "SUP-HUB-1.delivered_ratio": 1, max_rebalancing_budget_usd: 0 }), { secilen: "B", gerekce: "Hız" }).kayit?.seviye], [2, 3]);
bekle("Uygulanamayan plan seçilemez", !!kayit(hesapla(sunum, kurallar, sahne("SAHNE-10")), { secilen: "B", gerekce: "x" }).hata, true);
bekle("Seviye 0'da onay yok", !!kayit(hesapla(sunum, kurallar, sahne("SAHNE-1")), {}).hata, true);
bekle("Karar tespitten önce olamaz", !!kayit(once, { karar: t0 - 1 }).hata, true);
bekle("KPI", kararKpi([onay.kayit!, geç.kayit!, rev.kayit!, onay.kayit!]), { karar: 4, ortalamaSureDk: 6, slaUyumOrani: 0.75, kabulOrani: 0.75 });
bekle("Kayıt yokken KPI boş", kararKpi([]), { karar: 0, ortalamaSureDk: null, slaUyumOrani: null, kabulOrani: null });

console.log(`Ek özellikler: ${sayi} kontrol`);
console.log(hata ? `ÖZELLİK SONUCU: ${hata} sapma` : "ÖZELLİK SONUCU: hepsi geçti");
process.exitCode = hata ? 1 : 0;
