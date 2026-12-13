// Serbest mod: krizin koşullarını değiştirir. Her değişiklikte harita yeniden hesaplanır.
import { useState } from "react";
import type { Degisiklikler } from "../../motor/referans-motor.ts";
import { deger, SAHNELER, sade, sahneBul, veri } from "./oturum.ts";

const BUTCE = "max_rebalancing_budget_usd";
const kisa = new Map<string, string>(veri.harita.dugumler.map((d: any) => [d.id, d.kisa]));

function Cubuk({ ad, yazi, deger: d, enCok, adim = 1, onDegis }: { ad: string; yazi: string; deger: number; enCok: number; adim?: number; onDegis: (n: number) => void }) {
  return (
    <label className="cubuk"><span>{ad}<b>{yazi}</b></span>
      <input type="range" min={0} max={enCok} step={adim} value={d} aria-valuetext={yazi} onChange={(e) => onDegis(Number(e.target.value))} /></label>
  );
}

export function Ayarla({ girdi, onGirdi, onSahne }: { girdi: Degisiklikler; onGirdi: (g: Degisiklikler) => void; onSahne: (g: Degisiklikler) => void }) {
  const [depo, setDepo] = useState("SUP-HUB-1");
  const ver = (yol: string, x: unknown) => onGirdi(sade({ ...girdi, [yol]: x }));
  const sayi = (yol: string) => Number(deger(girdi, yol));
  const h = veri.supply_hubs.find((x: any) => x.supply_id === depo), yedek = `local_buffer_inventory.${depo}`, oran = Math.round(sayi(`${depo}.delivered_ratio`) * 100);
  const sahne = sahneBul(girdi);
  return (
    <div className="ayarla">
      <label className="secim">Kriz
        <select value={sahne?.id ?? ""} onChange={(e) => onSahne(SAHNELER.find((s) => s.id === e.target.value)!.girdi)}>
          {!sahne && <option value="" disabled>Kendi ayarın</option>}
          {SAHNELER.map((s) => <option key={s.id} value={s.id}>{s.ad}</option>)}
        </select></label>
      <fieldset><legend>Depo</legend>
        <div className="dilim">{veri.supply_hubs.map((x: any) => <button key={x.supply_id} aria-pressed={x.supply_id === depo} onClick={() => setDepo(x.supply_id)}>{kisa.get(x.supply_id)}</button>)}</div>
        <Cubuk ad="Gecikme" yazi={`${sayi(`${depo}.delay_hours`)} saat`} deger={sayi(`${depo}.delay_hours`)} enCok={36} onDegis={(n) => ver(`${depo}.delay_hours`, n)} />
        <Cubuk ad="Gelen malzeme" yazi={`%${oran}`} deger={oran} enCok={100} adim={5} onDegis={(n) => ver(`${depo}.delivered_ratio`, n / 100)} />
        <Cubuk ad="Yedek stok" yazi={`${sayi(yedek)} birim`} deger={sayi(yedek)} enCok={veri.local_buffer_inventory[depo] * 2} onDegis={(n) => ver(yedek, n)} />
        {h.emergency_airlift_available
          ? <label className="isaret"><input type="checkbox" checked={!!deger(girdi, `${depo}.emergency_airlift_available`)} onChange={(e) => ver(`${depo}.emergency_airlift_available`, e.target.checked)} />Helikopter uçabiliyor</label>
          : <p className="not">Bu depoya hava ikmali yok.</p>}
      </fieldset>
      <fieldset><legend>Ekip aynı anda kaç göreve gidebilir?</legend>
        {veri.shared_teams.map((t: any) => {
          const varis = sayi(`${t.team_id}.ready_hour`), yol = `${t.team_id}.max_concurrent_missions`;
          return (
            <div className="ekip" key={t.team_id}><span>{t.name}{varis > 0 && <small>{varis}. saatte varıyor</small>}</span>
              <div className="dilim">{[0, 1, 2].map((n) => <button key={n} aria-label={`${t.name}: ${n || "ekip yok"}`} aria-pressed={sayi(yol) === n} onClick={() => ver(yol, n)}>{n || "Yok"}</button>)}</div></div>
          );
        })}
      </fieldset>
      <div className="ikiz">
        <Cubuk ad="Karar saati" yazi={`${sayi("karar_saati")}. saat`} deger={sayi("karar_saati")} enCok={12} onDegis={(n) => ver("karar_saati", n)} />
        {/* Sınır aşılırsa plan yasaklanmaz, Seviye 3 onayına çıkar (ESK-3C) */}
        <Cubuk ad="Bütçe" yazi={`${sayi(BUTCE).toLocaleString("tr-TR")} $`} deger={sayi(BUTCE)} enCok={150_000} adim={5_000} onDegis={(n) => ver(BUTCE, n)} />
      </div>
      <button className="ikincil" disabled={!Object.keys(girdi).length} onClick={() => onSahne({})}>Başa dön</button>
    </div>
  );
}
