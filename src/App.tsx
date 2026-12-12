import { useEffect, useMemo, useState } from "react";
import type { Degisiklikler } from "../motor/referans-motor.ts";
import { gorevEkle, type AcilGorev } from "../motor/acil-gorev.ts";
import { VERILER, acilGorevEtkisi, ekranSonucu, ikmalNoktalari, type Sahne, type Senaryo, type VeriAdi } from "./motor-baglantisi";
import type { DepoDetay, Gorunum, IkmalNoktasi } from "./tipler";
import { UstBant } from "./ekran/UstBant";
import { SahneSecici } from "./ekran/SahneSecici";
import { SolPanel } from "./ekran/SolPanel";
import { OrtaAlan } from "./ekran/OrtaAlan";
import { AltPlanAlani } from "./ekran/AltPlanAlani";
import { KpiAlani } from "./ekran/KpiAlani";
import { Kararlar } from "./ekran/Kararlar";
import { Analiz } from "./ekran/Analiz";
import { AcilGorevFormu } from "./ekran/AcilGorevFormu";
import "./App.css";

export type AktifFiltre = { tur: "DEPO" | "EKIP"; id: string } | null;
export type DepoAyarlari = Record<string, { gecikmeSaat: number; teslimatOrani: number }>;

export default function App() {
  const [secim, setSecim] = useState<VeriAdi>("sunum");
  const [girdi, setGirdi] = useState<Degisiklikler>({}); // motorun kendi yolları: "SUP-HUB-1.delay_hours" gibi
  const [acilGorevler, setAcilGorevler] = useState<AcilGorev[]>([]);
  const [seciliIkmalId, setSeciliIkmalId] = useState("SUP-HUB-1");
  const [aktifFiltre, setAktifFiltre] = useState<AktifFiltre>(null);
  const [gorunum, setGorunum] = useState<Gorunum>("MUD");

  const asil: Senaryo = VERILER[secim].veri;
  const senaryo = useMemo(() => acilGorevler.reduce(gorevEkle, asil) as Senaryo, [acilGorevler, asil]);
  const sahneler = asil.stress_test_presets as Sahne[];
  const noktalar = ikmalNoktalari(senaryo);

  // Motor, son hareketten 100 ms sonra çalışır
  const canli = useMemo(() => ({ veri: senaryo, girdi }), [senaryo, girdi]);
  const [hesap, setHesap] = useState(canli);
  useEffect(() => {
    const zamanlayici = window.setTimeout(() => setHesap(canli), 100);
    return () => window.clearTimeout(zamanlayici);
  }, [canli]);
  const sonuc = useMemo(() => ekranSonucu(hesap.veri, hesap.girdi), [hesap]);
  const acilEtki = useMemo(
    () => (acilGorevler.length && !sonuc.hatalar.length ? acilGorevEtkisi(asil, hesap.veri, hesap.girdi, sonuc.ham) : []),
    [acilGorevler, asil, hesap, sonuc]
  );

  const deger = (yol: string, varsayilan: number) => Number(girdi[yol] ?? varsayilan);
  const ayarla = (yol: string, yeni: number) => setGirdi((onceki) => ({ ...onceki, [yol]: yeni }));

  const depoAyarlari: DepoAyarlari = Object.fromEntries(
    noktalar.map((n) => [n.id, {
      gecikmeSaat: deger(`${n.id}.delay_hours`, n.varsayilanGecikmeSaat),
      teslimatOrani: Math.round(deger(`${n.id}.delivered_ratio`, n.varsayilanTeslimatOrani) * 100),
    }])
  );
  const gorevEkipHaritasi: Record<string, string> = Object.fromEntries(hesap.veri.frontline_missions.map((m) => [m.mission_id, m.shared_team]));
  const depoDetayHaritasi: Record<string, DepoDetay> = Object.fromEntries(senaryo.supply_hubs.map((h) => [h.supply_id, {
    ...h, emergency_airlift_available: Boolean(girdi[`${h.supply_id}.emergency_airlift_available`] ?? h.emergency_airlift_available),
  }]));

  const depoSec = (nokta: IkmalNoktasi) => {
    setSeciliIkmalId(nokta.id);
    setAktifFiltre((onceki) =>
      seciliIkmalId === nokta.id && onceki?.tur === "DEPO" && onceki.id === nokta.id ? null : { tur: "DEPO", id: nokta.id }
    );
  };
  const ekipSec = (teamId: string) =>
    setAktifFiltre((onceki) => (onceki?.tur === "EKIP" && onceki.id === teamId ? null : { tur: "EKIP", id: teamId }));

  const durumSec = (yeni: Degisiklikler) => {
    setGirdi(yeni);
    setAktifFiltre(null);
    setGorunum("MUD");
  };
  const hepsiniSifirla = () => {
    setSeciliIkmalId("SUP-HUB-1");
    setAcilGorevler([]);
    durumSec({});
  };
  const veriSec = (v: VeriAdi) => {
    setSecim(v);
    hepsiniSifirla();
  };

  if (sonuc.hatalar.length) {
    return (
      <div className="uygulama-kapsayici">
        <p>Girdi geçersiz: {sonuc.hatalar.join(", ")}</p>
        <button type="button" className="btn-sifirla" onClick={hepsiniSifirla}>Sıfırla</button>
      </div>
    );
  }

  const aktifSahne = sahneler.find((s) => s.changes === girdi);
  const durumAdi = aktifSahne ? aktifSahne.name : Object.keys(girdi).length ? "Elle değiştirilen durum" : "Başlangıç krizi";
  const gorunenGorev = sonuc.gorevler[gorunum] ? gorunum : "MUD"; // plan bu durumda uygulanamıyorsa
  return (
    <div className="uygulama-kapsayici">
      <UstBant senaryoAdi={hesap.veri.title} eskalasyon={sonuc.eskalasyon} />
      <SahneSecici
        secim={secim}
        onVeriSec={veriSec}
        sahneler={sahneler}
        aktif={aktifSahne ? aktifSahne.id : Object.keys(girdi).length ? null : ""}
        onSahneSec={(s) => durumSec(s ? s.changes : {})}
      />

      <main className="ana-izgara">
        <SolPanel
          ikmalNoktalari={noktalar}
          depoDetayHaritasi={depoDetayHaritasi}
          seciliIkmalId={seciliIkmalId}
          depoAyarlari={depoAyarlari}
          butceSiniri={deger("max_rebalancing_budget_usd", senaryo.max_rebalancing_budget_usd)}
          onDepoAyarDegistir={(alan, yeni) =>
            alan === "gecikmeSaat" ? ayarla(`${seciliIkmalId}.delay_hours`, yeni) : ayarla(`${seciliIkmalId}.delivered_ratio`, yeni / 100)
          }
          onButceDegistir={(yeni) => ayarla("max_rebalancing_budget_usd", yeni)}
          onSifirla={hepsiniSifirla}
          ekipler={senaryo.shared_teams}
          gorevEtkileri={sonuc.gorevler.MUD!}
          gorevEkipHaritasi={gorevEkipHaritasi}
          aktifFiltre={aktifFiltre}
          onDepoSec={depoSec}
          onEkipSec={ekipSec}
          kararSaati={deger("karar_saati", 0)}
          onKararSaatiDegistir={(saat) => ayarla("karar_saati", saat)}
          ekipVarisSaati={(id) => deger(`${id}.ready_hour`, 0)}
          onEkipVarisDegistir={(id, saat) => ayarla(`${id}.ready_hour`, saat)}
        />
        <OrtaAlan
          gorevEtkileri={sonuc.gorevler[gorunenGorev]!}
          gorevEkipHaritasi={gorevEkipHaritasi}
          aktifFiltre={aktifFiltre}
          onFiltreTemizle={() => setAktifFiltre(null)}
          gorunum={gorunenGorev}
          gorunumler={Object.keys(sonuc.gorevler) as Gorunum[]}
          onGorunumSec={setGorunum}
        />
      </main>

      <AltPlanAlani planlar={sonuc.planlar} mudahalesizMaliyet={sonuc.mudahalesizMaliyet} sinirliArama={sonuc.sinirliArama} />
      <KpiAlani kpiler={sonuc.kpiler} />
      <Kararlar
        sonuc={sonuc.ham}
        senaryo={`${VERILER[secim].ad}: ${durumAdi}${acilGorevler.length ? ` + ${acilGorevler.length} acil görev` : ""}`}
      />
      <details className="gelismis">
        <summary>Gelişmiş: kalan vakit, belirsizlik ve acil görev</summary>
        <Analiz girdi={hesap} />
        <section className="acil">
          <AcilGorevFormu key={secim} veri={asil} ekle={(g) => setAcilGorevler([...acilGorevler, g])} />
          {acilGorevler.length > 0 && (
            <>
              <p><b>Eklenen: {acilGorevler.map((g) => g.ad).join(", ")}</b></p>
              {acilEtki.map((x) => <p key={x}>{x}</p>)}
              <button type="button" onClick={() => setAcilGorevler([])}>Acil görevleri kaldır</button>
            </>
          )}
        </section>
      </details>
    </div>
  );
}
