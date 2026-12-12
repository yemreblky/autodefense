export type KrizSeviyesi = "YESIL" | "SARI" | "KIRMIZI";
export type GorevOnceligi = "KRITIK" | "YUKSEK" | "NORMAL";

export interface IkmalNoktasi {
  id: string;
  ad: string;
  varsayilanGecikmeSaat: number;
  varsayilanTeslimatOrani: number;
}

export interface DepoDetay {
  supply_id: string;
  item: string;
  emergency_airlift_available: boolean;
  delay_hours?: number;
  delivered_ratio?: number;
}

export interface OrtakEkip {
  team_id: string;
  name: string;
  max_concurrent_missions: number;
}

export interface OnHatGorevDetay {
  mission_id: string;
  shared_team: string;
}

export interface SahaGorevi {
  id: string;
  ad: string;
  oncelik: GorevOnceligi;
  bagliIkmalId: string;
  toleransSaat: number;
  gerekliStokOrani: number;
}

export interface SenaryoVerisi {
  senaryoAdi: string;
  varsayilanButce: number;
  ikmalNoktalari: IkmalNoktasi[];
  gorevler: SahaGorevi[];
  supply_hubs?: DepoDetay[];
  shared_teams?: OrtakEkip[];
  frontline_missions?: OnHatGorevDetay[];
}

export interface EskalasyonKurali {
  baslik: string;
  onayMakami: string;
  slaDakika: number;
}

export interface PlanKurali {
  ad: string;
  temelMaliyet: number;
  riskliGorevBasiMaliyet: number;
  kurtarmaOrani: number;
}

export interface Kurallar {
  eskalasyon: {
    sariRiskliGorevEsigi: number;
    kirmiziRiskliGorevEsigi: number;
    seviyeler: Record<KrizSeviyesi, EskalasyonKurali>;
  };
  planlar: {
    planA: PlanKurali;
    planB: PlanKurali;
    planC: PlanKurali;
  };
}

export interface Degisiklikler {
  seciliIkmalId: string;
  gecikmeSaat: number;
  teslimatOrani: number;
  butceSiniri: number;
}

export interface GorevEtki {
  id: string;
  ad: string;
  oncelik: GorevOnceligi;
  bagliIkmalId: string;
  durum: KrizSeviyesi;
  gecikmeFarkiSaat: number;
  stokAcigiYuzde: number;
  aciklama: string;
}

export interface MotorEskalasyon {
  seviye: KrizSeviyesi;
  baslik: string;
  onayMakami: string;
  slaDakika: number;
  kritikGorevSayisi: number;
  riskliGorevSayisi: number;
  gerekce: string;
}

export interface MotorPlan {
  kod: "A" | "B" | "C";
  ad: string;
  maliyet: number;
  butceyeUygun: boolean;
  kurtarmaYuzdesi: number;
  riskDurumu: KrizSeviyesi;
  onerilen: boolean;
  gerekce: string;
}

export interface MotorSonuc {
  eskalasyon: MotorEskalasyon;
  gorevEtkileri: GorevEtki[];
  planlar: MotorPlan[];
}