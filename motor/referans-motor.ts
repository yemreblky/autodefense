// Senaryo 3 karar motoru.
// Saf fonksiyon: aynı girdi her zaman aynı sonucu verir. Node 24+ ile doğrudan çalışır.

export type Seviye = 0 | 1 | 2 | 3;
export type Kapsam = "TAM" | "KISMI" | "IPTAL" | "STOK_YOK" | "ONCUL_YOK" | "EKIP_YOK" | "UFUK_DISI";
export type Etki = "YOK" | "DOGRUDAN" | "ZINCIRLEME" | "IKISI";
export type GorevDurumu = {
  id: string; oncelik: string; baslangic: number | null; gecikme: number; toleransAsimi: number;
  birim: number; kapsamOrani: number; kapsam: Kapsam; etki: Etki;
  renk: "yesil" | "sari" | "kirmizi"; nedenler: string[];
};
export type Eskalasyon = { seviye: Seviye; kuralId: string; tetiklenenler: string[]; makam: string; slaDk: number; neden: string };
export type Plan = {
  id: "A" | "B" | "C"; uygulanabilir: boolean; gecerli: boolean; ihlaller: string[]; gorevler: GorevDurumu[];
  havaIkmalleri: { hub: string; birim: number; varisSaati: number; maliyet: number }[];
  ekHarcama: number; cezaMaliyeti: number; toplamMaliyet: number; toplamGecikme: number;
  korunanStratejik: number; kaydirmaSayisi: number; planSonrasiEskalasyon: Eskalasyon;
  uyarilar: string[]; // bütçe aşımı, müdahalesiz durumdan pahalı plan
  yikici: boolean; // planla kalan zarar yıkıcı eşiğe veya kurumun dayanma gücüne ulaşıyor
};

export type Sonuc = {
  hatalar: string[]; // doluysa veri geçersizdir, diğer alanlar gelmez
  mudahalesizEtki: GorevDurumu[]; mudahalesizMaliyet: number; mudahalesizYikici: boolean; planlar: Plan[];
  onerilen: "A" | "B" | "C"; oneriTuru: "GECERLI" | "EN_AZ_ZARARLI";
  krizEskalasyonu: Eskalasyon; eskalasyon: Eskalasyon;
  kpi: { stratejikKorumaOrani: number | null; zincirlemeKontrolOrani: number | null; butceKullanimOrani: number | null; maliyetAzaltmaOrani: number | null };
  denenenBilesim: number;
  aramaTuru: "TAM" | "SINIRLI"; // SINIRLI: görev çok, bütün bileşimler denenmedi; sonuç en iyi olmayabilir
};
/** Örn. { "SUP-HUB-1.delay_hours": 18, "max_rebalancing_budget_usd": 60000 } */
export type Degisiklikler = Record<string, unknown>;

const IPTAL_DISI: Kapsam[] = ["TAM", "KISMI"];
const calisir = (g: GorevDurumu) => IPTAL_DISI.includes(g.kapsam);

/** Veride bulunmasa da What-If ile girilebilen alanlar. */
const EK_GIRDILER = ["karar_saati", "kurum_dayanma_gucu_usd"];
const EKIP_GIRDISI = "ready_hour"; // ekibin görev yerine vardığı saat; yoksa 0

/** "SUP-HUB-1.delay_hours": 18 gibi değişiklikleri verinin bir kopyasına uygular. */
export function degistir(veri: any, changes: Degisiklikler = {}): any {
  const v = structuredClone(veri);
  for (const [yol, deger] of Object.entries(changes)) {
    const p = yol.split(".");
    const bilinmiyor = () => new Error(`Bilinmeyen hedef: ${yol}`);
    if (p.length > 2) throw bilinmiyor();
    const [kim, alan] = p;
    if (p.length === 1) {
      if (!Object.hasOwn(v, kim) && !EK_GIRDILER.includes(kim)) throw bilinmiyor();
      v[kim] = deger; continue;
    }
    if (kim === "local_buffer_inventory") {
      if (!Object.hasOwn(v.local_buffer_inventory, alan)) throw bilinmiyor();
      v.local_buffer_inventory[alan] = deger; continue;
    }
    const ekip = v.shared_teams.find((x: any) => x.team_id === kim);
    const hedef = v.supply_hubs.find((x: any) => x.supply_id === kim)
      ?? ekip
      ?? v.frontline_missions.find((x: any) => x.mission_id === kim);
    if (!hedef || !(Object.hasOwn(hedef, alan) || (hedef === ekip && alan === EKIP_GIRDISI))) throw bilinmiyor();
    hedef[alan] = deger;
  }
  return v;
}

const EN_BUYUK = 1e12; // tek alan için üst sınır; toplamlar güvenli tam sayı aralığında kalır
const dizi = (x: any): any[] => (Array.isArray(x) ? x : []);
const nesne = (x: any) => typeof x === "object" && x !== null && !Array.isArray(x);

const KOSULLAR = ["STRATEJIK_TOLERANS_ASIMI", "IPTAL_EDILEMEZ_YAPILAMIYOR", "EK_HARCAMA_SINIRI_ASILDI", "KALAN_ZARAR_KRITIK", "KURUM_DAYANMA_GUCU_ASILDI", "PLAN_GECERSIZ",
  "STRATEJIK_VEYA_HIGH_ETKILENDI", "KAYNAK_KAYDIRMA", "HAVA_IKMALI", "DUSUK_ONCELIK_TOLERANS_ASIMI", "DUSUK_ONCELIK_ETKILENDI", "SAPMA_YOK"];

