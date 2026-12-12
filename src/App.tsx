import { useEffect, useMemo, useState } from "react";
import senaryoHam from "../veriler/senaryo-3-entegre-verisi.json";
import kurallarHam from "../veriler/kurallar.json";
import { hesapla } from "../motor/referans-motor";
import type {
  Degisiklikler,
  DepoDetay,
  IkmalNoktasi,
  Kurallar,
  SenaryoVerisi,
} from "./tipler";
import { UstBant } from "./ekran/UstBant";
import { SolPanel } from "./ekran/SolPanel";
import { OrtaAlan } from "./ekran/OrtaAlan";
import { AltPlanAlani } from "./ekran/AltPlanAlani";
import "./App.css";

export type AktifFiltre = { tur: "DEPO" | "EKIP"; id: string } | null;
export type DepoAyarlari = Record<
  string,
  { gecikmeSaat: number; teslimatOrani: number }
>;

const senaryo = senaryoHam as unknown as SenaryoVerisi;
const kurallar = kurallarHam as unknown as Kurallar;

function yuzdeyeCevir(oran: number): number {
  return oran <= 1 ? Math.round(oran * 100) : Math.round(oran);
}

function varsayilanDepoAyarlariniGetir(): DepoAyarlari {
  const ayarlar: DepoAyarlari = {};
  for (const nokta of senaryo.ikmalNoktalari) {
    ayarlar[nokta.id] = {
      gecikmeSaat: nokta.varsayilanGecikmeSaat,
      teslimatOrani: yuzdeyeCevir(nokta.varsayilanTeslimatOrani),
    };
  }
  return ayarlar;
}

export default function App() {
  const [seciliIkmalId, setSeciliIkmalId] = useState<string>(
    senaryo.ikmalNoktalari[0].id
  );
  const [depoAyarlari, setDepoAyarlari] = useState<DepoAyarlari>(
    varsayilanDepoAyarlariniGetir
  );
  const [butceSiniri, setButceSiniri] = useState<number>(
    senaryo.varsayilanButce
  );
  const [aktifFiltre, setAktifFiltre] = useState<AktifFiltre>(null);

  const [debouncedDurum, setDebouncedDurum] = useState({
    seciliIkmalId,
    depoAyarlari,
    butceSiniri,
  });

  useEffect(() => {
    const zamanlayici = window.setTimeout(() => {
      setDebouncedDurum({ seciliIkmalId, depoAyarlari, butceSiniri });
    }, 100);

    return () => window.clearTimeout(zamanlayici);
  }, [seciliIkmalId, depoAyarlari, butceSiniri]);

  const sonuc = useMemo(() => {
    const {
      seciliIkmalId: aktifId,
      depoAyarlari: ayarlar,
      butceSiniri: butce,
    } = debouncedDurum;

    // Tüm depolardaki değişiklikleri senaryo kopyasına işle
    const guncelSenaryo: SenaryoVerisi = {
      ...senaryo,
      ikmalNoktalari: senaryo.ikmalNoktalari.map((nokta) => {
        const ayar = ayarlar[nokta.id];
        if (!ayar) return nokta;
        return {
          ...nokta,
          varsayilanGecikmeSaat: ayar.gecikmeSaat,
          varsayilanTeslimatOrani: ayar.teslimatOrani / 100,
        };
      }),
      supply_hubs: senaryo.supply_hubs?.map((hub) => {
        const ayar = ayarlar[hub.supply_id];
        if (!ayar) return hub;
        return {
          ...hub,
          delay_hours: ayar.gecikmeSaat,
          delivered_ratio: ayar.teslimatOrani / 100,
        };
      }),
    };

    const aktifAyar = ayarlar[aktifId];
    const degisiklikler: Degisiklikler = {
      seciliIkmalId: aktifId,
      gecikmeSaat: aktifAyar.gecikmeSaat,
      teslimatOrani: aktifAyar.teslimatOrani,
      butceSiniri: butce,
    };

    return hesapla(guncelSenaryo, kurallar, degisiklikler);
  }, [debouncedDurum]);

  const gorevEkipHaritasi = useMemo(() => {
    const harita: Record<string, string> = {};
    for (const m of senaryo.frontline_missions ?? []) {
      harita[m.mission_id] = m.shared_team;
    }
    return harita;
  }, []);

  const depoDetayHaritasi = useMemo(() => {
    const harita: Record<string, DepoDetay> = {};
    for (const hub of senaryo.supply_hubs ?? []) {
      harita[hub.supply_id] = hub;
    }
    return harita;
  }, []);

  const depoSec = (nokta: IkmalNoktasi) => {
    if (seciliIkmalId !== nokta.id) {
      // Başka depoya geçerken önceki deponun değerleri depoAyarlari içinde korunur
      setSeciliIkmalId(nokta.id);
      setAktifFiltre({ tur: "DEPO", id: nokta.id });
      return;
    }

    setAktifFiltre((onceki) =>
      onceki?.tur === "DEPO" && onceki.id === nokta.id
        ? null
        : { tur: "DEPO", id: nokta.id }
    );
  };

  const aktifDepoGuncelle = (
    alan: "gecikmeSaat" | "teslimatOrani",
    deger: number
  ) => {
    setDepoAyarlari((onceki) => ({
      ...onceki,
      [seciliIkmalId]: {
        ...onceki[seciliIkmalId],
        [alan]: deger,
      },
    }));
  };

  const ekipSec = (teamId: string) => {
    setAktifFiltre((onceki) =>
      onceki?.tur === "EKIP" && onceki.id === teamId
        ? null
        : { tur: "EKIP", id: teamId }
    );
  };

  const hepsiniSifirla = () => {
    setSeciliIkmalId(senaryo.ikmalNoktalari[0].id);
    setDepoAyarlari(varsayilanDepoAyarlariniGetir());
    setButceSiniri(senaryo.varsayilanButce);
    setAktifFiltre(null);
  };

  return (
    <div className="uygulama-kapsayici">
      <UstBant senaryoAdi={senaryo.senaryoAdi} eskalasyon={sonuc.eskalasyon} />

      <main className="ana-izgara">
        <SolPanel
          ikmalNoktalari={senaryo.ikmalNoktalari}
          depoDetayHaritasi={depoDetayHaritasi}
          seciliIkmalId={seciliIkmalId}
          depoAyarlari={depoAyarlari}
          butceSiniri={butceSiniri}
          onDepoAyarDegistir={aktifDepoGuncelle}
          onButceDegistir={setButceSiniri}
          onSifirla={hepsiniSifirla}
          ekipler={senaryo.shared_teams ?? []}
          gorevEtkileri={sonuc.gorevEtkileri}
          gorevEkipHaritasi={gorevEkipHaritasi}
          aktifFiltre={aktifFiltre}
          onDepoSec={depoSec}
          onEkipSec={ekipSec}
        />
        <OrtaAlan
          gorevEtkileri={sonuc.gorevEtkileri}
          gorevEkipHaritasi={gorevEkipHaritasi}
          aktifFiltre={aktifFiltre}
          onFiltreTemizle={() => setAktifFiltre(null)}
        />
      </main>

      <AltPlanAlani planlar={sonuc.planlar} />
    </div>
  );
}
