// Kriz sırasında çıkan yeni görev. Görev verinin bir kopyasına eklenir, plan motorla baştan hesaplanır.
import type { Sonuc } from "./referans-motor.ts";

export type AcilGorev = {
  ad: string; oncelik: "STRATEGIC" | "HIGH" | "NORMAL" | "DEFERRABLE"; depo: string; miktar: number; asgari: number;
  ekip: string; saat: number; sure: number; tolerans: number; saatlikCeza: number; iptalCezasi: number;
};

/** Asıl veri değişmez. Geçersiz değerleri hesapla() her zamanki hata kodlarıyla reddeder. */
export function gorevEkle(veri: any, g: AcilGorev): any {
  const v = structuredClone(veri), var_ = new Set(v.frontline_missions.map((m: any) => m.mission_id));
  let no = 1; while (var_.has(`ACIL-${no}`)) no++;
  v.frontline_missions.push({
    mission_id: `ACIL-${no}`, name: g.ad, priority: g.oncelik, depends_on_supply: g.depo, required_units: g.miktar, min_partial_units: g.asgari,
    shared_team: g.ekip, scheduled_start_hour: g.saat, duration_hours: g.sure, max_delay_tolerance_hours: g.tolerans,
    delay_penalty_per_hour_usd: g.saatlikCeza, cancellation_penalty_usd: g.iptalCezasi,
    can_be_cancelled: g.oncelik === "NORMAL" || g.oncelik === "DEFERRABLE", downstream_dependent_missions: [], // verideki görevlerle aynı kural
  });
  return v;
}

/** Forma ilk değer olarak: aynı öncelikteki görevlerin ortalaması. Varsayımdır, kullanıcı değiştirebilir. */
export function ortalamaCeza(veri: any, oncelik: string): { saatlik: number; iptal: number } {
  const g = veri.frontline_missions.filter((m: any) => m.priority === oncelik), ort = (a: string) => (g.length ? Math.round(g.reduce((t: number, m: any) => t + m[a], 0) / g.length) : 0);
  return { saatlik: ort("delay_penalty_per_hour_usd"), iptal: ort("cancellation_penalty_usd") };
}

/** Önerilen planda, yeni görev yüzünden saati veya malzemesi değişen eski görevler. */
export function planFarki(once: Sonuc, sonra: Sonuc) {
  const sec = (r: Sonuc) => r.planlar.find((p) => p.id === r.onerilen)!.gorevler, yeni = new Map(sec(sonra).map((g) => [g.id, g]));
  return sec(once).flatMap((g) => {
    const y = yeni.get(g.id)!;
    return g.baslangic === y.baslangic && g.birim === y.birim ? [] : [{ id: g.id, onceki: g.baslangic, yeni: y.baslangic, oncekiBirim: g.birim, yeniBirim: y.birim }];
  });
}
