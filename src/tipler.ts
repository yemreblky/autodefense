// Ekran kartlarının tipleri. Motorun kendi tipleri motor/referans-motor.ts içindedir;
// çeviri motor-baglantisi.ts dosyasında yapılır.
import type { Sonuc } from "../motor/referans-motor.ts";

export type KrizSeviyesi = "YESIL" | "SARI" | "KIRMIZI";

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
}

export interface OrtakEkip {
  team_id: string;
  name: string;
  max_concurrent_missions: number;
}

export interface GorevEtki {
  id: string;
  ad: string;
  oncelik: string;
  bagliIkmalId: string;
  durum: KrizSeviyesi;
  gecikme: string;
  kapsamYuzde: number;
  etki: string; // boşsa görev etkilenmiyor
  aciklama: string;
}

export interface MotorEskalasyon {
  seviye: KrizSeviyesi;
  rozet: string;
  baslik: string;
  onayMakami: string;
  sla: string;
  seviyeGecisi: string;
  etkilenenGecisi: string;
  gerekce: string;
}

export interface MotorPlan {
  kod: "A" | "B" | "C";
  ad: string;
  maliyet: string;
  butceMetni: string;
  stratejikKoruma: string;
  toplamGecikme: string;
  kaydirma: string;
  riskDurumu: KrizSeviyesi;
  riskMetni: string;
  oneriMetni: string | null;
  gerekce: string[];
}

export interface Kpi {
  ad: string;
  deger: string;
  hedef: string;
  tuttu: boolean | null; // null: bu durumda hesaplanamaz
}

/** MUD: hiçbir şey yapılmazsa; A, B, C: o plan uygulanırsa */
export type Gorunum = "MUD" | "A" | "B" | "C";

export interface EkranSonucu {
  hatalar: string[];
  mudahalesizMaliyet: string;
  eskalasyon: MotorEskalasyon;
  gorevler: Partial<Record<Gorunum, GorevEtki[]>>;
  planlar: MotorPlan[];
  kpiler: Kpi[];
  sinirliArama: boolean;
  ham: Sonuc; // motorun çıktısı, karar kaydı için
}
