// Haritadan önceki düz yazı ekranı: sorun, sistem nasıl çalışır, farkımız, sınırımız. Yaklaşık bir dakikada okunur.
import { useEffect } from "react";

export const acilisAdresi = () => location.hash === "#acilis";

const BOLUMLER: [string, string][] = [
  ["Farkımız", "Sonuç tahmin değil, yazılı kurallardan çıkar: aynı girdi hep aynı sonucu verir. Her planın bedeli açıkça görünür. Yetkili, bedelleri tek tek kabul etmeden onay veremez."],
  ["Sınırımız", "Senaryo kurgusaldır ve bazı maliyetler bizim varsayımımızdır. Görevler arası yol süresi ayrıca hesaplanmaz. Kullanıcı girişi ve dijital imza yoktur."],
];
const ADIMLAR: [string, string][] = [
  ["Gecikme girilir", "Süre, gelen malzeme, yedek, ekip"],
  ["Etki hesaplanır", "Hangi görev, kaç saat, ne kadar zarar"],
  ["Üç plan çıkar", "Koru, uçur veya ertele"],
  ["İnsan karar verir", "Onaylar, değiştirir veya reddeder"],
  ["Rapor iner", "İnternetsiz okunabilen PDF"],
];

export function Acilis({ onGec }: { onGec: () => void }) {
  useEffect(() => {
    history.replaceState(null, "", "#acilis");
    const tus = (e: KeyboardEvent) => { if (!e.repeat && (e.key === "ArrowRight" || e.key === "PageDown")) { e.preventDefault(); onGec(); } };
    addEventListener("keydown", tus);
    return () => { removeEventListener("keydown", tus); history.replaceState(null, "", location.pathname); };
  }, [onGec]);
  return (
    <main className="acilis">
      <header><h1>Tek bir gecikme,<br />bütün görevleri etkileyebilir.</h1>
        <p>Arka hatta bir sevkiyat gecikir. Ön hatta o malzemeyi, aynı ekibi veya önceki görevi bekleyen işler de gecikir. Bu zincir telefonla ve tabloyla geç fark edilir.</p></header>
      <section><h2>AUTODEFENSE zinciri hesaplar ve üç çıkış yolu sunar</h2>
        <ol>{ADIMLAR.map(([ad, alt]) => <li key={ad}><b>{ad}</b><span>{alt}</span></li>)}</ol></section>
      <div className="ikili">{BOLUMLER.map(([ad, yazi]) => <section key={ad}><h2>{ad}</h2><p>{yazi}</p></section>)}</div>
      <footer><button autoFocus onClick={onGec}>Vadiye geç</button><span>Sistem önerir, kararı insan verir.</span></footer>
    </main>
  );
}
