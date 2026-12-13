// "Ne kadar vaktimiz var?" ve "Gecikme tahmini yanlışsa ne olur?" soruları.
// Yeni kural yoktur: yalnızca karar motorunu farklı girdilerle tekrar çalıştırır.
import { hesapla, type Degisiklikler, type Plan, type Sonuc } from "./referans-motor.ts";

const UST_GECIKME = 72; // girilebilecek en uzun gecikme aralığı (saat)
const oneri = (r: Sonuc) => r.planlar.find((p) => p.id === r.onerilen)!;
const gecerliPlanVar = (r: Sonuc) => r.planlar.some((p) => p.uygulanabilir && p.gecerli);

export type Vakit = {
  hatalar: string[];
  sonKararSaati: number | null; // null: kararı bekletmek görev kaybettirmiyor
  gecikince: string[]; // bir saat sonra ortaya çıkan ihlaller
  // sonGecikme null: şu an da geçerli plan yok. sinirVar false: sevkiyat hiç gelmese bile geçerli plan var
  depolar: { hub: string; ad: string; simdiki: number; sonGecikme: number | null; sinirVar: boolean; asilinca: string[] }[];
};

/** depolarla: false ise yalnızca son karar saati bulunur, depo sınırları hesaplanmaz. */
export function vakit(veri: any, kurallar: any, degisiklikler: Degisiklikler = {}, depolarla = true): Vakit {
  const r = hesapla(veri, kurallar, degisiklikler), sonuc: Vakit = { hatalar: r.hatalar, sonKararSaati: null, gecikince: [], depolar: [] };
  if (r.hatalar.length) return sonuc;
  const p = oneri(r), yeniIhlal = (q: Plan) => q.ihlaller.filter((x) => !p.ihlaller.includes(x));

  // Karar saati yalnızca hava ikmalinin varışını etkiler; öneri hava ikmali değilse beklemek sonucu bozmaz
  const simdi = Number(degisiklikler.karar_saati ?? veri.karar_saati ?? 0);
  if (p.havaIkmalleri.length) for (let t = simdi + 1; t <= veri.planning_horizon_hours; t++) {
    const q = oneri(hesapla(veri, kurallar, { ...degisiklikler, karar_saati: t }));
    if (q.korunanStratejik < p.korunanStratejik || q.ihlaller.length > p.ihlaller.length) { sonuc.sonKararSaati = t - 1; sonuc.gecikince = yeniIhlal(q); break; }
  }

  if (depolarla) for (const h of veri.supply_hubs) {
    const yol = `${h.supply_id}.delay_hours`, simdiki = Number(degisiklikler[yol] ?? h.delay_hours), oran = Number(degisiklikler[`${h.supply_id}.delivered_ratio`] ?? h.delivered_ratio);
    if (simdiki === 0 && oran === 1) continue; // yalnızca sapan depolar
    const d: Vakit["depolar"][number] = { hub: h.supply_id, ad: h.name, simdiki, sonGecikme: null, sinirVar: false, asilinca: [] };
    if (gecerliPlanVar(r)) {
      d.sonGecikme = simdiki;
      for (let g = simdiki + 1; h.planned_delivery_hour + g <= veri.planning_horizon_hours + 1; g++) { // ufuktan sonrası artık sonucu değiştirmez
        const x = hesapla(veri, kurallar, { ...degisiklikler, [yol]: g });
        if (!gecerliPlanVar(x)) { d.sinirVar = true; d.asilinca = yeniIhlal(oneri(x)); break; }
        d.sonGecikme = g;
      }
    }
    sonuc.depolar.push(d);
  }
  return sonuc;
}

export type Belirsizlik = {
  hatalar: string[];
  satirlar: { gecikme: number; onerilen: Plan["id"]; gecerliPlanVar: boolean; maliyet: number; mudahalesiz: number; seviye: number }[];
  gecerliSayisi: Record<Plan["id"], number>; // her plan kaç gecikme değerinde geçerli; olasılık değildir
};

/** Gecikme en az ile en çok arasında olabilir: her saat için sonucu hesaplar. */
export function belirsizlik(veri: any, kurallar: any, degisiklikler: Degisiklikler, hub: string, enAz: number, enCok: number): Belirsizlik {
  const b: Belirsizlik = { hatalar: [], satirlar: [], gecerliSayisi: { A: 0, B: 0, C: 0 } };
  if (![enAz, enCok].every((x) => Number.isInteger(x) && x >= 0 && x <= UST_GECIKME) || enAz > enCok) return { ...b, hatalar: [`Aralık 0-${UST_GECIKME} arasında tam saat olmalı ve küçükten büyüğe gitmeli`] };
  for (let g = enAz; g <= enCok; g++) {
    const r = hesapla(veri, kurallar, { ...degisiklikler, [`${hub}.delay_hours`]: g });
    if (r.hatalar.length) return { ...b, hatalar: r.hatalar };
    for (const p of r.planlar) if (p.uygulanabilir && p.gecerli) b.gecerliSayisi[p.id]++;
    b.satirlar.push({ gecikme: g, onerilen: r.onerilen, gecerliPlanVar: gecerliPlanVar(r), maliyet: oneri(r).toplamMaliyet, mudahalesiz: r.mudahalesizMaliyet, seviye: r.eskalasyon.seviye });
  }
  return b;
}
