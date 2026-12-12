// Ölçek testleri için yapay senaryo üretir. Sayılar varsayımdır, yarışma verisi değildir.
// Aynı tohum her zaman aynı senaryoyu verir.
export type Olcek = { gorev: number; hub: number; ekip: number; para: number; birim: number; ufuk: number; tohum: number; kriz?: number };

export function uret(sablon: any, o: Olcek): any {
  let t = o.tohum;
  const rnd = (a: number, b: number) => { t = (t * 1103515245 + 12345) % 2147483648; return a + (Math.floor(t / 65536) % (b - a + 1)); };
  const kriz = o.kriz ?? 60; // ikmal noktasının gecikme olasılığı (%)
  const oncelikler = ["STRATEGIC", "HIGH", "HIGH", "NORMAL", "NORMAL", "DEFERRABLE"];
  const no = (n: number) => String(n).padStart(3, "0");
  const hublar = Array.from({ length: o.hub }, (_, i) => ({ id: `SUP-HUB-${i + 1}`, ihtiyac: 0 }));
  const gorevler = Array.from({ length: o.gorev }, (_, i) => {
    const p = oncelikler[rnd(0, oncelikler.length - 1)], h = hublar[rnd(0, o.hub - 1)], birim = rnd(10, 50) * o.birim;
    const carpan = { STRATEGIC: 12, HIGH: 7, NORMAL: 2, DEFERRABLE: 1 }[p]!, ceza = carpan * rnd(800, 1200) * o.para, sure = rnd(2, 5);
    h.ihtiyac += birim;
    return {
      mission_id: `MSN-${no(i + 1)}`, name: `Yapay görev ${i + 1}`, priority: p, depends_on_supply: h.id, required_units: birim, min_partial_units: Math.ceil(birim * 0.8),
      shared_team: `TEAM-${rnd(1, o.ekip)}`, scheduled_start_hour: rnd(4, Math.max(4, Math.floor(o.ufuk * 0.7))), duration_hours: sure, max_delay_tolerance_hours: p === "STRATEGIC" ? 2 : rnd(3, 10),
      delay_penalty_per_hour_usd: ceza, cancellation_penalty_usd: ceza * 12, can_be_cancelled: p === "NORMAL" || p === "DEFERRABLE", downstream_dependent_missions: [] as string[],
    };
  });
  // Bağımlılık yalnızca daha geç başlayan göreve gider: döngü oluşmaz
  for (const g of gorevler) if (rnd(0, 3) === 0) {
    const sonra = gorevler.filter((x) => x.scheduled_start_hour >= g.scheduled_start_hour + g.duration_hours);
    if (sonra.length) g.downstream_dependent_missions.push(sonra[rnd(0, sonra.length - 1)].mission_id);
  }
  return {
    ...structuredClone(sablon), scenario_id: `OLCEK-${o.gorev}-${o.tohum}`, planning_horizon_hours: o.ufuk, max_rebalancing_budget_usd: 75000 * o.para, stress_test_presets: [],
    supply_hubs: hublar.map((h) => ({
      supply_id: h.id, name: h.id, item: "Yapay malzeme", planned_delivery_hour: rnd(2, 5), planned_units: h.ihtiyac, delay_hours: rnd(1, 100) <= kriz ? rnd(4, 24) : 0, delivered_ratio: rnd(1, 100) <= kriz ? rnd(40, 95) / 100 : 1,
      emergency_airlift_available: rnd(0, 2) > 0, emergency_airlift_lead_hours: rnd(2, 4), emergency_airlift_max_units: Math.ceil(h.ihtiyac * 0.4), emergency_airlift_cost_usd: rnd(20, 60) * 1000 * o.para, status: "SYNTHETIC",
    })),
    local_buffer_inventory: Object.fromEntries(hublar.map((h) => [h.id, Math.floor(h.ihtiyac * 0.2)])),
    shared_teams: Array.from({ length: o.ekip }, (_, i) => ({ team_id: `TEAM-${i + 1}`, name: `Ekip ${i + 1}`, max_concurrent_missions: Math.max(1, Math.ceil(o.gorev / o.ekip / 5)) })),
    frontline_missions: gorevler,
  };
}
