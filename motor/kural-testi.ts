// Çalıştırma: node motor/kural-testi.ts
// Büyük zararın eskalasyona yansımasını, makam bilgisini, bilinmeyen girdileri ve bozuk kuralları sınar.
import { readFileSync } from "node:fs";
import { hesapla } from "./referans-motor.ts";

const oku = (f: string) => JSON.parse(readFileSync(new URL(`../veriler/${f}`, import.meta.url), "utf8"));
const veri = oku("senaryo-3-entegre-verisi.json"), kurallar = oku("kurallar.json");
let hata = 0, sayi = 0;
const bekle = (ad: string, kosul: boolean, cikan: unknown) => { sayi++; if (!kosul) { hata++; console.log(`  ✗ ${ad}: ${JSON.stringify(cikan)}`); } };
/** hesapla çökerse test durmaz, çökme metnini hata olarak döner. */
const dene = (v: any, k: any, c: any = {}): any => { try { return hesapla(v, k, c); } catch (e) { return { hatalar: [`ÇÖKTÜ: ${(e as Error).message}`] }; } };
const oneri = (r: any) => r.planlar.find((p: any) => p.id === r.onerilen);
const reddedilir = (ad: string, r: any, kod: string) => bekle(ad, r.hatalar.length > 0 && r.hatalar.every((h: string) => h.startsWith(kod)), r.hatalar);

// Değişmemesi gereken başlangıç krizi
const ilk = dene(veri, kurallar), ilkB = ilk.planlar[1];
bekle("Başlangıç krizi", ilk.mudahalesizMaliyet === 296000 && ilkB.toplamMaliyet === 75500 && ilk.krizEskalasyonu.seviye === 3 && ilk.krizEskalasyonu.kuralId === "ESK-3A" && ilkB.planSonrasiEskalasyon.seviye === 2 && ilk.mudahalesizYikici === false && ilkB.yikici === false,
  [ilk.mudahalesizMaliyet, ilkB.toplamMaliyet, ilk.krizEskalasyonu, ilkB.planSonrasiEskalasyon.seviye, ilk.mudahalesizYikici, ilkB.yikici]);

// 1) Yalnızca MSN-07 iptal oluyor; seviyeyi önceliği değil, zararın büyüklüğü belirlemeli
const taban = { "SUP-HUB-1.delay_hours": 0, "SUP-HUB-1.delivered_ratio": 1, "SUP-HUB-3.delay_hours": 0, "SUP-HUB-3.delivered_ratio": 0.49, "SUP-HUB-3.emergency_airlift_available": false };
const zararlar: [number, number | undefined, number, boolean, string][] = [
  [999_999, undefined, 1, false, "ESK-1A"], [1_000_000, undefined, 3, false, "ESK-3D"], [9_999_999, undefined, 3, false, "ESK-3D"], [10_000_000, undefined, 3, true, "ESK-3D"],
  [500_000_000, undefined, 3, true, "ESK-3D"], [20_000, 20_000, 3, true, "ESK-3E"], [20_000, 20_001, 1, false, "ESK-1A"],
];
for (const [ceza, guc, seviye, yikici, kural] of zararlar) {
  const c = { ...taban, "MSN-07.cancellation_penalty_usd": ceza, ...(guc === undefined ? {} : { kurum_dayanma_gucu_usd: guc }) }, ad = `İptal ${ceza}, dayanma gücü ${guc ?? "yok"}`;
  const r = dene(veri, kurallar, c), cikan = r.hatalar.length ? r.hatalar : [r.krizEskalasyonu.seviye, r.eskalasyon.seviye, r.krizEskalasyonu.kuralId, r.mudahalesizYikici];
  bekle(ad, JSON.stringify(cikan) === JSON.stringify([seviye, seviye, kural, yikici]), cikan);
  // MSN-05 kısılamazsa zarar önlenemez: plan sonrası da aynı seviye ve işaret çıkmalı
  const s = dene(veri, kurallar, { ...c, "MSN-05.min_partial_units": 45 }), p = s.hatalar.length ? null : oneri(s), kalan = p ? [p.planSonrasiEskalasyon.seviye, p.yikici] : s.hatalar;
  bekle(`${ad}, zarar önlenemiyor`, JSON.stringify(kalan) === JSON.stringify([seviye, yikici]), kalan);
}

