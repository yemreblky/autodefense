import type { AktifFiltre, DepoAyarlari } from "../App";
import type {
  DepoDetay,
  GorevEtki,
  IkmalNoktasi,
  OrtakEkip,
} from "../tipler";

interface SolPanelProps {
  ikmalNoktalari: IkmalNoktasi[];
  depoDetayHaritasi: Record<string, DepoDetay>;
  seciliIkmalId: string;
  depoAyarlari: DepoAyarlari;
  butceSiniri: number;
  onDepoAyarDegistir: (
    alan: "gecikmeSaat" | "teslimatOrani",
    deger: number
  ) => void;
  onButceDegistir: (yeniButce: number) => void;
  onSifirla: () => void;
  ekipler: OrtakEkip[];
  gorevEtkileri: GorevEtki[];
  gorevEkipHaritasi: Record<string, string>;
  aktifFiltre: AktifFiltre;
  onDepoSec: (nokta: IkmalNoktasi) => void;
  onEkipSec: (teamId: string) => void;
  kararSaati: number;
  onKararSaatiDegistir: (saat: number) => void;
  ekipVarisSaati: (teamId: string) => number;
  onEkipVarisDegistir: (teamId: string, saat: number) => void;
}

export function SolPanel({
  ikmalNoktalari,
  depoDetayHaritasi,
  seciliIkmalId,
  depoAyarlari,
  butceSiniri,
  onDepoAyarDegistir,
  onButceDegistir,
  onSifirla,
  ekipler,
  gorevEtkileri,
  gorevEkipHaritasi,
  aktifFiltre,
  onDepoSec,
  onEkipSec,
  kararSaati,
  onKararSaatiDegistir,
  ekipVarisSaati,
  onEkipVarisDegistir,
}: SolPanelProps) {
  const aktifAyar = depoAyarlari[seciliIkmalId];

  return (
    <aside className="panel sol-panel">
      <div className="panel-baslik">
        <h2>Arka Hat & What-If</h2>
        <button type="button" className="btn-sifirla" onClick={onSifirla}>
          Sıfırla
        </button>
      </div>

      {/* TIKLANABİLİR ARKA HAT DEPO KARTLARI */}
      <div className="depo-bolumu">
        <div className="bolum-alt-baslik">
          <span>Arka Hat İkmal Depoları</span>
          <span className="ekip-ipucu">Seç & görevleri vurgula</span>
        </div>

        <div className="depo-listesi">
          {ikmalNoktalari.map((nokta) => {
            const aktifMi = seciliIkmalId === nokta.id;
            const vurguluMu =
              aktifFiltre?.tur === "DEPO" && aktifFiltre.id === nokta.id;

            const ayar = depoAyarlari[nokta.id];
            const gecikme = ayar.gecikmeSaat;
            const teslimat = ayar.teslimatOrani;

            const depoDurum =
              gecikme >= 8 || teslimat <= 75
                ? "kirmizi"
                : gecikme > 0 || teslimat < 100
                ? "sari"
                : "yesil";

            const detay = depoDetayHaritasi[nokta.id];

            return (
              <button
                key={nokta.id}
                type="button"
                onClick={() => onDepoSec(nokta)}
                className={`depo-karti durum-${depoDurum} ${
                  aktifMi || vurguluMu ? "depo-secili" : ""
                }`}
              >
                <div className="depo-ust">
                  <strong>{nokta.id}</strong>
                  <div className="depo-rozetler">
                    {detay?.emergency_airlift_available && (
                      <span className="rozet-hava">HAVA İKMALİ</span>
                    )}
                    <span className={`rozet-durum bg-${depoDurum}`}>
                      {gecikme === 0 && teslimat === 100
                        ? "NORMAL"
                        : `+${gecikme}sa / %${teslimat}`}
                    </span>
                  </div>
                </div>
                <span className="depo-ad">{nokta.ad}</span>
                {detay?.item && <span className="depo-urun">{detay.item}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* AKTİF DEPO PARAMETRE SLIDER'LARI */}
      <div className="slider-bolumu">
        <div className="kontrol-grubu">
          <div className="kontrol-ust">
            <label htmlFor="gecikme-slider">Gecikme ({seciliIkmalId})</label>
            <strong>{aktifAyar.gecikmeSaat} saat</strong>
          </div>
          <input
            id="gecikme-slider"
            type="range"
            min={0}
            max={36}
            step={1}
            value={aktifAyar.gecikmeSaat}
            onChange={(e) =>
              onDepoAyarDegistir("gecikmeSaat", Number(e.target.value))
            }
          />
        </div>

        <div className="kontrol-grubu">
          <div className="kontrol-ust">
            <label htmlFor="teslimat-slider">
              Teslimat Oranı ({seciliIkmalId})
            </label>
            <strong>%{aktifAyar.teslimatOrani}</strong>
          </div>
          <input
            id="teslimat-slider"
            type="range"
            min={0}
            max={100}
            step={5}
            value={aktifAyar.teslimatOrani}
            onChange={(e) =>
              onDepoAyarDegistir("teslimatOrani", Number(e.target.value))
            }
          />
        </div>

        <div className="kontrol-grubu">
          <div className="kontrol-ust">
            <label htmlFor="butce-slider">Ek Harcama Limiti</label>
            <strong>{butceSiniri.toLocaleString("tr-TR")} $</strong>
          </div>
          <input
            id="butce-slider"
            type="range"
            min={0}
            max={150000}
            step={5000}
            value={butceSiniri}
            onChange={(e) => onButceDegistir(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="slider-bolumu">
        <div className="kontrol-grubu">
          <div className="kontrol-ust">
            <label htmlFor="karar-slider">Karar Saati</label>
            <strong>{kararSaati}. saat</strong>
          </div>
          <input
            id="karar-slider"
            type="range"
            min={0}
            max={12}
            value={kararSaati}
            onChange={(e) => onKararSaatiDegistir(Number(e.target.value))}
          />
        </div>
      </div>

      {/* ORTAK SAHA EKİPLERİ */}
      {ekipler.length > 0 && (
        <div className="ekip-bolumu">
          <div className="bolum-alt-baslik">
            <span>Ortak Saha Ekipleri</span>
            <span className="ekip-ipucu">Görevleri vurgula</span>
          </div>

          <div className="ekip-listesi">
            {ekipler.map((ekip) => {
              const bagliGorevler = gorevEtkileri.filter(
                (g) => gorevEkipHaritasi[g.id] === ekip.team_id
              );
              const kirmizi = bagliGorevler.filter(
                (g) => g.durum === "KIRMIZI"
              ).length;
              const sari = bagliGorevler.filter(
                (g) => g.durum === "SARI"
              ).length;
              const ekipDurum =
                kirmizi > 0 ? "kirmizi" : sari > 0 ? "sari" : "yesil";
              const seciliMi =
                aktifFiltre?.tur === "EKIP" && aktifFiltre.id === ekip.team_id;

              return (
                <button
                  key={ekip.team_id}
                  type="button"
                  onClick={() => onEkipSec(ekip.team_id)}
                  className={`ekip-karti durum-${ekipDurum} ${
                    seciliMi ? "ekip-secili" : ""
                  }`}
                >
                  <div className="ekip-ust">
                    <strong>{ekip.team_id}</strong>
                    <span className={`rozet-durum bg-${ekipDurum}`}>
                      {kirmizi > 0
                        ? `${kirmizi} KRİTİK`
                        : sari > 0
                        ? `${sari} RİSKLİ`
                        : "UYGUN"}
                    </span>
                  </div>
                  <span className="ekip-ad">{ekip.name}</span>
                  <div className="ekip-alt">
                    <span>{bagliGorevler.length} görev</span>
                    <span>Eşzamanlı limit: {ekip.max_concurrent_missions}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {aktifFiltre?.tur === "EKIP" && (
            <div className="kontrol-grubu ekip-varis">
              <div className="kontrol-ust">
                <label htmlFor="varis-slider">Göreve Varış ({aktifFiltre.id})</label>
                <strong>{ekipVarisSaati(aktifFiltre.id)}. saat</strong>
              </div>
              <input
                id="varis-slider"
                type="range"
                min={0}
                max={24}
                value={ekipVarisSaati(aktifFiltre.id)}
                onChange={(e) =>
                  onEkipVarisDegistir(aktifFiltre.id, Number(e.target.value))
                }
              />
            </div>
          )}
        </div>
      )}
    </aside>
  );
}