// Çalıştırma: node motor/gerekce-testi.ts
// Yedi durumun gerekçelerini yazdırır; bütün hazır senaryolarda metni Sonuc ve ham veriyle karşılaştırır.
import { readFileSync } from "node:fs";
import { hesapla, degistir, type Plan, type Sonuc } from "./referans-motor.ts";
import { planGerekcesi } from "./gerekce.ts";
import { uret } from "./uretec.ts";

const oku = (f: string) => JSON.parse(readFileSync(new URL(`../veriler/${f}`, import.meta.url), "utf8"));
const yarisma = oku("senaryo-3-entegre-verisi.json"), gercekci = oku("senaryo-3-gercekci.json"), kurallar = oku("kurallar.json");
let hata = 0, metin = 0; const gorulen: Record<string, number> = {};
const bekle = (kosul: boolean, m: string) => { if (!kosul) { hata++; if (hata <= 30) console.log("  ✗", m); } };
const taban = { "SUP-HUB-1.delay_hours": 0, "SUP-HUB-1.delivered_ratio": 1, "SUP-HUB-3.delay_hours": 0, "SUP-HUB-3.delivered_ratio": 0.49, "SUP-HUB-3.emergency_airlift_available": false, "MSN-07.cancellation_penalty_usd": 500_000_000 };

/** Motorun seçim ölçütlerini ham veriden, gerekce.ts'ten bağımsız hesaplar. */
function puan(d: any, p: Plan): number[] {
  const M = new Map<string, any>(d.frontline_missions.map((m: any) => [m.mission_id, m])), s = p.gorevler.filter((g) => g.oncelik === "STRATEGIC");
  const kismi = (o: string) => p.gorevler.filter((g) => g.oncelik === o && g.kapsam === "KISMI").length;
  return [-p.korunanStratejik, s.reduce((a, g) => a + (g.baslangic === null ? d.planning_horizon_hours : g.toleransAsimi), 0),
    p.gorevler.filter((g) => g.toleransAsimi > 0 || (g.baslangic === null && !M.get(g.id).can_be_cancelled)).length, kismi("STRATEGIC"), p.yikici ? 1 : 0, kismi("HIGH"), p.toplamMaliyet];
}
const IFADE = ["daha çok stratejik görev koruyor", "stratejik görevlerde daha az aşım", "daha az ihlal var", "daha az stratejik görevi kısıyor", "yıkıcı düzeyin altında", "daha az yüksek öncelikli", "daha ucuz"];