// HIGH görev zararı yıkıcı olmaktan çıkarmak için kısılabilir, yalnızca para tasarrufu için kısılmaz
const istisna = (ad: string, c: any, beklenen: [string, string, number, boolean]) => {
  const r = dene(veri, kurallar, { ...taban, ...c }), p = r.hatalar.length ? null : oneri(r), kapsam = (id: string) => p.gorevler.find((g: any) => g.id === id).kapsam;
  const cikan = p ? [kapsam("MSN-05"), kapsam("MSN-07"), p.cezaMaliyeti, p.yikici] : r.hatalar;
  bekle(`İstisna: ${ad}`, JSON.stringify(cikan) === JSON.stringify(beklenen), cikan);
};
const M7 = "MSN-07.cancellation_penalty_usd";
istisna("500 milyon $ önleniyor", { [M7]: 500_000_000 }, ["KISMI", "KISMI", 0, false]);
istisna("tam 10 milyon $ önleniyor", { [M7]: 10_000_000 }, ["KISMI", "KISMI", 0, false]);
istisna("eşiğin 1 $ altında HIGH kısılmıyor", { [M7]: 9_999_999 }, ["TAM", "STOK_YOK", 9_999_999, false]);
istisna("dayanma gücü aşılınca da çalışıyor", { [M7]: 20_000, kurum_dayanma_gucu_usd: 20_000 }, ["KISMI", "KISMI", 0, false]);
istisna("kısmak zararı yıkıcı olmaktan çıkarmıyorsa HIGH kısılmıyor", { [M7]: 500_000_000, "MSN-06.duration_hours": 30, "MSN-06.cancellation_penalty_usd": 10_000_000 }, ["TAM", "STOK_YOK", 510_000_000, true]);
// Stratejik görev, yıkıcı zararı önlemek için bile kısılmaz (MSN-05 burada stratejik sayılıyor)
istisna("stratejik görev kısılmıyor", { [M7]: 500_000_000, "MSN-05.priority": "STRATEGIC" }, ["TAM", "STOK_YOK", 500_000_000, true]);
// Ek harcama kalan zarara girmez; plan zararı azaltınca işaret kalkar
const ucus = dene(veri, kurallar, { "SUP-HUB-1.emergency_airlift_cost_usd": 50_000_000 });
bekle("Ek harcama zarar sayılmaz", oneri(ucus).yikici === false && !oneri(ucus).planSonrasiEskalasyon.tetiklenenler.includes("ESK-3D"), oneri(ucus).planSonrasiEskalasyon);
const azalan = dene(veri, kurallar, { "MSN-01.delay_penalty_per_hour_usd": 2_000_000 });
bekle("Plan yıkıcı zararı önler", azalan.mudahalesizYikici === true && oneri(azalan).yikici === false, [azalan.mudahalesizYikici, oneri(azalan).yikici]);
for (const x of [0, -1, NaN, "5", null]) reddedilir(`Dayanma gücü ${String(x)}`, dene(veri, kurallar, { kurum_dayanma_gucu_usd: x }), "GECERSIZ_SAYI");