/** kurallar.json'u hesaplamadan önce denetler. Boş dizi = kurallar geçerli. */
export function dogrulaKurallar(k: any): string[] {
  if (!nesne(k)) return ["KURAL_HATASI: kurallar"];
  const h: string[] = [], bekle = (kosul: boolean, ad: string) => { if (!kosul) h.push(`KURAL_HATASI: ${ad}`); };
  const mantiksal = (x: any) => typeof x === "boolean", pozitif = (x: any) => typeof x === "number" && Number.isFinite(x) && x > 0;
  for (const o of ["STRATEGIC", "HIGH", "NORMAL", "DEFERRABLE"]) {
    const g = k.gorevKurallari?.[o];
    bekle(Number.isInteger(g?.sira) && mantiksal(g.kismiKapsamIzinli) && mantiksal(g.iptalOnerilebilir), `gorevKurallari.${o}`);
  }
  for (const p of ["A", "B"]) { // C hesaplanmaz, müdahalesiz durumun kendisidir
    const g = k.planPolitikalari?.[p];
    bekle(["YASAK", "ZORUNLU"].includes(g?.havaIkmali) && mantiksal(g.iptal) && mantiksal(g.kismi) && mantiksal(g.ekipSirasiDegisir), `planPolitikalari.${p}`);
  }
  const z = k.zararEsikleri;
  bekle(pozitif(z?.kritikUsd) && pozitif(z?.yikiciUsd) && z.kritikUsd <= z.yikiciUsd, "zararEsikleri");
  const e = dizi(k.eskalasyonKurallari);
  e.forEach((r, i) => bekle(typeof r?.id === "string" && typeof r.aciklama === "string" && KOSULLAR.includes(r.kosul) && [0, 1, 2, 3].includes(r.seviye) && (r.seviye === 0) === (r.kosul === "SAPMA_YOK"), `eskalasyonKurallari[${i}]`));
  for (const x of KOSULLAR) bekle(e.some((r) => r?.kosul === x), `eskalasyonKurallari ${x} eksik`); // silinen kural sessizce kaybolmasın
  return h;
}

/** Hatalı veriyi hesaplamadan önce yakalar. Boş dizi = veri geçerli. Hiçbir girdide hata fırlatmaz. */
export function dogrulaVeri(v: any): string[] {
  if (!nesne(v)) return ["EKSIK_ALAN: veri"];
  const eksik = ["supply_hubs", "shared_teams", "frontline_missions"].filter((a) => !Array.isArray(v[a]) || !v[a].every(nesne));
  if (!nesne(v.local_buffer_inventory)) eksik.push("local_buffer_inventory");
  const uygun = (x: any) => typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= EN_BUYUK;
  for (const s of ["level_1_operational", "level_2_tactical", "level_3_strategic"]) {
    const e = v.escalation_rules?.[s];
    if (typeof e?.owner !== "string" || !e.owner.trim()) eksik.push(`escalation_rules.${s}.owner`);
    if (!uygun(e?.sla_minutes)) eksik.push(`escalation_rules.${s}.sla_minutes`);
  }
  if (eksik.length) return eksik.map((a) => `EKSIK_ALAN: ${a}`);

  const h: string[] = [];
  const sayilar = (kim: string, n: any, alanlar: string[]) => { for (const a of alanlar) if (!uygun(n[a])) h.push(`GECERSIZ_SAYI: ${kim}${a}`); };
  const tekrar = (x: any[]) => new Set(x).size !== x.length;
  const hublar = new Set(v.supply_hubs.map((x: any) => x.supply_id));
  const ekipler = new Set(v.shared_teams.map((x: any) => x.team_id));
  const idler: any[] = v.frontline_missions.map((x: any) => x.mission_id), idKume = new Set(idler);
  if (idler.length === 0) h.push("GOREV_LISTESI_BOS");
  if (tekrar(idler) || hublar.size !== v.supply_hubs.length || ekipler.size !== v.shared_teams.length) h.push("TEKRAR_EDEN_ID");
  if (!uygun(v.max_rebalancing_budget_usd)) h.push("GECERSIZ_BUTCE");
  sayilar("", v, ["planning_horizon_hours"]);
  if (v.karar_saati !== undefined) sayilar("", v, ["karar_saati"]);
  const guc = v.kurum_dayanma_gucu_usd;
  if (guc !== undefined && (!uygun(guc) || guc === 0)) h.push("GECERSIZ_SAYI: kurum_dayanma_gucu_usd");
  for (const s of v.supply_hubs) {
    if (typeof s.emergency_airlift_available !== "boolean") h.push(`GECERSIZ_DEGER: ${s.supply_id}.emergency_airlift_available`);
    if (!uygun(s.delay_hours)) h.push("GECERSIZ_GECIKME");
    if (!uygun(s.delivered_ratio) || s.delivered_ratio > 1) h.push("GECERSIZ_ORAN");
    if (!uygun(v.local_buffer_inventory[s.supply_id])) h.push("GECERSIZ_TAMPON");
    sayilar(`${s.supply_id}.`, s, ["planned_delivery_hour", "planned_units"]);
    if (s.emergency_airlift_available) sayilar(`${s.supply_id}.`, s, ["emergency_airlift_lead_hours", "emergency_airlift_max_units", "emergency_airlift_cost_usd"]);
  }
  for (const t of v.shared_teams) if (!uygun(t.max_concurrent_missions) || !Number.isInteger(t.max_concurrent_missions)) h.push(`GECERSIZ_SAYI: ${t.team_id}.max_concurrent_missions`);
  for (const t of v.shared_teams) if (t.ready_hour !== undefined) sayilar(`${t.team_id}.`, t, ["ready_hour"]);
  for (const m of v.frontline_missions) {
    if (!["STRATEGIC", "HIGH", "NORMAL", "DEFERRABLE"].includes(m.priority)) h.push("BILINMEYEN_ONCELIK");
    if (!hublar.has(m.depends_on_supply)) h.push("BILINMEYEN_IKMAL");
    if (!ekipler.has(m.shared_team)) h.push("BILINMEYEN_EKIP");
    sayilar(`${m.mission_id}.`, m, ["required_units", "min_partial_units", "scheduled_start_hour", "duration_hours", "max_delay_tolerance_hours", "delay_penalty_per_hour_usd", "cancellation_penalty_usd"]);
    if (m.required_units === 0) h.push(`GECERSIZ_SAYI: ${m.mission_id}.required_units`);
    if (m.duration_hours === 0) h.push(`GECERSIZ_SAYI: ${m.mission_id}.duration_hours`);
    if (typeof m.can_be_cancelled !== "boolean") h.push(`EKSIK_ALAN: ${m.mission_id}.can_be_cancelled`);
    if (!(m.min_partial_units <= m.required_units)) h.push("KISMI_TAMDAN_BUYUK");
    if (!Array.isArray(m.downstream_dependent_missions)) h.push(`EKSIK_ALAN: ${m.mission_id}.downstream_dependent_missions`);
    else if (m.downstream_dependent_missions.some((d: any) => !idKume.has(d))) h.push("BILINMEYEN_BAGIMLI_GOREV");
  }
  // Döngü: öncülü kalmayan görevler sırayla çıkarılır, geriye kalan varsa döngü vardır
  const giren = new Map<any, number>(idler.map((id) => [id, 0])), soy = new Map<any, any[]>(v.frontline_missions.map((m: any) => [m.mission_id, dizi(m.downstream_dependent_missions).filter((d) => idKume.has(d))]));
  for (const d of soy.values()) for (const x of d) giren.set(x, giren.get(x)! + 1);
  const bos = [...giren].filter(([, n]) => n === 0).map(([id]) => id);
  let cikan = 0;
  while (bos.length) { cikan++; for (const x of soy.get(bos.pop())!) { const n = giren.get(x)! - 1; giren.set(x, n); if (n === 0) bos.push(x); } }
  if (cikan < giren.size) h.push("DONGUSEL_BAGIMLILIK");
  return [...new Set(h)];
}

