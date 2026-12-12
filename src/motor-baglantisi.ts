// Gerçek motorun sonucunu ekran kartlarına çevirir. Burada yeni hesap yapılmaz.
import sunum from "../veriler/senaryo-3-sunum.json";
import yarisma from "../veriler/senaryo-3-entegre-verisi.json";
import kurallar from "../veriler/kurallar.json";
import { hesapla, type Degisiklikler, type GorevDurumu, type Plan, type Sonuc } from "../motor/referans-motor.ts";
import { planGerekcesi } from "../motor/gerekce.ts";
import { planFarki } from "../motor/acil-gorev.ts";
import type { EkranSonucu, GorevEtki, Gorunum, IkmalNoktasi, KrizSeviyesi } from "./tipler";

export const VERILER = {
  sunum: { ad: "Kar Fırtınası", veri: sunum },
  yarisma: { ad: "Yarışma verisi", veri: yarisma },
};
export type VeriAdi = keyof typeof VERILER;
export type Senaryo = typeof sunum | typeof yarisma;
export type Sahne = { id: string; name: string; changes: Degisiklikler };

export const ikmalNoktalari = (veri: Senaryo): IkmalNoktasi[] =>
  veri.supply_hubs.map((h) => ({ id: h.supply_id, ad: h.name, varsayilanGecikmeSaat: h.delay_hours, varsayilanTeslimatOrani: h.delivered_ratio }));

const RENK = { yesil: "YESIL", sari: "SARI", kirmizi: "KIRMIZI" } as const;
const SEVIYE_RENGI: KrizSeviyesi[] = ["YESIL", "SARI", "SARI", "KIRMIZI"];
const ETKI = { YOK: "", DOGRUDAN: "Doğrudan etki", ZINCIRLEME: "Zincirleme etki", IKISI: "Doğrudan + zincirleme etki" };
/** Hedefler PLAN.md bölüm 8'den; değerleri motor hesaplar. */
const KPI_HEDEFLERI: [string, keyof Sonuc["kpi"], "≥" | "≤", number][] = [
  ["Stratejik görev koruma", "stratejikKorumaOrani", "≥", 1],
  ["Zincirleme etki kontrolü", "zincirlemeKontrolOrani", "≥", 0.6],
  ["Ek bütçe kullanımı", "butceKullanimOrani", "≤", 1],
  ["Maliyet azaltma", "maliyetAzaltmaOrani", "≥", 0.5],
];
const ONCELIK: Record<string, string> = { STRATEGIC: "STRATEJİK", HIGH: "YÜKSEK", NORMAL: "NORMAL", DEFERRABLE: "ERTELENEBİLİR" };
export const para = (n: number) => `${Math.round(n).toLocaleString("tr-TR")} $`;
const onerilenPlan = (s: Sonuc): Plan => s.planlar.find((p) => p.id === s.onerilen)!;
const etkilenen = (g: GorevDurumu[]) => g.filter((x) => x.gecikme > 0 || x.baslangic === null).length;

/** Yapılamayan görevin gecikmesi yoktur; ayrıca yazılmazsa "0 saat" iyi bir sonuç sanılır. */
function gecikmeMetni(p: Plan): string {
  const yapilamayan = p.gorevler.filter((g) => g.baslangic === null).length;
  return `${p.toplamGecikme.toLocaleString("tr-TR")} saat${yapilamayan ? ` + ${yapilamayan} yapılmayan` : ""}`;
}

function aciklama(g: GorevDurumu): string {
  if (g.nedenler.length) return `${g.nedenler.join(". ")}.`;
  return g.gecikme > 0 ? "Gecikiyor." : "Planlanan saatte ve tam kapsamda.";
}

