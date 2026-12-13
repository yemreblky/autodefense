// Öncesi/sonrası: başlangıç durumunu şimdiki durumla karşılaştırır. Hep "müdahale edilmezse" ne olacağını gösterir,
// çünkü Plan B'nin maliyeti kriz büyüse de aynı kalabilir.
import { kararMakami } from "../../motor/karar-kaydi.ts";
import type { Sonuc } from "../../motor/referans-motor.ts";
import { sahneBul, type Durum } from "./oturum.ts";

const para = (n: number) => `${Math.round(n).toLocaleString("tr-TR")} $`;
const yapilamayan = (s: Sonuc) => s.mudahalesizEtki.filter((g) => g.baslangic === null).length;
const etkilenen = (s: Sonuc) => s.mudahalesizEtki.filter((g) => g.gecikme > 0 || g.baslangic === null).length;
const makam = (s: Sonuc) => kararMakami(s, s.planlar.find((p) => p.id === s.onerilen)!).seviye;
const oneri = (s: Sonuc) => (s.krizEskalasyonu.seviye ? `Plan ${s.onerilen}` : "Gerekmiyor");

/** olcu verilirse artış kötü, azalış iyi sayılır. */
const SATIRLAR: { ad: string; yaz: (s: Sonuc) => string; olcu?: (s: Sonuc) => number }[] = [
  { ad: "Müdahalesiz zarar", yaz: (s) => para(s.mudahalesizMaliyet), olcu: (s) => s.mudahalesizMaliyet },
  { ad: "Etkilenen görev", yaz: (s) => String(etkilenen(s)), olcu: etkilenen },
  { ad: "Yapılamayan", yaz: (s) => String(yapilamayan(s)), olcu: yapilamayan },
  { ad: "Kriz seviyesi", yaz: (s) => String(s.krizEskalasyonu.seviye), olcu: (s) => s.krizEskalasyonu.seviye },
  { ad: "Öneri", yaz: oneri },
  { ad: "Onay seviyesi", yaz: (s) => (s.krizEskalasyonu.seviye ? String(makam(s)) : "Yok"), olcu: (s) => (s.krizEskalasyonu.seviye ? makam(s) : 0) },
];

export function Fark({ baz, simdi, ayni, bekliyor, onBaz }: { baz: Durum; simdi: Durum; ayni: boolean; bekliyor: boolean; onBaz: () => void }) {
  const ad = sahneBul(baz.girdi)?.ad ?? "Kendi ayarın";
  return (
    <section className="fark" aria-label="Başlangıca göre değişim" data-bekliyor={bekliyor}>
      <div className="baz"><small>Başlangıç</small><b title={ad}>{ad}</b></div>
      <dl>{SATIRLAR.map(({ ad: satir, yaz, olcu }) => {
        const once = yaz(baz.sonuc), sonra = yaz(simdi.sonuc), fark = olcu ? Math.sign(olcu(simdi.sonuc) - olcu(baz.sonuc)) : 0;
        // Görevler yapılamaz hale geldiği için etkilenen sayısı düşerse bu iyileşme değildir
        const yon = olcu === etkilenen && fark < 0 && yapilamayan(simdi.sonuc) > yapilamayan(baz.sonuc) ? 0 : fark;
        return (
          <div key={satir}><dt>{satir}</dt>
            <dd>{once !== sonra && <><s>{once}</s><i aria-label="yeni değer">→</i></>}<b data-yon={once === sonra ? 0 : yon}>{sonra}</b></dd></div>
        );
      })}</dl>
      <button disabled={ayni || bekliyor} onClick={onBaz}>Bunu başlangıç yap</button>
    </section>
  );
}
