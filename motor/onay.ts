// Onay ekranının kuralları: yetkili hangi bedeli kabul ediyor, kaç adımda onaylanıyor.
// Yalnızca motorun sonucunu okur, yeni sayı üretmez.
import type { GorevDurumu, Plan } from "./referans-motor.ts";

/** Yetki şablonu en üst seviyede çift onay ister (docs/kaynak/ybs-surec-ve-yetki-sablonu.md, bölüm 2). */
export const CIFT_ONAY_SEVIYESI = 3;

export type BedelTuru = "STRATEJIK_EKSIK" | "SINIR_ASAN" | "EK_HARCAMA";
export type Bedel = { tur: BedelTuru; baslik: string; maddeler: string[] };

const para = (n: number) => `${Math.round(n).toLocaleString("tr-TR")} $`;
const eksik = (g: GorevDurumu) => `%${Math.round(g.kapsamOrani * 100)} malzeme`;

/**
 * kutular: tek tek kabul edilir, en fazla üç tür vardır.
 * bilgi: kabul edilebilir sınırlar içindeki etkiler; kutusuz gösterilir ama gizlenmez.
 */
export function bedeller(veri: any, plan: Plan): { kutular: Bedel[]; bilgi: string[] } {
  const adlar = new Map<string, string>((veri.harita?.dugumler ?? []).map((d: any) => [d.id, d.kisa]));
  const ad = (g: GorevDurumu) => adlar.get(g.id) ?? veri.frontline_missions.find((m: any) => m.mission_id === g.id)?.name ?? g.id;
  const stratejikEksik = plan.gorevler.filter((g) => g.oncelik === "STRATEGIC" && g.kapsam === "KISMI");
  const sinirAsan = plan.gorevler.filter((g) => g.baslangic === null || g.toleransAsimi > 0);
  const kutular: Bedel[] = [];
  if (stratejikEksik.length) kutular.push({ tur: "STRATEJIK_EKSIK", baslik: "Stratejik görev eksik malzemeyle", maddeler: stratejikEksik.map((g) => `${ad(g)}: ${eksik(g)}`) });
  if (sinirAsan.length) kutular.push({ tur: "SINIR_ASAN", baslik: "Sınırı aşan veya yapılamayan görev", maddeler: sinirAsan.map((g) => `${ad(g)}: ${g.baslangic === null ? "yapılamıyor" : `+${g.gecikme} saat`}`) });
  if (plan.ekHarcama > 0) {
    const sinir = veri.max_rebalancing_budget_usd;
    kutular.push({ tur: "EK_HARCAMA", baslik: "Ek harcama", maddeler: [para(plan.ekHarcama) + (plan.ekHarcama > sinir ? `, ${para(sinir)} sınırını aşıyor` : "")] });
  }
  const bilgi: string[] = [];
  for (const g of plan.gorevler) {
    if (g.baslangic === null) continue;
    if (g.gecikme > 0 && g.toleransAsimi === 0) bilgi.push(`${ad(g)}: +${g.gecikme} saat`);
    if (g.kapsam === "KISMI" && g.oncelik !== "STRATEGIC") bilgi.push(`${ad(g)}: ${eksik(g)}`);
  }
  return { kutular, bilgi };
}
