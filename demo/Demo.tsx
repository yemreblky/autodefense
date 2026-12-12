// Geçici demo ekranı. Hesapların tamamı motordan gelir; Yunus'un arayüzü gelince bu klasör silinebilir.
import { useEffect, useMemo, useState } from "react";
import { hesapla, type Degisiklikler, type GorevDurumu, type Plan } from "../motor/referans-motor.ts";
import { planGerekcesi } from "../motor/gerekce.ts";
import { gorevEkle, planFarki, type AcilGorev } from "../motor/acil-gorev.ts";
import { Analiz } from "../src/ekran/Analiz.tsx";
import { AcilGorevFormu } from "../src/ekran/AcilGorevFormu.tsx";
import { Kararlar } from "../src/ekran/Kararlar.tsx";
import sunum from "../veriler/senaryo-3-sunum.json";
import yarisma from "../veriler/senaryo-3-entegre-verisi.json";
import kurallar from "../veriler/kurallar.json";

type Sahne = { id: string; name: string; changes: Degisiklikler };
const VERILER = { sunum: { ad: "Kar Fırtınası", veri: sunum }, yarisma: { ad: "Yarışma verisi", veri: yarisma } };
const PLAN_ADI = { A: "Kritik görev koruma", B: "Hava ikmali", C: "Zaman kaydırma" };
const ONCELIK: Record<string, string> = { STRATEGIC: "Stratejik", HIGH: "Yüksek", NORMAL: "Normal", DEFERRABLE: "Ertelenebilir" };
const ETKI = { YOK: "", DOGRUDAN: "Doğrudan", ZINCIRLEME: "Zincirleme", IKISI: "Doğrudan + zincirleme" };
const para = (n: number) => `${Math.round(n).toLocaleString("tr-TR")} $`;
const yuzde = (n: number | null) => (n === null ? "–" : `%${Math.round(n * 100)}`);
const etkilenen = (g: GorevDurumu[]) => g.filter((x) => x.gecikme > 0 || x.baslangic === null).length;

function durum(g: GorevDurumu): string {
  if (g.kapsam === "IPTAL") return "İptal";
  if (g.baslangic === null) return "Yapılamıyor";
  const d = [g.gecikme ? `+${g.gecikme} saat` : "Zamanında"];
  if (g.kapsam === "KISMI") d.push(`%${Math.round(g.kapsamOrani * 100)} malzeme`);
  return d.join(", ");
}

/** Hesap, kaydırıcı durduktan 100 ms sonra yapılır. */
function useGecikmeli<T>(deger: T): T {
  const [d, setD] = useState(deger);
  useEffect(() => { const z = setTimeout(() => setD(deger), 100); return () => clearTimeout(z); }, [deger]);
  return d;
}