// Kısmi yürüyen stratejik görev, kimsenin kullanmadığı malzemeyi alır; hiçbir görev bu yüzden gecikmez
const birimler = (c: any) => { const r = dene(veri, kurallar, c); return r.hatalar.length ? r.hatalar : oneri(r).gorevler.filter((g: any) => g.oncelik === "STRATEGIC").map((g: any) => g.birim); };
const artan = (ad: string, c: any, beklenen: number[]) => bekle(`Artan malzeme: ${ad}`, JSON.stringify(birimler(c)) === JSON.stringify(beklenen), birimler(c));
artan("başlangıçta 45 bataryanın 45'i", {}, [24, 21]);
artan("tam sınırda artan yok", { "local_buffer_inventory.SUP-HUB-1": 14 }, [24, 20]);
artan("MSN-04'ün payına dokunulmaz", { "SUP-HUB-1.delay_hours": 0, "SUP-HUB-1.delivered_ratio": 0.2 }, [24, 22]);

// ESK-3F: geçerli olmayan planı her zaman Seviye 3 onaylar; geçerli planı etkilemez
const gecersizPlan = (ad: string, c: any, beklenen: [boolean, number, number, boolean]) => {
  const r = dene(veri, kurallar, c), p = r.hatalar.length ? null : oneri(r), cikan = p ? [p.gecerli, p.planSonrasiEskalasyon.seviye, r.eskalasyon.seviye, p.planSonrasiEskalasyon.tetiklenenler.includes("ESK-3F")] : r.hatalar;
  bekle(`Geçersiz plan: ${ad}`, JSON.stringify(cikan) === JSON.stringify(beklenen), cikan);
};
const tamIkmal = { "SUP-HUB-1.delay_hours": 0, "SUP-HUB-1.delivered_ratio": 1, "SUP-HUB-3.delay_hours": 0, "SUP-HUB-3.delivered_ratio": 1 };
gecersizPlan("UC-30, kriz Seviye 2 ama onay 3", { ...tamIkmal, "MSN-02.duration_hours": 12 }, [false, 3, 3, true]);
gecersizPlan("TEST-3A", { "SUP-HUB-1.delay_hours": 18 }, [false, 3, 3, true]);
gecersizPlan("başlangıç krizi geçerli", {}, [true, 2, 3, false]);
gecersizPlan("UC-02 geçerli, Seviye 2 kalır", { "SUP-HUB-1.delay_hours": 4, "SUP-HUB-1.delivered_ratio": 1 }, [true, 2, 2, false]);

// Ekip hazır olma saati: ekip varmadan işi başlamaz; girilmezse hiçbir şey değişmez
const bravo = (saat: unknown) => dene(veri, kurallar, { ...tamIkmal, "TEAM-BRAVO.ready_hour": saat });
const basla = (r: any) => (r.hatalar.length ? r.hatalar : r.mudahalesizEtki.filter((g: any) => ["MSN-02", "MSN-03", "MSN-06"].includes(g.id)).map((g: any) => g.baslangic));
bekle("Bravo 0. saatte hazır", JSON.stringify(basla(bravo(0))) === "[8,12,17]", basla(bravo(0)));
bekle("Bravo 10. saatte varıyor", JSON.stringify(basla(bravo(10))) === "[10,13,17]", basla(bravo(10)));
bekle("Bravo 14. saatte varıyor", JSON.stringify(basla(bravo(14))) === "[14,17,21]", basla(bravo(14)));
const yolda = bravo(14).mudahalesizEtki?.find((g: any) => g.id === "MSN-02"), sonraki = bravo(14).mudahalesizEtki?.find((g: any) => g.id === "MSN-03");
bekle("Varış doğrudan etkidir, sonrası zincirleme", yolda?.etki === "DOGRUDAN" && yolda.nedenler.join() === "TEAM-BRAVO 14. saatte varıyor" && sonraki?.etki === "ZINCIRLEME", [yolda, sonraki]);
for (const x of [-1, "5", null, NaN]) reddedilir(`ready_hour=${String(x)}`, bravo(x), "GECERSIZ_SAYI");
reddedilir("ready_hour yalnızca ekipte geçerli", dene(veri, kurallar, { "SUP-HUB-1.ready_hour": 5 }), "BILINMEYEN_DEGISIKLIK");