type Secim = "T" | "K" | "X"; // tam, kısmi, iptal
type Karar = { secim: Secim[]; hava: Set<string>; hazirOnce: Set<string>; oncelikliStok: boolean };

function hazirla(veri: any, kurallar: any) {
  // Kalan zarar = gecikme + iptal cezaları. Ek harcama girmez, onun sınırı bütçedir.
  const gucAsildi = (zarar: number) => veri.kurum_dayanma_gucu_usd !== undefined && zarar >= veri.kurum_dayanma_gucu_usd;
  const yikiciMi = (zarar: number) => zarar >= kurallar.zararEsikleri.yikiciUsd || gucAsildi(zarar);
  const G = veri.frontline_missions as any[];
  const ix = new Map(G.map((m, i) => [m.mission_id, i]));
  const oncul: number[][] = G.map(() => []), ardil: number[][] = G.map((m) => m.downstream_dependent_missions.map((d: string) => ix.get(d)!));
  G.forEach((m, i) => m.downstream_dependent_missions.forEach((d: string) => oncul[ix.get(d)!].push(i)));
  const sira = (i: number) => kurallar.gorevKurallari[G[i].priority].sira;
  const takvim = G.map((_, i) => i).sort((a, b) => G[a].scheduled_start_hour - G[b].scheduled_start_hour || sira(a) - sira(b));
  const oncelik = [...takvim].sort((a, b) => sira(a) - sira(b));
  const hub = new Map(veri.supply_hubs.map((h: any) => [h.supply_id, h]));
  const kapasite = new Map<string, number>(veri.shared_teams.map((t: any) => [t.team_id, Math.min(t.max_concurrent_missions, G.length)]));
  const varis = new Map<string, number>(veri.shared_teams.map((t: any) => [t.team_id, t.ready_hour ?? 0]));
  return { veri, G, oncul, ardil, takvim, oncelik, hub, kapasite, varis, sira, gucAsildi, yikiciMi };
}
type Ortam = ReturnType<typeof hazirla>;

/** Ondalık toplama hatasını karşılayan küçük pay; sayı büyüdükçe büyür. */
const pay = (x: number) => 1e-9 + Math.abs(x) * Number.EPSILON * 4;