export default function Demo() {
  const [secim, setSecim] = useState<keyof typeof VERILER>("sunum");
  const [girdi, setGirdi] = useState<Degisiklikler>({});
  const [gorunum, setGorunum] = useState<"MUD" | Plan["id"] | null>(null); // null: önerilen plan
  const [acil, setAcil] = useState<AcilGorev[]>([]);
  const asil = VERILER[secim].veri, sahneler = asil.stress_test_presets as Sahne[];
  const veri = useMemo(() => acil.reduce(gorevEkle, asil) as typeof asil, [acil, asil]);
  const hesapGirdisi = useGecikmeli(useMemo(() => ({ veri, girdi }), [veri, girdi]));
  const sonuc = useMemo(() => hesapla(hesapGirdisi.veri, kurallar, hesapGirdisi.girdi), [hesapGirdisi]);

  // Acil görev eklendiyse: aynı koşulda görev olmasaydı plan ne olurdu?
  const fark = useMemo(() => {
    if (!acil.length || sonuc.hatalar.length) return null;
    const once = hesapla(asil, kurallar, hesapGirdisi.girdi);
    return once.hatalar.length ? null : { once, gorevler: planFarki(once, sonuc) };
  }, [acil, asil, sonuc, hesapGirdisi]);

  const degis = (d: Degisiklikler) => { setGirdi(d); setGorunum(null); };
  const ayarla = (yol: string, deger: unknown) => degis({ ...girdi, [yol]: deger });
  const oku = (yol: string, ilk: number) => Number(girdi[yol] ?? ilk);
  const gucuAyarla = (x: string) => { const { kurum_dayanma_gucu_usd: _, ...kalan } = girdi; degis(Number(x) > 0 ? { ...kalan, kurum_dayanma_gucu_usd: Number(x) } : kalan); };

  const ust = (
    <header>
      <div><h1>{veri.title}</h1><p>Geçici demo ekranı. Sayılar karar motorundan canlı hesaplanır.</p></div>
      <div className="dugmeler">{(Object.keys(VERILER) as (keyof typeof VERILER)[]).map((k) => (
        <button key={k} aria-pressed={k === secim} onClick={() => { setSecim(k); setAcil([]); degis({}); }}>{VERILER[k].ad}</button>))}</div>
    </header>
  );
  if (sonuc.hatalar.length) return <main>{ust}<p className="uyari">Girdi geçersiz: {sonuc.hatalar.join(", ")} <button onClick={() => degis({})}>Başlangıca dön</button></p></main>;

  const onerilen = sonuc.planlar.find((p) => p.id === sonuc.onerilen)!, e = sonuc.eskalasyon, son = onerilen.planSonrasiEskalasyon;
  const bakilan = gorunum === "MUD" ? null : sonuc.planlar.find((p) => p.id === (gorunum ?? sonuc.onerilen))!;
  const gorevler = bakilan ? bakilan.gorevler : sonuc.mudahalesizEtki;
  const aktifSahne = sahneler.find((s) => s.changes === girdi)?.name ?? (Object.keys(girdi).length ? "Elle değiştirilen durum" : "Başlangıç krizi");
  const gorevBilgi = new Map(hesapGirdisi.veri.frontline_missions.map((m) => [m.mission_id, m]));

  return (
    <main>
      {ust}
      <section className={`bant s${e.seviye}`}>
        <div><small>Onay makamı</small><strong>Seviye {e.seviye}: {e.makam}</strong><span>{e.kuralId} · {e.neden}{e.slaDk > 0 && ` Karar süresi ${e.slaDk} dk.`}</span></div>
        <div><small>Kriz → plan sonrası</small><strong>{sonuc.krizEskalasyonu.seviye} → {son.seviye}</strong><span>{son.kuralId}</span></div>
        <div><small>Etkilenen görev</small><strong>{etkilenen(sonuc.mudahalesizEtki)} → {etkilenen(onerilen.gorevler)}</strong><span>toplam {gorevler.length} görev</span></div>
        <div><small>Zarar → plan maliyeti</small><strong>{para(sonuc.mudahalesizMaliyet)} → {para(onerilen.toplamMaliyet)}</strong><span>öneri: Plan {sonuc.onerilen}</span></div>
      </section>
      {(sonuc.mudahalesizYikici || onerilen.yikici) && <p className="uyari">{onerilen.yikici ? "Yıkıcı zarar: önerilen plan bile önleyemiyor." : "Müdahale edilmezse zarar yıkıcı düzeyde; önerilen plan önlüyor."}</p>}

      <div className="govde">
        <aside>
          <h2>Sahneler</h2>
          <button aria-pressed={!Object.keys(girdi).length} onClick={() => degis({})}>Başlangıç krizi</button>
          {sahneler.map((s) => <button key={s.id} aria-pressed={girdi === s.changes} onClick={() => degis(s.changes)}><b>{s.id}</b> {s.name}</button>)}
          <h2>Ne olurdu?</h2>
          {veri.supply_hubs.map((h) => {
            const g = oku(`${h.supply_id}.delay_hours`, h.delay_hours), o = Math.round(oku(`${h.supply_id}.delivered_ratio`, h.delivered_ratio) * 100);
            return (
              <fieldset key={h.supply_id}>
                <legend>{h.name}</legend>
                <label>Gecikme <b>{g} saat</b><input type="range" min={0} max={36} value={g} onChange={(x) => ayarla(`${h.supply_id}.delay_hours`, +x.target.value)} /></label>
                <label>Teslimat <b>%{o}</b><input type="range" min={0} max={100} step={5} value={o} onChange={(x) => ayarla(`${h.supply_id}.delivered_ratio`, +x.target.value / 100)} /></label>
              </fieldset>);
          })}
          <fieldset>
            <legend>Ekip görev yerine kaçta varıyor?</legend>
            {veri.shared_teams.map((t) => { const yol = `${t.team_id}.ready_hour`, saat = oku(yol, 0); return (
              <label key={t.team_id}>{t.name} <b>{saat ? `${saat}. saat` : "hazır"}</b><input type="range" min={0} max={24} value={saat} onChange={(x) => ayarla(yol, +x.target.value)} /></label>); })}
          </fieldset>
          <label>Karar saati <b>{oku("karar_saati", 0)}</b><input type="range" min={0} max={12} value={oku("karar_saati", 0)} onChange={(x) => ayarla("karar_saati", +x.target.value)} /></label>
          <label>Bütçe sınırı <b>{para(oku("max_rebalancing_budget_usd", veri.max_rebalancing_budget_usd))}</b><input type="range" min={0} max={100000} step={1000} value={oku("max_rebalancing_budget_usd", veri.max_rebalancing_budget_usd)} onChange={(x) => ayarla("max_rebalancing_budget_usd", +x.target.value)} /></label>
          <label>Kurum dayanma gücü ($)<input type="number" min={0} placeholder="girilmedi" value={String(girdi.kurum_dayanma_gucu_usd ?? "")} onChange={(x) => gucuAyarla(x.target.value)} /></label>
        </aside>

        <div>
          <section className="planlar">
            {sonuc.planlar.map((p) => (
              <article key={p.id} className={p.id === sonuc.onerilen ? "onerilen" : ""}>
                <h2>Plan {p.id}: {PLAN_ADI[p.id]}</h2>
                <p><mark className={p.gecerli ? "yesil" : "kirmizi"}>{!p.uygulanabilir ? "Uygulanamaz" : p.gecerli ? "Geçerli" : "Geçerli değil"}</mark> {p.id === sonuc.onerilen && <b>{sonuc.oneriTuru === "GECERLI" ? "Önerilen" : "En az zararlı seçenek"}</b>}</p>
                <strong>{p.uygulanabilir ? para(p.toplamMaliyet) : "–"}</strong>
                <ul>{planGerekcesi(sonuc, p.id).map((c) => <li key={c} className={c.startsWith("Uyarı:") ? "kotu" : ""}>{c}</li>)}</ul>
              </article>))}
          </section>

          <section className="gorevler">
            <div className="dugmeler"><h2>Görevler</h2>
              <button aria-pressed={gorunum === "MUD"} onClick={() => setGorunum("MUD")}>Müdahalesiz</button>
              {sonuc.planlar.filter((p) => p.uygulanabilir).map((p) => <button key={p.id} aria-pressed={bakilan?.id === p.id} onClick={() => setGorunum(p.id)}>Plan {p.id}</button>)}
            </div>
            <table>
              <thead><tr><th>Görev</th><th>Öncelik</th><th>Saat</th><th>Durum</th><th>Etki</th><th>Neden</th></tr></thead>
              <tbody>{gorevler.map((g) => {
                const m = gorevBilgi.get(g.id)!;
                return (
                  <tr key={g.id}>
                    <td><b>{g.id.replace("MSN-", "")}</b> {m.name}</td><td>{ONCELIK[g.oncelik]}</td><td>{m.scheduled_start_hour} → {g.baslangic ?? "–"}</td>
                    <td><mark className={g.renk}>{durum(g)}</mark></td><td>{ETKI[g.etki]}</td><td>{g.nedenler.join("; ")}</td>
                  </tr>);
              })}</tbody>
            </table>
          </section>

          <section className="alt">
            <p>Stratejik koruma <b>{yuzde(sonuc.kpi.stratejikKorumaOrani)}</b></p><p>Zincirleme kontrol <b>{yuzde(sonuc.kpi.zincirlemeKontrolOrani)}</b></p>
            <p>Bütçe kullanımı <b>{yuzde(sonuc.kpi.butceKullanimOrani)}</b></p><p>Maliyet azaltma <b>{yuzde(sonuc.kpi.maliyetAzaltmaOrani)}</b></p>
          </section>
          <Kararlar sonuc={sonuc} senaryo={`${VERILER[secim].ad}: ${aktifSahne}${acil.length ? ` + ${acil.length} acil görev` : ""}`} />
          <Analiz girdi={hesapGirdisi} />
          <section className="acil">
            <AcilGorevFormu key={secim} veri={asil} ekle={(g) => setAcil([...acil, g])} />
            {fark && <>
              <p><b>Eklenen: {acil.map((g) => g.ad).join(", ")}.</b> Plan maliyeti {para(fark.once.planlar.find((p) => p.id === fark.once.onerilen)!.toplamMaliyet)} → {para(onerilen.toplamMaliyet)}, onay seviyesi {fark.once.eskalasyon.seviye} → {e.seviye}.</p>
              <p>{fark.gorevler.length ? `Değişen görevler: ${fark.gorevler.map((f) => `${gorevBilgi.get(f.id)?.name ?? f.id} (${f.yeni === null ? "artık yapılamıyor" : f.onceki === null ? `artık yapılıyor, ${f.yeni}. saat` : f.onceki !== f.yeni ? `${f.onceki} → ${f.yeni}. saat` : `malzeme ${f.oncekiBirim} → ${f.yeniBirim}`})`).join(", ")}.` : "Diğer görevlerin planı değişmedi."}</p>
              <button onClick={() => setAcil([])}>Acil görevleri kaldır</button></>}
          </section>
          {sonuc.aramaTuru === "SINIRLI" && <p className="not">Seçenek çok olduğu için sınırlı arama yapıldı; sonuç en iyi olmayabilir.</p>}
        </div>
      </div>
    </main>
  );
}
