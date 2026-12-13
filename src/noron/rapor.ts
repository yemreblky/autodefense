// Plan raporu: 1. sayfa kâğıttan uygulanabilen acil durum kartı, 2. sayfa planların karşılaştırması ve karar kaydı.
// PDF tarayıcının içinde üretilir; veri dışarı gönderilmez. Bütün sayılar motorun sonucundan gelir.
import type { Content, TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import { planGerekcesi } from "../../motor/gerekce.ts";
import { kararMakami, type KararKaydi } from "../../motor/karar-kaydi.ts";
import { bedeller, CIFT_ONAY_SEVIYESI } from "../../motor/onay.ts";
import { degistir, type GorevDurumu, type Plan } from "../../motor/referans-motor.ts";
import kurallar from "../../veriler/kurallar.json";
import { deger, sahneBul, veri, type Durum } from "./oturum.ts";

/** sonKarar: sayı, null (sınır yok) veya undefined (hesaplanamadı) */
export type RaporGirdisi = { durum: Durum; plan: Plan; karar: KararKaydi | null; simdi: number; sonKarar: number | null | undefined };

const ONCELIK: Record<string, string> = { STRATEGIC: "Stratejik", HIGH: "Yüksek", NORMAL: "Normal", DEFERRABLE: "Ertelenebilir" };
const SIRA = Object.keys(ONCELIK);
const para = (n: number) => `${Math.round(n).toLocaleString("tr-TR")} $`;
const zaman = (ms: number) => new Date(ms).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const planAdi = (id: Plan["id"]) => `Plan ${id} (${kurallar.planPolitikalari[id].ad})`;
const bas = (...x: string[]): TableCell[] => x.map((text) => ({ text, bold: true, fillColor: "#e6ebf0" }));
const cizgili = { hLineWidth: () => 0.5, vLineWidth: () => 0, hLineColor: () => "#9aa7b3", paddingTop: () => 2.5, paddingBottom: () => 2.5 };

function durumYazisi(g: GorevDurumu): string {
  if (g.baslangic === null) return "YAPILAMIYOR";
  return [g.gecikme > 0 ? `${g.gecikme} saat geç` : "", g.toleransAsimi > 0 ? "sınırı aşıyor" : "", g.kapsam === "KISMI" ? (g.gecikme > 0 ? "eksik malzeme" : "Eksik malzeme") : ""].filter(Boolean).join(", ") || "Zamanında";
}

export function raporDurumu({ durum, plan, karar }: Pick<RaporGirdisi, "durum" | "plan" | "karar">): { yazi: string; dosya: string } {
  if (karar && karar.secilen === plan.id) return karar.tur === "RED" ? { yazi: "ONAYLANMADI", dosya: "onaylanmadi" } : { yazi: "ONAYLI", dosya: "onayli" };
  return kararMakami(durum.sonuc, plan).seviye === 0 ? { yazi: "ONAY GEREKMİYOR", dosya: "onaysiz" } : { yazi: "TASLAK, ONAY BEKLİYOR", dosya: "taslak" };
}

export function raporTanimi(x: RaporGirdisi): TDocumentDefinitions {
  const { durum, plan, karar, simdi, sonKarar } = x, { sonuc, girdi } = durum, v = degistir(veri, girdi);
  const damga = raporDurumu(x).yazi, onayli = damga === "ONAYLI", makam = kararMakami(sonuc, plan), cift = makam.seviye >= CIFT_ONAY_SEVIYESI;
  const gorev = new Map<string, any>(v.frontline_missions.map((m: any) => [m.mission_id, m])), depoAdi = new Map<string, string>(v.supply_hubs.map((h: any) => [h.supply_id, h.name]));
  const ekip = new Map<string, string>(v.shared_teams.map((t: any) => [t.team_id, t.name]));
  const adla = (s: string) => [...gorev].reduce((a, [id, m]) => a.replaceAll(id, m.name), [...ekip].reduce((a, [id, ad]) => a.replaceAll(id, ad), s));
  const gerekce = planGerekcesi(sonuc, plan.id).map(adla), { kutular, bilgi } = bedeller(v, plan), krizSaati = Number(deger(girdi, "karar_saati"));
  const gorevler = [...plan.gorevler].sort((a, b) => SIRA.indexOf(a.oncelik) - SIRA.indexOf(b.oncelik) || (a.baslangic ?? Infinity) - (b.baslangic ?? Infinity));
  const onerilen = sonuc.planlar.find((p) => p.id === sonuc.onerilen)!;
  const sonKararYazisi = !plan.havaIkmalleri.length ? "Uçuş yok, kararın saati sonucu değiştirmiyor."
    : plan.id !== sonuc.onerilen ? "Yalnızca önerilen plan için hesaplanır."
    : sonKarar === undefined ? "Hesaplanamadı." : sonKarar === null ? "Bu planın süresi içinde bir sınır bulunmadı." : `En geç krizin ${sonKarar}. saati. Sonrasında plan görev kaybettiriyor.`;

  const satir = (ad: string, deger_: string): TableCell[] => [{ text: ad, bold: true }, deger_];
  const bedelListesi: Content = kutular.length || bilgi.length
    ? { ul: [...kutular.map((k) => `${k.baslik}: ${k.maddeler.join(", ")}`), ...(bilgi.length ? [`Kabul edilebilir sınırda: ${bilgi.join(", ")}`] : [])] }
    : "Yok. Bütün görevler zamanında ve tam malzemeyle.";

  const kart: Content[] = [
    { columns: [{ text: "ACİL DURUM KARTI", style: "baslik" }, { width: "auto", table: { body: [[{ text: damga, bold: true, fontSize: 13, margin: [6, 2, 6, 2] }]] }, layout: { hLineWidth: () => 2, vLineWidth: () => 2 } }] },
    { text: `${sahneBul(girdi)?.ad ?? "Elle ayarlanmış koşullar"}. Krizin ${krizSaati}. saati, belge ${zaman(simdi)}`, margin: [0, 0, 0, 6] },
    { layout: cizgili, table: { widths: [112, "*"], body: [
      satir(onayli ? "Uygulanacak plan" : "İncelenen plan", `${planAdi(plan.id)}${plan.id !== onerilen.id ? `. Sistemin önerisi: ${planAdi(onerilen.id)}` : sonuc.krizEskalasyonu.seviye ? (plan.gecerli ? ". Sistemin önerisi de bu." : ". Geçerli plan yok, en az zararlısı bu.") : ""}`),
      satir("Gerekçe", gerekce.slice(0, 2).join(" ")),
      ...plan.havaIkmalleri.map((h) => satir("Helikopter", `${depoAdi.get(h.hub)}: ${h.birim} birim, krizin ${h.varisSaati}. saatinde varış, ${para(h.maliyet)}`)),
      satir("Son karar saati", sonKararYazisi),
      satir("Kararı veren makam", makam.seviye === 0 ? "Onay gerekmiyor, sistem izliyor." : `Seviye ${makam.seviye}: ${cift ? `önce ${v.escalation_rules.level_2_tactical.owner} uygun görür, sonra ` : ""}${makam.makam}${cift ? " onaylar" : ""}. Hedef süre ${makam.slaDk} dakika.`),
    ] } },
    { text: "Görevler, öncelik sırasıyla", style: "ara" },
    { layout: cizgili, fontSize: 8.5, table: { headerRows: 1, widths: [12, "*", 54, 122, 42, 44, 92], body: [
      bas("", "Görev", "Öncelik", "Ekip", "Başlama", "Malzeme", "Durum"),
      ...gorevler.map((g, i): TableCell[] => { const m = gorev.get(g.id); return [String(i + 1), m.name, ONCELIK[g.oncelik], ekip.get(m.shared_team) ?? "", g.baslangic === null ? "–" : `${g.baslangic}. saat`, `${g.birim}/${m.required_units}`, { text: durumYazisi(g), bold: durumYazisi(g) !== "Zamanında" }]; }),
    ] } },
    { text: onayli ? "Kabul edilen bedeller" : "Onaylanırsa kabul edilecek bedeller", style: "ara" }, bedelListesi,
    { text: "Sistem yokken ne yapılacak?", style: "ara" },
    { ol: [
      damga.startsWith("TASLAK") || damga === "ONAYLANMADI" ? "Bu plan onaylanmadı. Yukarıdaki makam onay vermeden uygulama." : "Görevleri tablodaki saatlere göre yürüt. Malzeme yetmezse öncelik sırasını koru.",
      "Yeni gecikme, eksik teslimat veya ekip kaybı olursa bu plan geçersizdir. Yukarıdaki makama haber ver.",
      "Yeni kararı yine aynı makam verir. Kararı aşağıya elle yaz, sistem açılınca işle.",
    ] },
    { margin: [0, 8, 0, 0], layout: cizgili, table: { widths: ["*", "*"], heights: 17, body: [["Aranacak kişi:", "Telefon:"], ["Yeni karar:", "Gerekçe:"], ["Saat:", "Onaylayan ve imza:"]] } },
  ];

  const kaynak = v.supply_hubs.map((h: any): TableCell[] => [h.name, h.delay_hours > 0 ? `${h.delay_hours} saat` : "Yok", `%${Math.round(h.delivered_ratio * 100)}`, `${v.local_buffer_inventory[h.supply_id]} birim`, h.emergency_airlift_available ? "Var" : "Yok"]);
  const karsilastirma: [string, (p: Plan) => string][] = [
    ["Durum", (p) => !p.uygulanabilir ? "Uygulanamaz" : p.gecerli ? "Geçerli" : "Geçersiz"],
    ["Korunan stratejik görev", (p) => `${p.korunanStratejik}/${v.frontline_missions.filter((m: any) => m.priority === "STRATEGIC").length}`],
    ["Sınır aşan veya yapılamayan", (p) => String(p.gorevler.filter((g) => g.baslangic === null || g.toleransAsimi > 0).length)],
    ["Geciken veya yapılamayan", (p) => String(p.gorevler.filter((g) => g.baslangic === null || g.gecikme > 0).length)],
    ["Ek harcama", (p) => para(p.ekHarcama)],
    ["Gecikme ve iptal cezası", (p) => para(p.cezaMaliyeti)],
    ["Toplam maliyet", (p) => para(p.toplamMaliyet)],
  ];
  const nedenli = gorevler.filter((g) => g.nedenler.length);
  const kayit: Content = karar && karar.secilen === plan.id ? { layout: cizgili, table: { widths: [112, "*"], body: [
    satir("Karar", karar.tur === "RED" ? `Plan ${karar.secilen} onaylanmadı, yeniden değerlendirme istendi` : karar.tur === "REVIZYON" ? `Plan ${karar.onerilen} yerine Plan ${karar.secilen} onaylandı` : `Plan ${karar.secilen} onaylandı`),
    ...(karar.ilkMakam ? [satir("1. adım, uygun görüş", karar.ilkMakam)] : []),
    satir(karar.ilkMakam ? "2. adım, nihai onay" : "Makam", karar.makam),
    satir("Zaman", `${zaman(karar.karar)}, krizin ${karar.krizSaati ?? 0}. saati`),
    ...(karar.kabulEdilen?.length ? [satir("Tek tek kabul edilen", karar.kabulEdilen.join("\n"))] : []),
    ...(karar.gerekce ? [satir("Gerekçe", karar.gerekce)] : []),
  ] } } : makam.seviye === 0 ? "Sapma yok, onay gerekmiyor." : "Henüz karar verilmedi. Bu belge taslaktır.";

  const ayrinti: Content[] = [
    { text: "Planların karşılaştırması", style: "baslik", pageBreak: "before" },
    { text: "Koşullar", style: "ara" },
    { layout: cizgili, table: { headerRows: 1, widths: ["*", 70, 80, 80, 70], body: [bas("Depo", "Gecikme", "Gelen malzeme", "Yedek stok", "Hava ikmali"), ...kaynak] } },
    { text: `Hiç müdahale edilmezse: ${para(sonuc.mudahalesizMaliyet)} zarar, kriz seviyesi ${sonuc.krizEskalasyonu.seviye}.`, margin: [0, 5, 0, 0] },
    { text: "Üç plan", style: "ara" },
    { layout: cizgili, table: { headerRows: 1, widths: ["*", 105, 105, 105], body: [
      bas("", ...sonuc.planlar.map((p) => `Plan ${p.id}${p.id === sonuc.onerilen && sonuc.krizEskalasyonu.seviye ? (p.gecerli ? " (önerilen)" : " (en az zararlı)") : ""}`)),
      ...karsilastirma.map(([ad, oku]): TableCell[] => [ad, ...sonuc.planlar.map((p, i) => ({ text: i >= 0 && !p.uygulanabilir && ad !== "Durum" ? "–" : oku(p), bold: p.id === plan.id }))]),
    ] } },
    { text: `Plan ${plan.id} gerekçesi`, style: "ara" }, { ul: gerekce },
    ...(nedenli.length ? [{ text: "Görevler neden etkileniyor?", style: "ara" } as Content, { ul: nedenli.map((g) => `${gorev.get(g.id).name}: ${g.nedenler.map(adla).join("; ")}`) }] : []),
    { text: "Karar kaydı", style: "ara" }, kayit,
    { text: "Sonuçlar kural tabanlı motordan gelir: aynı girdi, aynı sonuç. Sistem önerir, kararı insan verir. Bu prototip onaylayan kişinin kimliğini doğrulamaz.", margin: [0, 12, 0, 0], color: "#4a5763" },
  ];
  return {
    info: { title: `AUTODEFENSE, ${planAdi(plan.id)}` }, pageSize: "A4", pageMargins: [36, 30, 36, 34], defaultStyle: { font: "Roboto", fontSize: 9.5, lineHeight: 1.1 },
    styles: { baslik: { fontSize: 18, bold: true }, ara: { fontSize: 11.5, bold: true, margin: [0, 9, 0, 3] } },
    footer: (s, n) => ({ columns: [{ text: `AUTODEFENSE, Plan ${plan.id}, ${damga}` }, { text: `${s}/${n}`, alignment: "right" }], margin: [36, 10, 36, 0], fontSize: 8, color: "#4a5763" }),
    content: [...kart, ...ayrinti],
  };
}

/** Son karar saati uzun hesap olduğu için arka planda bulunur; bulunamazsa rapor yine iner. */
const sonKararBul = (girdi: Durum["girdi"]) => new Promise<number | null | undefined>((bitti) => {
  const w = new Worker(new URL("./vakit-isci.ts", import.meta.url), { type: "module" });
  const son = (x?: number | null) => { clearTimeout(sure); w.terminate(); bitti(x); };
  const sure = setTimeout(son, 10_000);
  w.onmessage = ({ data }) => son(data);
  w.onerror = () => son();
  w.postMessage(girdi);
});

/** PDF kütüphanesi büyük olduğu için ayrı yüklenir. Sayfa açılınca bir kez çağrılır ki internet kesilse de hazır olsun. */
export const pdfYukle = () => Promise.all([import("pdfmake/build/pdfmake"), import("pdfmake/build/vfs_fonts")]);

export async function raporIndir(x: Omit<RaporGirdisi, "simdi" | "sonKarar">): Promise<void> {
  const bekle = x.plan.havaIkmalleri.length > 0 && x.plan.id === x.durum.sonuc.onerilen;
  const [[pdf, yazi], sonKarar] = await Promise.all([pdfYukle(), bekle ? sonKararBul(x.durum.girdi) : null]);
  const pdfMake: any = (pdf as any).default ?? pdf, simdi = Date.now(), t = new Date(simdi), iki = (n: number) => String(n).padStart(2, "0");
  pdfMake.addVirtualFileSystem((yazi as any).default ?? yazi);
  const ad = `autodefense-plan-${x.plan.id}-${raporDurumu(x).dosya}-${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}-${iki(t.getHours())}${iki(t.getMinutes())}.pdf`;
  await pdfMake.createPdf(raporTanimi({ ...x, simdi, sonKarar })).download(ad);
}