function gelisler(o: Ortam, hubId: string, hava: boolean): [number, number][] {
  const h: any = o.hub.get(hubId);
  const e: [number, number][] = [
    [0, o.veri.local_buffer_inventory[hubId]],
    // 0.29 * 100 = 28.999... olduğu için küçük pay eklenir
    [h.planned_delivery_hour + h.delay_hours, Math.floor(h.planned_units * h.delivered_ratio + pay(h.planned_units))],
  ];
  if (hava) e.push([(o.veri.karar_saati ?? 0) + h.emergency_airlift_lead_hours, h.emergency_airlift_max_units]);
  return e.sort((a, b) => a[0] - b[0]);
}

/** Verilen kararla tüm görevlerin başlama saatini ve durumunu hesaplar. */
function simule(o: Ortam, k: Karar) {
  const n = o.G.length;
  const kapsam: Kapsam[] = Array(n), birim = Array(n).fill(0), stokSaati: number[] = Array(n).fill(0);
  const bas: (number | null)[] = Array(n).fill(null), sinir: string[] = Array(n).fill("");
  // Yapılamayan görev, kendisine bağlı bütün görevleri de durdurur
  const onculYok: boolean[] = Array(n).fill(false);
  const durdur = (i: number) => { const y = [i]; while (y.length) for (const d of o.ardil[y.pop()!]) if (!onculYok[d]) { onculYok[d] = true; y.push(d); } };
  for (let i = 0; i < n; i++) {
    if (k.secim[i] === "X") kapsam[i] = "IPTAL"; else if (!(o.kapasite.get(o.G[i].shared_team)! > 0)) kapsam[i] = "EKIP_YOK";
    if (kapsam[i]) durdur(i);
  }

  // 1) Stok: her görev sırayla, kendinden öncekilerin payı ayrıldıktan sonra yeten ilk saati alır
  const ayrilan: Record<string, number> = {}, g: Record<string, [number, number][]> = {};
  for (const i of k.oncelikliStok ? o.oncelik : o.takvim) {
    if (kapsam[i]) continue;
    if (onculYok[i]) { kapsam[i] = "ONCUL_YOK"; continue; }
    const m = o.G[i], s = m.depends_on_supply, q = k.secim[i] === "K" ? m.min_partial_units : m.required_units;
    g[s] ??= gelisler(o, s, k.hava.has(s));
    let toplam = 0, saat = -1;
    for (const [t, b] of g[s]) { toplam += b; if (toplam + pay(toplam) >= (ayrilan[s] ?? 0) + q) { saat = t; break; } }
    if (saat < 0) { kapsam[i] = "STOK_YOK"; durdur(i); continue; }
    ayrilan[s] = (ayrilan[s] ?? 0) + q; birim[i] = q; stokSaati[i] = saat;
    kapsam[i] = k.secim[i] === "K" ? "KISMI" : "TAM";
  }
  for (const i of o.takvim) if (IPTAL_DISI.includes(kapsam[i]) && onculYok[i]) { kapsam[i] = "ONCUL_YOK"; birim[i] = 0; }

  // 2) Takvim: ekip ya planlanan sırayı izler ya da hazır olan görevi öne alır
  const bosalma: Record<string, number[]> = {};
  for (const [t, c] of o.kapasite) bosalma[t] = Array(c).fill(o.varis.get(t)!); // ekip varmadan iş alamaz
  const bitis: number[] = Array(n).fill(-1);
  let kalan = o.takvim.filter((i) => IPTAL_DISI.includes(kapsam[i]));
  let siraSerbest = false; // planlanan sıra öncüllerle kilitlenirse bir adım için gevşetilir
  while (kalan.length) {
    let iyi = -1, iyiT = Infinity, iyiN = "";
    const bakilan = new Set<string>();
    for (const i of kalan) {
      const m = o.G[i], t = m.shared_team;
      if (!siraSerbest && !k.hazirOnce.has(t) && bakilan.has(t)) continue;
      bakilan.add(t);
      if (o.oncul[i].some((p) => IPTAL_DISI.includes(kapsam[p]) && bitis[p] < 0)) continue;
      const ekip = Math.min(...bosalma[t]), on = Math.max(0, ...o.oncul[i].map((p) => bitis[p]));
      const s = Math.max(m.scheduled_start_hour, stokSaati[i], ekip, on);
      if (s < iyiT || (s === iyiT && o.sira(i) < o.sira(iyi))) {
        iyi = i; iyiT = s; iyiN = s === m.scheduled_start_hour ? "" : s === on ? "ONCUL" : s === ekip ? (ekip === o.varis.get(t) ? "VARIS" : "EKIP") : "STOK";
      }
    }
    if (iyi < 0) { if (siraSerbest) throw new Error("Takvim çözülemedi"); siraSerbest = true; continue; }
    siraSerbest = false;
    kalan = kalan.filter((x) => x !== iyi);
    const m = o.G[iyi];
    const blok = o.oncul[iyi].some((p) => !IPTAL_DISI.includes(kapsam[p]));
    if (blok || iyiT + m.duration_hours > o.veri.planning_horizon_hours) { kapsam[iyi] = blok ? "ONCUL_YOK" : "UFUK_DISI"; birim[iyi] = 0; continue; }
    bas[iyi] = iyiT; bitis[iyi] = iyiT + m.duration_hours; sinir[iyi] = iyiN;
    const b = bosalma[m.shared_team]; b[b.indexOf(Math.min(...b))] = bitis[iyi];
  }

  // 3) Artan malzeme: kimsenin kullanmadığı birimler kısmi yürüyen stratejik göreve eklenir. Başlama saatleri değişmez.
  const kismiStratejik = o.oncelik.filter((i) => kapsam[i] === "KISMI" && o.G[i].priority === "STRATEGIC");
  for (const i of kismiStratejik.sort((a, b) => o.G[a].required_units - o.G[b].required_units)) { // birim başına yüzdesi en çok artan önce
    const hub = o.G[i].depends_on_supply, calisan = o.G.map((_, j) => j).filter((j) => bas[j] !== null && o.G[j].depends_on_supply === hub);
    let bos = o.G[i].required_units - birim[i];
    for (const t of calisan.map((j) => bas[j]!).filter((t) => t >= bas[i]!)) { // sonradan başlayanların payı da korunur
      const gelen = g[hub].reduce((a, [saat, b]) => a + (saat <= t ? b : 0), 0), giden = calisan.reduce((a, j) => a + (bas[j]! <= t ? birim[j] : 0), 0);
      bos = Math.min(bos, gelen - giden);
    }
    birim[i] += Math.max(0, Math.floor(bos + pay(bos)));
    if (birim[i] >= o.G[i].required_units) kapsam[i] = "TAM";
  }

  // 4) Ölçütler
  let korunan = 0, asimS = 0, ihlal = 0, kisS = 0, kisH = 0, kisD = 0, ceza = 0;
  for (let i = 0; i < n; i++) {
    const m = o.G[i], s = m.priority === "STRATEGIC";
    if (bas[i] === null) {
      ceza += m.cancellation_penalty_usd;
      if (!m.can_be_cancelled) ihlal++;
      if (s) asimS += o.veri.planning_horizon_hours; else if (m.can_be_cancelled) kisD++;
      continue;
    }
    const d = bas[i]! - m.scheduled_start_hour, a = Math.max(0, d - m.max_delay_tolerance_hours);
    ceza += d * m.delay_penalty_per_hour_usd;
    if (a > 0) ihlal++;
    if (s) { asimS += a; if (a === 0) korunan++; }
    if (kapsam[i] === "KISMI") { if (s) kisS++; else if (m.priority === "HIGH") kisH++; else kisD++; }
  }
  let ek = 0;
  for (const h of k.hava) ek += (o.hub.get(h) as any).emergency_airlift_cost_usd;
  // Yıkıcı zarar, HIGH kısıntısından önce gelir: HIGH görev zararı yıkıcı olmaktan çıkarmak için kısılabilir.
  // Stratejik ölçütler daha öndedir; zarar yıkıcı değilse bu satır bütün planlarda 0'dır ve sıra değişmez.
  const puan = [-korunan, asimS, ihlal, kisS, o.yikiciMi(ceza) ? 1 : 0, kisH, ceza + ek, kisD + k.hazirOnce.size];
  return { k, kapsam, birim, stokSaati, bas, sinir, ceza, ek, korunan, ihlal, puan };
}
type Sim = ReturnType<typeof simule>;
const kiyasla = (a: number[], b: number[]) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };

