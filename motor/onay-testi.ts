// Onay kurallarını sınar: hiçbir bedel gizlenmez, en fazla üç kutu çıkar, ret gerekçe ister.
import { readFileSync } from "node:fs";
import { kararKpi, kararOlustur } from "./karar-kaydi.ts";
import { bedeller } from "./onay.ts";
import { hesapla } from "./referans-motor.ts";

const oku = (f: string) => JSON.parse(readFileSync(new URL(`../veriler/${f}`, import.meta.url), "utf8"));
const sunum = oku("senaryo-3-sunum.json"), kurallar = oku("kurallar.json");
let hata = 0, kontrol = 0;
const bekle = (ad: string, gelen: unknown, beklenen: unknown) => {
  kontrol++;
  if (JSON.stringify(gelen) !== JSON.stringify(beklenen)) { hata++; console.log(`HATA ${ad}: beklenen ${JSON.stringify(beklenen)}, gelen ${JSON.stringify(gelen)}`); }
};

const ana = hesapla(sunum, kurallar), B = ana.planlar.find((p) => p.id === "B")!;
bekle("Plan B kutuları", bedeller(sunum, B), {
  kutular: [
    { tur: "STRATEJIK_EKSIK", baslik: "Stratejik görev eksik malzemeyle", maddeler: ["Hastane: %97 malzeme", "Radar: %75 malzeme"] },
    { tur: "EK_HARCAMA", baslik: "Ek harcama", maddeler: ["45.783 $"] },
  ],
  bilgi: ["Su: +2 saat", "Konvoy: +8 saat"],
});

const kisa = new Map<string, string>(sunum.harita.dugumler.map((d: any) => [d.id, d.kisa]));
for (const s of [{ id: "ANA", changes: {} }, ...sunum.stress_test_presets]) for (const p of hesapla(sunum, kurallar, s.changes).planlar) {
  if (!p.uygulanabilir) continue;
  const b = bedeller(sunum, p), metin = [...b.kutular.flatMap((k) => k.maddeler), ...b.bilgi];
  bekle(`${s.id} ${p.id}: en fazla üç kutu`, b.kutular.length <= 3, true);
  for (const g of p.gorevler) {
    const sorunlu = g.gecikme > 0 || g.baslangic === null || g.kapsam !== "TAM";
    bekle(`${s.id} ${p.id} ${g.id}: sorun varsa yazıyor, yoksa yazmıyor`, metin.some((m) => m.startsWith(kisa.get(g.id)! + ":")), sorunlu);
  }
  bekle(`${s.id} ${p.id}: harcama yazıyor`, b.kutular.some((k) => k.tur === "EK_HARCAMA"), p.ekHarcama > 0);
}

const g = { senaryo: "x", tespit: 0, karar: 240_000, secilen: "B" as const, gerekce: "" };
bekle("Gerekçesiz ret olmaz", !!kararOlustur(ana, g, true).hata, true);
const red = kararOlustur(ana, { ...g, gerekce: "Uçuş riski" }, true).kayit!, onay = kararOlustur(ana, { ...g, kabulEdilen: ["a"], ilkMakam: "m" }).kayit!;
bekle("Ret kaydı", [red.tur, red.seviye], ["RED", 3]);
bekle("Onay kabul edilen bedeli saklar", [onay.tur, onay.kabulEdilen, onay.ilkMakam], ["ONAY", ["a"], "m"]);
bekle("Ret, kabul oranını düşürür", kararKpi([red, onay]).kabulOrani, 0.5);

console.log(`Onay testi: ${kontrol} kontrol, ${hata} hata`);
if (hata) process.exit(1);
