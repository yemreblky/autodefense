import { useState } from "react";
import { gorevEkle, ortalamaCeza, type AcilGorev } from "../../motor/acil-gorev.ts";
import { hesapla } from "../../motor/referans-motor.ts";
import kurallar from "../../veriler/kurallar.json";

const ONCELIK = { STRATEGIC: "Stratejik", HIGH: "Yüksek", NORMAL: "Normal", DEFERRABLE: "Ertelenebilir" };

export function AcilGorevFormu({ veri, ekle }: { veri: any; ekle: (g: AcilGorev) => void }) {
  const baslangic = (oncelik: AcilGorev["oncelik"]) => { const c = ortalamaCeza(veri, oncelik); return { saatlikCeza: c.saatlik, iptalCezasi: c.iptal }; };
  const [g, setG] = useState<AcilGorev>({ ad: "Acil görev", oncelik: "HIGH", depo: veri.supply_hubs[0].supply_id, miktar: 20, asgari: 15, ekip: veri.shared_teams[0].team_id, saat: 8, sure: 2, tolerans: 4, ...baslangic("HIGH") });
  const [hata, setHata] = useState("");
  const sayi = (alan: "miktar" | "asgari" | "saat" | "sure" | "tolerans" | "saatlikCeza" | "iptalCezasi", ad: string) => (
    <label>{ad}<input type="number" min={0} required value={Number.isNaN(g[alan]) ? "" : g[alan]} onChange={(e) => setG({ ...g, [alan]: e.target.valueAsNumber })} /></label>);
  return (
    <details>
      <summary>Acil görev ekle</summary>
      <form className="satir" onSubmit={(e) => { e.preventDefault(); const h = hesapla(gorevEkle(veri, g), kurallar).hatalar; setHata(h.join(", ")); if (!h.length) ekle(g); }}>
        <label>Ad<input required maxLength={60} value={g.ad} onChange={(e) => setG({ ...g, ad: e.target.value })} /></label>
        <label>Öncelik<select value={g.oncelik} onChange={(e) => { const o = e.target.value as AcilGorev["oncelik"]; setG({ ...g, oncelik: o, ...baslangic(o) }); }}>{Object.entries(ONCELIK).map(([k, ad]) => <option key={k} value={k}>{ad}</option>)}</select></label>
        <label>Depo<select value={g.depo} onChange={(e) => setG({ ...g, depo: e.target.value })}>{veri.supply_hubs.map((h: any) => <option key={h.supply_id} value={h.supply_id}>{h.name}</option>)}</select></label>
        <label>Ekip<select value={g.ekip} onChange={(e) => setG({ ...g, ekip: e.target.value })}>{veri.shared_teams.map((t: any) => <option key={t.team_id} value={t.team_id}>{t.name}</option>)}</select></label>
        {sayi("miktar", "Malzeme")}{sayi("asgari", "En az malzeme")}{sayi("saat", "Başlama saati")}{sayi("sure", "Süre (saat)")}{sayi("tolerans", "Tolerans (saat)")}{sayi("saatlikCeza", "Saatlik ceza ($)")}{sayi("iptalCezasi", "İptal cezası ($)")}
        <button>Ekle ve yeniden planla</button>
      </form>
      <p className="not">Ceza değerleri, aynı öncelikteki görevlerin ortalamasıyla dolar. Varsayımdır, değiştirilebilir.</p>
      {hata && <p className="kotu">Eklenmedi: {hata}</p>}
    </details>
  );
}