function* altKumeler<T>(d: T[]): Generator<Set<T>> {
  for (let m = 0; m < 1 << d.length; m++) yield new Set(d.filter((_, i) => m & (1 << i)));
}

/**
 * Görev çok olduğunda bütün bileşimler denenemez. Birkaç mantıklı başlangıçtan çıkıp her adımda
 * tek kararı (sonra aynı stoğu kullanan iki kararı) değiştirerek iyileştirir. Deneme sayısı sabittir; süreye bağlı değildir,
 * bu yüzden aynı girdi her bilgisayarda aynı sonucu verir.
 */
function sinirliAra(o: Ortam, pol: any, secenek: Secim[][], havaHub: string[], ekipler: string[], sayac: { n: number }, ilk: Sim | null): Sim | null {
  const n = o.G.length, sinir = Math.min(6000, Math.max(400, Math.floor(3e6 / (n * n)))), zorunlu = pol.havaIkmali === "ZORUNLU";
  let iyi = ilk, deneme = 0;
  const dene = (secim: Secim[], hava: Set<string>, hazirOnce: Set<string>): Sim | null => {
    if (deneme >= sinir || (zorunlu && !hava.size)) return null;
    deneme++; sayac.n++;
    const s = simule(o, { secim, hava, hazirOnce, oncelikliStok: true });
    if (!iyi || kiyasla(s.puan, iyi.puan) < 0) iyi = s;
    return s;
  };
  const sec = (f: (i: number) => Secim) => o.G.map((_, i) => (secenek[i].includes(f(i)) ? f(i) : "T"));
  const oncelikli = (i: number) => o.sira(i) <= 1;
  const secimler = [sec(() => "T"), sec((i) => (o.sira(i) === 0 ? "K" : "T")), sec((i) => (oncelikli(i) ? "K" : "T")), sec(() => "K"), sec((i) => (oncelikli(i) ? "K" : "X"))];
  const havalar = [...new Set(zorunlu ? [havaHub, ...havaHub.slice(0, 8).map((h) => [h])] : [[] as string[]])];
  const baslangic: Sim[] = [];
  for (const hz of [[], ekipler]) for (const hv of havalar) for (const s of secimler) { const r = dene(s, new Set(hv), new Set(hz)); if (r) baslangic.push(r); }
  baslangic.sort((a, b) => kiyasla(a.puan, b.puan));

  const cevir = (k: Set<string>, x: string) => { const y = new Set(k); if (!y.delete(x)) y.add(x); return y; };
  const tirman = (s: Sim) => {
    for (let gelisti = true; gelisti && deneme < sinir; ) {
      gelisti = false;
      const kabul = (y: Sim | null) => { if (y && kiyasla(y.puan, s.puan) < 0) { s = y; gelisti = true; } };
      for (const h of havaHub) kabul(dene(s.k.secim, cevir(s.k.hava, h), s.k.hazirOnce));
      for (const t of ekipler) kabul(dene(s.k.secim, s.k.hava, cevir(s.k.hazirOnce, t)));
      for (const i of o.oncelik) for (const x of secenek[i]) if (x !== s.k.secim[i]) kabul(dene(s.k.secim.with(i, x), s.k.hava, s.k.hazirOnce));
      if (gelisti) continue;
      for (const i of o.oncelik) for (const j of o.oncelik) if (i < j && o.G[i].depends_on_supply === o.G[j].depends_on_supply)
        for (const x of secenek[i]) for (const y of secenek[j]) if (x !== s.k.secim[i] && y !== s.k.secim[j]) kabul(dene(s.k.secim.with(i, x).with(j, y), s.k.hava, s.k.hazirOnce));
    }
  };
  for (const b of baslangic) { if (deneme >= sinir) break; tirman(b); }
  return iyi;
}

