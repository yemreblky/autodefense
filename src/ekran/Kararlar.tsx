import { useEffect, useState } from "react";
import { kararKpi, kararOlustur, type KararKaydi } from "../../motor/karar-kaydi.ts";
import type { Plan, Sonuc } from "../../motor/referans-motor.ts";

const ANAHTAR = "autodefense-kararlar";
const oku = (): KararKaydi[] => { try { const k = JSON.parse(localStorage.getItem(ANAHTAR) ?? "[]"); return Array.isArray(k) ? k : []; } catch { return []; } };
const yuzde = (n: number | null) => (n === null ? "–" : `%${Math.round(n * 100)}`);
const sure = (dk: number) => { const s = Math.round(dk * 60); return `${Math.floor(s / 60)} dk ${s % 60} sn`; };

/** Tespit zamanı: bu durumun ekranda hesaplandığı an. */
export function Kararlar({ sonuc, senaryo }: { sonuc: Sonuc; senaryo: string }) {
  const [kayitlar, setKayitlar] = useState(oku), [tespit, setTespit] = useState(Date.now), [secilen, setSecilen] = useState<Plan["id"]>(sonuc.onerilen), [gerekce, setGerekce] = useState(""), [mesaj, setMesaj] = useState("");
  useEffect(() => { setTespit(Date.now()); setSecilen(sonuc.onerilen); setGerekce(""); setMesaj(""); }, [sonuc]);
  const yaz = (k: KararKaydi[]) => { setKayitlar(k); try { localStorage.setItem(ANAHTAR, JSON.stringify(k)); } catch { setMesaj("Kayıt bu tarayıcıda saklanamadı."); } };
  const kpi = kararKpi(kayitlar), verildi = mesaj.startsWith("Kaydedildi");
  return (
    <section className="kararlar">
      <h2>Karar</h2>
      {sonuc.krizEskalasyonu.seviye === 0 ? <p>Sapma yok, onay gerekmiyor.</p> : (
        <form className="satir" onSubmit={(e) => {
          e.preventDefault();
          const { kayit, hata } = kararOlustur(sonuc, { senaryo, tespit, karar: Date.now(), secilen, gerekce });
          if (!kayit) return setMesaj(hata!);
          setMesaj(`Kaydedildi: Plan ${kayit.secilen}, ${kayit.makam}, ${sure(kayit.sureDk)}.`); yaz([kayit, ...kayitlar]);
        }}>
          <label>Seçilen plan<select value={secilen} onChange={(e) => setSecilen(e.target.value as Plan["id"])}>{sonuc.planlar.filter((p) => p.uygulanabilir).map((p) => <option key={p.id} value={p.id}>Plan {p.id}{p.id === sonuc.onerilen ? " (önerilen)" : ""}</option>)}</select></label>
          <label className="genis">Gerekçe {secilen !== sonuc.onerilen && "(zorunlu)"}<input value={gerekce} maxLength={200} onChange={(e) => setGerekce(e.target.value)} /></label>
          <button className="onay" disabled={verildi}>{secilen === sonuc.onerilen ? "Onayla" : "Revize et"}</button>
        </form>)}
      {mesaj && <p className={verildi ? "" : "kotu"} role="status">{mesaj}</p>}
      <p>Karar <b>{kpi.karar}</b> · Ortalama süre <b>{kpi.ortalamaSureDk === null ? "–" : sure(kpi.ortalamaSureDk)}</b> · SLA'ya uyan <b>{yuzde(kpi.slaUyumOrani)}</b> · Revizyonsuz kabul <b>{yuzde(kpi.kabulOrani)}</b> (hedef en az %85)</p>
      {kayitlar.length > 0 && <details><summary>Simülasyon kayıtları ({kayitlar.length})</summary>
        <table><thead><tr><th>Saat</th><th>Durum</th><th>Karar</th><th>Makam</th><th>Süre</th><th>Gerekçe</th></tr></thead>
          <tbody>{kayitlar.map((k, i) => <tr key={i}><td>{new Date(k.karar).toLocaleTimeString("tr-TR")}</td><td>{k.senaryo}</td><td>{k.tur === "RED" ? `Onaylanmadı: Plan ${k.secilen}` : k.tur === "ONAY" ? `Onay: Plan ${k.secilen}` : `Revizyon: ${k.onerilen} yerine ${k.secilen}`}</td><td>Seviye {k.seviye}: {k.makam}</td><td>{sure(k.sureDk)} / {k.slaDk} dk{!k.slaUygun && " (aşıldı)"}</td><td>{k.gerekce || "–"}</td></tr>)}</tbody></table>
        <button onClick={() => { if (confirm("Bu tarayıcıdaki bütün simülasyon kayıtları silinsin mi?")) yaz([]); }}>Kayıtları sil</button></details>}
    </section>
  );
}