export function ekranSonucu(veri: Senaryo, degisiklikler: Degisiklikler): EkranSonucu {
  const s = hesapla(veri, kurallar, degisiklikler);
  if (s.hatalar.length) return { hatalar: s.hatalar } as EkranSonucu; // diğer alanlar gelmez

  const e = s.eskalasyon, oneri = onerilenPlan(s), r = veri.escalation_rules;
  const seviyeAdi = ["Otomatik izleme", r.level_1_operational.label, r.level_2_tactical.label, r.level_3_strategic.label];
  const gorev = new Map(veri.frontline_missions.map((m) => [m.mission_id, m]));
  const stratejikSayisi = veri.frontline_missions.filter((m) => m.priority === "STRATEGIC").length;

  const kartlar = (durumlar: GorevDurumu[]): GorevEtki[] => durumlar.map((g) => ({
    id: g.id,
    ad: gorev.get(g.id)!.name,
    oncelik: ONCELIK[g.oncelik],
    bagliIkmalId: gorev.get(g.id)!.depends_on_supply,
    durum: RENK[g.renk],
    gecikme: g.baslangic === null ? "yapılamıyor" : `+${g.gecikme} sa`,
    kapsamYuzde: Math.round(g.kapsamOrani * 100),
    etki: ETKI[g.etki],
    aciklama: aciklama(g),
  }));
  const gorevler: EkranSonucu["gorevler"] = { MUD: kartlar(s.mudahalesizEtki) };
  for (const p of s.planlar) if (p.uygulanabilir) gorevler[p.id as Gorunum] = kartlar(p.gorevler);

  return {
    hatalar: [],
    mudahalesizMaliyet: para(s.mudahalesizMaliyet),
    sinirliArama: s.aramaTuru === "SINIRLI",
    ham: s,
    kpiler: KPI_HEDEFLERI.map(([ad, alan, yon, hedef]) => {
      const x = s.kpi[alan];
      return { ad, deger: x === null ? "–" : `%${Math.round(x * 100)}`, hedef: `${yon} %${hedef * 100}`, tuttu: x === null ? null : yon === "≥" ? x >= hedef : x <= hedef };
    }),
    gorevler,
    eskalasyon: {
      seviye: SEVIYE_RENGI[e.seviye],
      rozet: `SEVİYE ${e.seviye}`,
      baslik: seviyeAdi[e.seviye],
      onayMakami: e.makam,
      sla: e.slaDk > 0 ? `${e.slaDk} dk` : "–",
      seviyeGecisi: `${s.krizEskalasyonu.seviye} → ${oneri.planSonrasiEskalasyon.seviye}`,
      etkilenenGecisi: `${etkilenen(s.mudahalesizEtki)} → ${etkilenen(oneri.gorevler)}`,
      gerekce: `${e.kuralId}: ${e.neden}${oneri.yikici ? " Yıkıcı zarar önlenemiyor." : s.mudahalesizYikici ? " Müdahale edilmezse zarar yıkıcı düzeyde." : ""}`,
    },
    planlar: s.planlar.map((p) => ({
      kod: p.id,
      ad: `Plan ${p.id}: ${kurallar.planPolitikalari[p.id].ad}`,
      maliyet: p.uygulanabilir ? para(p.toplamMaliyet) : "–",
      butceMetni: !p.uygulanabilir ? "–" : p.planSonrasiEskalasyon.tetiklenenler.includes("ESK-3C") ? "LİMİT AŞILDI" : "LİMİT İÇİNDE",
      stratejikKoruma: p.uygulanabilir ? `${p.korunanStratejik}/${stratejikSayisi}` : "–",
      toplamGecikme: p.uygulanabilir ? gecikmeMetni(p) : "–",
      kaydirma: p.uygulanabilir ? `${p.kaydirmaSayisi}` : "–",
      riskDurumu: SEVIYE_RENGI[p.planSonrasiEskalasyon.seviye],
      riskMetni: !p.uygulanabilir ? "UYGULANAMAZ" : `SEVİYE ${p.planSonrasiEskalasyon.seviye}${p.gecerli ? "" : ", GEÇERSİZ"}${p.yikici ? ", YIKICI" : ""}`,
      oneriMetni: p.id !== s.onerilen ? null : s.oneriTuru === "GECERLI" ? "ÖNERİLEN" : "EN AZ ZARARLI",
      gerekce: planGerekcesi(s, p.id),
    })),
  };
}

/** Acil görev olmasaydı plan ne olurdu? Aynı koşulda iki sonucu karşılaştırır. */
export function acilGorevEtkisi(asil: Senaryo, ekli: Senaryo, degisiklikler: Degisiklikler, sonra: Sonuc): string[] {
  const once = hesapla(asil, kurallar, degisiklikler);
  if (once.hatalar.length) return [];
  const ad = new Map(ekli.frontline_missions.map((m) => [m.mission_id, m.name]));
  const degisen = planFarki(once, sonra).map((f) => {
    const ne = f.yeni === null ? "artık yapılamıyor" : f.onceki === null ? `artık yapılıyor, ${f.yeni}. saat` : f.onceki !== f.yeni ? `${f.onceki} → ${f.yeni}. saat` : `malzeme ${f.oncekiBirim} → ${f.yeniBirim}`;
    return `${ad.get(f.id)} (${ne})`;
  });
  return [
    `Plan maliyeti ${para(onerilenPlan(once).toplamMaliyet)} → ${para(onerilenPlan(sonra).toplamMaliyet)}, onay seviyesi ${once.eskalasyon.seviye} → ${sonra.eskalasyon.seviye}.`,
    degisen.length ? `Değişen görevler: ${degisen.join(", ")}.` : "Diğer görevlerin planı değişmedi.",
  ];
}