function denetle(ad: string, veri: any, c: any, yaz = false) {
  const r: Sonuc = hesapla(veri, kurallar, c), d = degistir(veri, c), o = r.planlar.find((p) => p.id === r.onerilen)!;
  if (yaz) console.log(`\n## ${ad} (öneri ${r.onerilen}, ${r.oneriTuru}, müdahalesiz ${r.mudahalesizMaliyet})`);
  for (const p of r.planlar) {
    const g = planGerekcesi(r, p.id), t = g.join(" "), et = `${ad} plan ${p.id}`; metin++;
    if (yaz) { console.log(`Plan ${p.id}`); for (const x of g) console.log(`  - ${x}`); }
    bekle(g.length >= 3 && g.length <= 5, `${et}: ${g.length} cümle`);
    bekle(!/undefined|NaN|null|Infinity/.test(t), `${et}: bozuk metin ${t}`);
    bekle((r.oneriTuru === "EN_AZ_ZARARLI") === g[0].startsWith("Geçerli plan yok"), `${et}: en az zararlı bilgisi`);
    if (!p.uygulanabilir) { bekle(g[0].includes("uygulanamıyor"), `${et}: uygulanamıyor yazmalı`); continue; }
    for (const u of p.uyarilar) bekle(t.includes(u), `${et}: uyarı eksik`);
    bekle(p.yikici === t.includes("Kalan zarar yıkıcı düzeyde"), `${et}: yıkıcı bilgisi`);
    const para = (x: number) => `${Math.round(x).toLocaleString("tr-TR")} $`;
    bekle(g[1].includes(`toplam ${para(p.toplamMaliyet)}`) && g[1].includes(`${para(p.cezaMaliyeti)} gecikme`), `${et}: maliyet`);
    bekle(g[1].includes("ucuz") === p.toplamMaliyet < r.mudahalesizMaliyet, `${et}: müdahalesiz kıyası`);
    for (const x of p.gorevler) {
      const bozuk = x.gecikme > 0 || x.kapsam !== "TAM";
      bekle(p.gorevler.length > 10 || g[2].includes(x.id) === bozuk || g[2].includes("görev daha"), `${et}: ${x.id} takas cümlesinde ${bozuk ? "eksik" : "fazla"}`);
    }
    if (p.id === o.id) continue;
    const a = puan(d, p), b = puan(d, o), i = a.findIndex((x, k) => x !== b[k]), neden = g[3];
    if (neden.startsWith("Önerilemez")) bekle(p.id === "C" && !p.gecerli && (i < 0 || i >= 2), `${et}: Plan C nedeni`);
    else if (i < 0) bekle(neden.includes("aynı sonucu"), `${et}: eşitlik bekleniyordu: ${neden}`);
    else if (gorulen[IFADE[i]] = (gorulen[IFADE[i]] ?? 0) + 1) bekle(a[i] > b[i] && neden.includes(IFADE[i]), `${et}: ilk fark "${IFADE[i]}", yazılan: ${neden}`);
  }
}

const uc = oku("uc-senaryolar.json").senaryolar, bul = (id: string) => uc.find((s: any) => s.id === id);
denetle("Başlangıç krizi", yarisma, {}, true);
for (const t of yarisma.stress_test_presets) denetle(t.id, yarisma, t.changes, true);
for (const id of ["UC-01", "UC-18", "UC-31"]) denetle(`${id} ${bul(id).name}`, yarisma, bul(id).changes, true);
for (const s of uc) denetle(s.id, yarisma, s.changes);
for (const s of oku("gercekci-olaylar.json").olaylar) denetle(s.id, gercekci, s.changes);
denetle("Yıkıcı zarar önleniyor", yarisma, taban, true);
denetle("Yıkıcı zarar önlenemiyor", yarisma, { ...taban, "MSN-05.min_partial_units": 45 }, true);
for (let g = 0; g <= 36; g += 3) for (let y = 0; y <= 10; y += 2) denetle(`tarama ${g} sa %${y * 10}`, yarisma, { "SUP-HUB-1.delay_hours": g, "SUP-HUB-1.delivered_ratio": y / 10, "SUP-HUB-3.delivered_ratio": ((g + y) % 11) / 10 });
for (let t = 1; t <= 60; t++) denetle(`yapay ${t}`, uret(yarisma, { gorev: 4 + (t % 6), hub: 2, ekip: 2, para: [1, 100, 1000][t % 3], birim: 1, ufuk: 48, tohum: t * 7907, kriz: 90 }), t % 2 ? { kurum_dayanma_gucu_usd: 150_000 * [1, 100, 1000][t % 3] } : {});
bekle(planGerekcesi(hesapla(yarisma, null), "A")[0].startsWith("Veri geçersiz"), "Hatalı veri metni");

denetle("Yıkıcı zararı yalnızca hava ikmali önlüyor", yarisma, { ...taban, "MSN-05.min_partial_units": 45, "SUP-HUB-3.emergency_airlift_available": true }, true);
for (const x of IFADE) bekle(gorulen[x] > 0, `"${x}" nedeni hiçbir senaryoda sınanmadı`);

console.log(`\nGerekçe metni: ${metin}; sınanan nedenler: ${JSON.stringify(gorulen)}`);
console.log(hata ? `GEREKÇE SONUCU: ${hata} sapma` : "GEREKÇE SONUCU: hepsi geçti");
process.exitCode = hata ? 1 : 0;