function ara(o: Ortam, kurallar: any, pol: any, sapmali: Set<string>, sayac: { n: number; sinirli: boolean }, tamSinir: number, mud: Sim): Sim | null {
  const havaHub = pol.havaIkmali === "YASAK" ? [] : [...o.hub.values()].filter((h: any) => h.emergency_airlift_available).map((h: any) => h.supply_id);
  const secenek: Secim[][] = o.G.map((m) => {
    const r = kurallar.gorevKurallari[m.priority], s: Secim[] = ["T"];
    // min_partial_units = 0 "sıfır malzemeyle yürüt" anlamına gelmez; kısmi seçenek sayılmaz
    if (pol.kismi && r.kismiKapsamIzinli && m.min_partial_units > 0 && m.min_partial_units < m.required_units && sapmali.has(m.depends_on_supply)) s.push("K");
    if (pol.iptal && r.iptalOnerilebilir && m.can_be_cancelled) s.push("X");
    return s;
  });
  // Hiçbir şey yapmamak da bir seçenektir: plan, müdahalesiz durumdan kötü olamaz
  let iyi: Sim | null = pol.havaIkmali === "ZORUNLU" ? null : mud;
  const ekipler = [...o.kapasite.keys()];
  if (pol.havaIkmali === "ZORUNLU" && !havaHub.length) return null;
  const bilesim = secenek.reduce((a, s) => a * s.length, 1) * 2 ** havaHub.length * (pol.ekipSirasiDegisir ? 2 ** ekipler.length : 1);
  if (bilesim > tamSinir) { sayac.sinirli = true; return sinirliAra(o, pol, secenek, havaHub, pol.ekipSirasiDegisir ? ekipler : [], sayac, iyi); }
  for (const hava of altKumeler(havaHub)) {
    if (pol.havaIkmali === "ZORUNLU" && hava.size === 0) continue;
    for (const hazirOnce of altKumeler(pol.ekipSirasiDegisir ? ekipler : [])) {
      const sec: Secim[] = Array(o.G.length);
      const git = (i: number) => {
        if (i === o.G.length) {
          sayac.n++;
          const s = simule(o, { secim: [...sec], hava, hazirOnce, oncelikliStok: true });
          if (!iyi || kiyasla(s.puan, iyi.puan) < 0) iyi = s;
          return;
        }
        for (const x of secenek[i]) { sec[i] = x; git(i + 1); }
      };
      git(0);
    }
  }
  return iyi;
}