// 2) Makam ve süre her seviyede dolu olmalı
for (const s of ["level_1_operational", "level_2_tactical", "level_3_strategic"]) for (const [alan, deger] of [["owner", ""], ["owner", "  "], ["owner", undefined], ["owner", 5], ["sla_minutes", undefined], ["sla_minutes", "10"], ["sla_minutes", -1], ["sla_minutes", NaN]] as [string, unknown][]) {
  const v = structuredClone(veri); v.escalation_rules[s][alan] = deger;
  reddedilir(`${s}.${alan}=${String(deger)}`, dene(v, kurallar), "EKSIK_ALAN");
}
const sakin = dene(veri, kurallar, { "SUP-HUB-1.delay_hours": 0, "SUP-HUB-1.delivered_ratio": 1, "SUP-HUB-3.delay_hours": 0, "SUP-HUB-3.delivered_ratio": 1 });
bekle("Otomatik izleme yalnızca Seviye 0", sakin.eskalasyon.seviye === 0 && sakin.eskalasyon.makam === "Otomatik izleme", sakin.eskalasyon);

// 3) Bilinmeyen değişiklikler sessizce kabul edilmez
for (const c of [{ max_rebalancing_budget: 1 }, { "local_buffer_inventory.SUP-HUB-9": 5 }, { "SUP-HUB-1.delay_hours.x": 18 }, { "SUP-HUB-1.toString": 1 }]) reddedilir(JSON.stringify(c), dene(veri, kurallar, c), "BILINMEYEN_DEGISIKLIK");
for (const c of [{ karar_saati: 2 }, { kurum_dayanma_gucu_usd: 5_000_000 }, { "local_buffer_inventory.SUP-HUB-1": 20 }]) bekle(`Geçerli ${JSON.stringify(c)}`, dene(veri, kurallar, c).hatalar.length === 0, dene(veri, kurallar, c).hatalar);
for (const x of ["false", "true", 0, 1, null]) reddedilir(`emergency_airlift_available=${JSON.stringify(x)}`, dene(veri, kurallar, { "SUP-HUB-1.emergency_airlift_available": x }), "GECERSIZ_DEGER");

// 4) Bozuk kurallar çökme yerine KURAL_HATASI verir
const bozuk = (f: (k: any) => void) => { const k = structuredClone(kurallar); f(k); return k; };
const bozuklar: [string, any][] = [
  ["null", null], ["undefined", undefined], ["boş nesne", {}], ["eskalasyonKurallari boş", bozuk((k) => { k.eskalasyonKurallari = []; })], ["eskalasyonKurallari null", bozuk((k) => { k.eskalasyonKurallari = null; })],
  ["kural satırı null", bozuk((k) => { k.eskalasyonKurallari[0] = null; })], ["bilinmeyen koşul", bozuk((k) => { k.eskalasyonKurallari[0].kosul = "YANLIS"; })], ["Seviye 3 kuralı silinmiş", bozuk((k) => { k.eskalasyonKurallari.shift(); })],
  ["seviye 4", bozuk((k) => { k.eskalasyonKurallari[0].seviye = 4; })], ["görev kuralı eksik", bozuk((k) => { delete k.gorevKurallari.HIGH; })], ["plan politikası eksik", bozuk((k) => { delete k.planPolitikalari.B; })],
  ["zarar eşiği eksik", bozuk((k) => { delete k.zararEsikleri; })], ["zarar eşiği metin", bozuk((k) => { k.zararEsikleri = { kritikUsd: "1000000", yikiciUsd: 10000000 }; })],
];
for (const [ad, k] of bozuklar) reddedilir(`kurallar: ${ad}`, dene(veri, k), "KURAL_HATASI");

console.log(`Kural testi: ${sayi} durum`);
console.log(hata ? `KURAL SONUCU: ${hata} sapma` : "KURAL SONUCU: hepsi geçti");
process.exitCode = hata ? 1 : 0;
