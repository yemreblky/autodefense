// Bir zararın şirkete etkisini sınıflar. Karar motorunu değiştirmez, yalnızca sonucunu yorumlar.
export type Sirket = { id: string; ad: string; ciro_usd: number; yillik_net_kar_usd: number; nakit_usd: number; ozkaynak_usd: number };
export type MaliSinif = "KARSILANIR" | "NAKIT_SIKISIR" | "OZKAYNAK_ERIR" | "BATIRIR";

export function maliEtki(zarar: number, s: Sirket): { sinif: MaliSinif; ozkaynakOrani: number } {
  if (!Number.isFinite(zarar) || zarar < 0) throw new Error("Zarar sıfır veya pozitif bir sayı olmalı");
  const sinif = zarar <= s.yillik_net_kar_usd ? "KARSILANIR" : zarar <= s.nakit_usd ? "NAKIT_SIKISIR" : zarar <= s.ozkaynak_usd ? "OZKAYNAK_ERIR" : "BATIRIR";
  return { sinif, ozkaynakOrani: zarar / s.ozkaynak_usd };
}