export function hesapla(veriHam: any, kurallar: any, changes: Degisiklikler = {}, tamAramaSiniri = 50_000): Sonuc {
  const kuralHatasi = dogrulaKurallar(kurallar);
  if (kuralHatasi.length) return { hatalar: kuralHatasi } as Sonuc;
  const hamHata = dogrulaVeri(veriHam).filter((x) => x.startsWith("EKSIK_ALAN"));
  if (hamHata.length) return { hatalar: hamHata } as Sonuc;
  let veri: any;
  try { veri = degistir(veriHam, changes); } catch (e) { return { hatalar: [`BILINMEYEN_DEGISIKLIK: ${(e as Error).message}`] } as Sonuc; }
  const hatalar = dogrulaVeri(veri);
  if (hatalar.length) return { hatalar } as Sonuc;
  const o = hazirla(veri, kurallar), sayac = { n: 0, sinirli: false };
  const hepsiTam = o.G.map(() => "T" as Secim);
  const mud = simule(o, { secim: hepsiTam, hava: new Set(), hazirOnce: new Set(), oncelikliStok: false });
  // Tam kapsamda stoku geciken veya yetmeyen ikmal noktaları
  const sapmali = new Set(o.G.filter((m, i) => mud.kapsam[i] === "STOK_YOK" || mud.kapsam[i] === "ONCUL_YOK" || mud.stokSaati[i] > m.scheduled_start_hour).map((m) => m.depends_on_supply));

  const durumlar = (s: Sim): GorevDurumu[] => o.G.map((m, i) => {
    const b = s.bas[i], gecikme = b === null ? 0 : b - m.scheduled_start_hour, asim = Math.max(0, gecikme - m.max_delay_tolerance_hours);
    const stokGec = s.kapsam[i] === "STOK_YOK" || (b !== null && s.stokSaati[i] > m.scheduled_start_hour), dog = stokGec || s.sinir[i] === "VARIS";
    const zin = s.kapsam[i] === "ONCUL_YOK" || s.sinir[i] === "ONCUL" || s.sinir[i] === "EKIP";
    const nedenler: string[] = [];
    if (stokGec) nedenler.push(s.kapsam[i] === "STOK_YOK" ? "Ufuk içinde yeterli stok gelmiyor" : `Stok ${s.stokSaati[i]}. saatte yetiyor`);
    if (s.sinir[i] === "ONCUL") nedenler.push("Öncül görevin bitmesini bekliyor");
    if (s.sinir[i] === "EKIP") nedenler.push(`${m.shared_team} başka görevde`);
    if (s.sinir[i] === "VARIS") nedenler.push(`${m.shared_team} ${o.varis.get(m.shared_team)}. saatte varıyor`);
    if (s.kapsam[i] === "ONCUL_YOK") nedenler.push("Öncül görev yapılamıyor");
    if (s.kapsam[i] === "EKIP_YOK") nedenler.push(`${m.shared_team} kullanılamıyor`);
    if (s.kapsam[i] === "UFUK_DISI") nedenler.push(`${veri.planning_horizon_hours} saatlik ufka sığmıyor`);
    if (s.kapsam[i] === "KISMI") nedenler.push(`Eksik malzemeyle yürüyor (${s.birim[i]}/${m.required_units})`);
    if (s.kapsam[i] === "IPTAL") nedenler.push("Plan gereği iptal");
    return {
      id: m.mission_id, oncelik: m.priority, baslangic: b, gecikme, toleransAsimi: asim, birim: s.birim[i],
      kapsamOrani: s.birim[i] / m.required_units, kapsam: s.kapsam[i], etki: dog && zin ? "IKISI" : dog ? "DOGRUDAN" : zin ? "ZINCIRLEME" : "YOK",
      renk: b === null || asim > 0 ? "kirmizi" : gecikme > 0 || s.kapsam[i] === "KISMI" ? "sari" : "yesil", nedenler,
    };
  });
  const mudG = durumlar(mud);

  /** Kısılan görevin stoku aynı ikmalden başka bir görevi iyileştirdiyse stok kaydırma sayılır. */
  const kaydirma = (s: Sim) => {
    let n = 0;
    o.G.forEach((m, i) => {
      if (s.k.secim[i] === "T") return;
      if (o.G.some((x, j) => j !== i && x.depends_on_supply === m.depends_on_supply && s.bas[j] !== null && (mud.bas[j] === null || s.stokSaati[j] < mud.stokSaati[j]))) n++;
    });
    for (const t of s.k.hazirOnce) {
      const ids = (x: Sim) => o.takvim.filter((i) => o.G[i].shared_team === t && s.bas[i] !== null && mud.bas[i] !== null).sort((a, b) => x.bas[a]! - x.bas[b]!).join();
      if (ids(s) !== ids(mud)) n++;
    }
    return n;
  };

  const eskalasyon = (g: GorevDurumu[], zarar: number, ek: number, kay: number, hava: boolean, gecersizPlan: boolean): Eskalasyon => {
    const ust = (x: GorevDurumu) => x.oncelik === "STRATEGIC" || x.oncelik === "HIGH";
    const etkilendi = (x: GorevDurumu) => x.gecikme > 0 || x.kapsam !== "TAM";
    const iptalsiz = new Set(o.G.filter((m) => !m.can_be_cancelled).map((m) => m.mission_id));
    const kosul: Record<string, boolean> = {
      STRATEJIK_TOLERANS_ASIMI: g.some((x) => x.oncelik === "STRATEGIC" && x.toleransAsimi > 0),
      IPTAL_EDILEMEZ_YAPILAMIYOR: g.some((x) => iptalsiz.has(x.id) && !calisir(x)),
      EK_HARCAMA_SINIRI_ASILDI: ek > veri.max_rebalancing_budget_usd,
      KALAN_ZARAR_KRITIK: zarar >= kurallar.zararEsikleri.kritikUsd,
      KURUM_DAYANMA_GUCU_ASILDI: o.gucAsildi(zarar),
      PLAN_GECERSIZ: gecersizPlan,
      STRATEJIK_VEYA_HIGH_ETKILENDI: g.some((x) => ust(x) && etkilendi(x)),
      KAYNAK_KAYDIRMA: kay > 0,
      HAVA_IKMALI: hava,
      DUSUK_ONCELIK_TOLERANS_ASIMI: g.some((x) => !ust(x) && x.toleransAsimi > 0),
      DUSUK_ONCELIK_ETKILENDI: g.some((x) => !ust(x) && etkilendi(x)),
      SAPMA_YOK: true,
    };
    const t = kurallar.eskalasyonKurallari.filter((r: any) => kosul[r.kosul] && r.seviye > 0);
    const r = t.sort((a: any, b: any) => b.seviye - a.seviye)[0] ?? kurallar.eskalasyonKurallari.find((x: any) => x.kosul === "SAPMA_YOK");
    const e: any = { 1: veri.escalation_rules.level_1_operational, 2: veri.escalation_rules.level_2_tactical, 3: veri.escalation_rules.level_3_strategic }[r.seviye as 1 | 2 | 3];
    return { seviye: r.seviye, kuralId: r.id, tetiklenenler: t.map((x: any) => x.id), makam: e ? e.owner : "Otomatik izleme", slaDk: e ? e.sla_minutes : 0, neden: r.aciklama };
  };

  const planYap = (id: "A" | "B" | "C", s: Sim | null): Plan => {
    if (!s) return { id, uygulanabilir: false, gecerli: false, ihlaller: ["Kullanılabilir hava ikmali yok"], gorevler: [], havaIkmalleri: [], ekHarcama: 0, cezaMaliyeti: 0, toplamMaliyet: 0, toplamGecikme: 0, korunanStratejik: 0, kaydirmaSayisi: 0, planSonrasiEskalasyon: eskalasyon(mudG, mud.ceza, 0, 0, false, true), uyarilar: [], yikici: o.yikiciMi(mud.ceza) }; // plan yoksa müdahalesiz durum sürer
    const g = durumlar(s), ihlaller: string[] = [];
    g.forEach((x, i) => {
      if (x.toleransAsimi > 0) ihlaller.push(`${x.id} toleransı ${x.toleransAsimi} saat aşıyor`);
      if (!calisir(x) && (id === "C" || !o.G[i].can_be_cancelled)) ihlaller.push(`${x.id} yapılamıyor (${x.kapsam})`);
    });
    const kay = kaydirma(s), uyarilar: string[] = [], toplam = s.ek + s.ceza, para = (x: number) => `${Math.round(x).toLocaleString("tr-TR")} $`;
    if (s.ek > veri.max_rebalancing_budget_usd) uyarilar.push(`Ek harcama (${para(s.ek)}) bütçe sınırını ${para(s.ek - veri.max_rebalancing_budget_usd)} aşıyor`);
    if (toplam > mud.ceza) uyarilar.push(`Bu plan, müdahale etmemekten ${para(toplam - mud.ceza)} daha pahalı`);
    return {
      id, uygulanabilir: true, gecerli: ihlaller.length === 0, ihlaller, gorevler: g,
      havaIkmalleri: [...s.k.hava].map((h) => { const x: any = o.hub.get(h); return { hub: h, birim: x.emergency_airlift_max_units, varisSaati: (veri.karar_saati ?? 0) + x.emergency_airlift_lead_hours, maliyet: x.emergency_airlift_cost_usd }; }),
      ekHarcama: s.ek, cezaMaliyeti: s.ceza, toplamMaliyet: s.ek + s.ceza, toplamGecikme: g.reduce((a, x) => a + x.gecikme, 0),
      korunanStratejik: s.korunan, kaydirmaSayisi: kay, planSonrasiEskalasyon: eskalasyon(g, s.ceza, s.ek, kay, s.k.hava.size > 0, ihlaller.length > 0), uyarilar, yikici: o.yikiciMi(s.ceza),
    };
  };
  const sA = ara(o, kurallar, kurallar.planPolitikalari.A, sapmali, sayac, tamAramaSiniri, mud), sB = ara(o, kurallar, kurallar.planPolitikalari.B, sapmali, sayac, tamAramaSiniri, mud);
  const planlar = [planYap("A", sA), planYap("B", sB), planYap("C", mud)];

  // C yalnızca geçerliyse önerilir; eşitlikte en az müdahale kazanır (C, A, B)
  const aday: [Plan, Sim][] = [];
  if (planlar[2].gecerli) aday.push([planlar[2], mud]);
  if (sA) aday.push([planlar[0], sA]);
  if (sB) aday.push([planlar[1], sB]);
  aday.sort((a, b) => kiyasla(a[1].puan, b[1].puan));
  const p = aday[0][0];

  const kriz = eskalasyon(mudG, mud.ceza, 0, 0, false, false); // kriz bir plan değildir
  const etkilenen = (g: GorevDurumu[]) => g.filter((x) => x.gecikme > 0 || !calisir(x)).length;
  const strat = o.G.filter((m) => m.priority === "STRATEGIC").length;
  const oran = (a: number, b: number) => (b === 0 ? null : a / b); // payda 0 ise ekranda "–"
  return {
    hatalar: [] as string[], mudahalesizEtki: mudG, mudahalesizMaliyet: mud.ceza, mudahalesizYikici: o.yikiciMi(mud.ceza), planlar,
    onerilen: p.id, oneriTuru: p.gecerli ? "GECERLI" : "EN_AZ_ZARARLI",
    krizEskalasyonu: kriz, eskalasyon: p.planSonrasiEskalasyon.seviye > kriz.seviye ? p.planSonrasiEskalasyon : kriz,
    kpi: {
      stratejikKorumaOrani: oran(p.korunanStratejik, strat), zincirlemeKontrolOrani: oran(etkilenen(mudG) - etkilenen(p.gorevler), etkilenen(mudG)),
      butceKullanimOrani: oran(p.ekHarcama, veri.max_rebalancing_budget_usd), maliyetAzaltmaOrani: oran(mud.ceza - p.toplamMaliyet, mud.ceza),
    },
    denenenBilesim: sayac.n, aramaTuru: sayac.sinirli ? "SINIRLI" : "TAM",
  };
}
