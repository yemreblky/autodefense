// Kar geçidi: ağın altındaki vadi, depolara gelen yollar ve kapanan yoldaki çığ. Yalnızca görüntüdür.
import { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { KATMAN, type Dugum } from "./ag-verisi.ts";
import { CAM, Kamyon } from "./Nesneler.tsx";

const yumusak = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const karis = (a: number, b: number, t: number) => a + (b - a) * t;
const karma = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function gurultu(x: number, z: number) {
  const i = Math.floor(x), j = Math.floor(z), u = yumusak(0, 1, x - i), v = yumusak(0, 1, z - j);
  return karis(karis(karma(i, j), karma(i + 1, j), u), karis(karma(i, j + 1), karma(i + 1, j + 1), u), v);
}
const sirt = (x: number, z: number) => 1 - Math.abs(gurultu(x, z) * 2 - 1);

/** Kat kat sırt gürültüsü: büyük sırtlar, üzerlerinde yarıklar. Yaklaşık 0–1. */
function daglik(x: number, z: number) {
  const bx = x + (gurultu(x * 0.07 + 3, z * 0.07) - 0.5) * 9, bz = z + (gurultu(x * 0.07, z * 0.07 + 8) - 0.5) * 9; // sırtlar düz çizgi olmasın
  let t = 0, g = 0.5, f = 0.055, agir = 1;
  for (let i = 0; i < 5; i++) {
    const r = sirt(bx * f + i * 17, bz * f + i * 9) ** 2 * agir;
    t += r * g; agir = Math.min(1, r * 1.8 + 0.15); g *= 0.52; f *= 2.1;
  }
  return Math.min(1, t * 1.25);
}

const GECIT_X = 9;
/** Noktanın vadi tabanının ne kadar dışında kaldığı. Taban arkada daralıp geçide dönüşür. */
function yamac(x: number, z: number) {
  const b = yumusak(-17, -34, z);
  return Math.max(0, Math.abs(x - GECIT_X * b) - karis(19.5, 3.2, b));
}
export function yukseklik(x: number, z: number) {
  const taban = z > -10 ? KATMAN.y((z + 10) / 4) - 1.7 : KATMAN.y(0) - 1.7 - (z + 10) * 0.15;
  const d = yamac(x, z);
  // Yan vadiler: öteki depoların yolları buradan gelir, bu yüzden dağ orada alçalır
  const yanVadi = karis(0.12, 1, yumusak(1.5, 8, Math.abs(z + 13.5)));
  const dag = d > 0 ? Math.min(d, 13 + sirt(x * 0.05, z * 0.05) * 9) * (0.4 + 1.15 * daglik(x, z)) * yanVadi : 0;
  const depoDuzlugu = 0.85 * (1 - yumusak(-9, -6, z));
  return taban + depoDuzlugu + dag + (gurultu(x * 0.22, z * 0.22) - 0.5) * 0.7 * yumusak(-8, -4, z) + (gurultu(x * 0.5 + 9, z * 0.5) - 0.5) * Math.min(1, d) * 1.2;
}

/** Kendini tekrar eden pürüz dokusu: r ve g eğim, b yükseklik. Dosya indirmeden, açılışta üretilir. */
const PURUZ = (() => {
  const n = 256, h = new Float32Array(n * n), veri = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let t = 0, g = 0.5;
    for (let k = 8; k <= 128; k *= 2) {
      const x = (i / n) * k, y = (j / n) * k, a = Math.floor(x), b = Math.floor(y), u = yumusak(0, 1, x - a), v = yumusak(0, 1, y - b), q = (p: number, r: number) => karma((p % k) + k * 3, (r % k) + k);
      const deger = karis(karis(q(a, b), q(a + 1, b), u), karis(q(a, b + 1), q(a + 1, b + 1), u), v);
      t += g * (k < 32 ? 1 - Math.abs(deger * 2 - 1) : deger); g *= 0.55;
    }
    h[j * n + i] = t;
  }
  const bayt = (x: number) => Math.max(0, Math.min(255, Math.round(x * 255)));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const y = j * n + i;
    veri.set([bayt(0.5 + (h[j * n + ((i + 1) % n)] - h[j * n + ((i + n - 1) % n)]) * 1.6), bayt(0.5 + (h[((j + 1) % n) * n + i] - h[((j + n - 1) % n) * n + i]) * 1.6), bayt(h[y] * 0.9), 255], y * 4);
  }
  const d = new THREE.DataTexture(veri, n, n);
  d.wrapS = d.wrapT = THREE.RepeatWrapping; d.magFilter = THREE.LinearFilter; d.minFilter = THREE.LinearMipmapLinearFilter; d.generateMipmaps = true; d.anisotropy = 8; d.needsUpdate = true;
  return d;
})();

/** Dik yere kaya, yatık yere kar koyar; ikisine de ışığı kıran pürüz verir. */
function kayaVeKar(s: { uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string }) {
  s.uniforms.puruz = { value: PURUZ };
  s.vertexShader = "attribute float dis; varying float vDis; varying vec3 vYer; varying vec3 vDik;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vYer = position; vDik = normal; vDis = dis;");
  s.fragmentShader = `varying float vDis; varying vec3 vYer; varying vec3 vDik; uniform sampler2D puruz;
    vec3 gDik; float gKar;
    vec3 ucYon(vec3 p, vec3 w) { return texture2D(puruz, p.zy).xyz * w.x + texture2D(puruz, p.xz).xyz * w.y + texture2D(puruz, p.xy).xyz * w.z; }
    ` + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
    {
      vec3 n = normalize(vDik), w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z;
      vec3 iri = ucYon(vYer * vec3(.055, .075, .055), w), ince = ucYon(vYer * .21, w);
      gKar = smoothstep(.47, .60, n.y + (iri.z - .5) * .62 + (ince.z - .5) * .22);
      gKar = mix(1., gKar, smoothstep(.15, .9, vDis)); // vadi tabanı hep karlı kalır, yazılar okunur
      // Kaya: yatay katmanlar ve çatlaklar
      float katman = texture2D(puruz, vec2(vYer.y * .16 + iri.z * .3, (vYer.x + vYer.z) * .012)).z;
      vec3 kaya = mix(vec3(.135, .15, .17), vec3(.47, .475, .48), clamp(katman * .7 + ince.z * .9 - .35, 0., 1.));
      // Kar: rüzgârın bıraktığı hafif ton farkı
      vec3 kar = mix(vec3(.80, .86, .92), vec3(.955, .955, .94), clamp(iri.z * 1.3, 0., 1.));
      diffuseColor.rgb = mix(kaya, kar, gKar);
      vec2 e = (iri.xy - .5) * 1.1 + (ince.xy - .5) * .8;
      float guc = mix(1.5, .34, gKar);
      // Eğim, yüzeyin kendi düzleminde uygulanır
      vec3 sapma = vec3(e.x * (w.y + w.z), e.y * (w.x + w.z) , e.y * w.y + e.x * w.x);
      gDik = normalize(n - (sapma - n * dot(sapma, n)) * guc);
    }`).replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n normal = normalize(mat3(viewMatrix) * gDik);");
}

function Zemin() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(150, 120, 400, 320).rotateX(-Math.PI / 2).translate(0, 0, -36);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, yukseklik(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    g.setAttribute("dis", new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => Math.min(1, yamac(p.getX(i), p.getZ(i)) / 3)), 1)); // 0 vadi tabanı, 1 yamaç
    return g;
  }, []);
  return <mesh geometry={geo} receiveShadow castShadow><meshStandardMaterial roughness={0.95} onBeforeCompile={kayaVeKar} /></mesh>;
}

/** Yamaç eteklerine kümeler halinde serpilmiş karlı çamlar. */
function Camlar() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const yerler = useMemo(() => {
    const y: [number, number, number][] = [];
    for (let i = 0; i < 4000 && y.length < 420; i++) {
      const x = karma(i, 1) * 88 - 44, z = karma(i, 2) * 54 - 44, d = yamac(x, z);
      if (d > 0.9 && d < 10 && Math.abs(z + 13.5) > 2.6 && gurultu(x * 0.2, z * 0.2) > 0.5) y.push([x, z, 0.62 + karma(i, 3) * 0.75]);
    }
    return y;
  }, []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    yerler.forEach(([x, z, b], i) => {
      o.position.set(x, yukseklik(x, z) - 0.12, z); o.rotation.set((karma(i, 4) - 0.5) * 0.08, karma(i, 5) * 6.28, (karma(i, 6) - 0.5) * 0.08);
      o.scale.set(b * (0.85 + karma(i, 7) * 0.3), b, b * (0.85 + karma(i, 8) * 0.3)); o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix); ref.current!.setColorAt(i, c.setScalar(0.85 + karma(i, 9) * 0.2));
    });
    ref.current!.instanceMatrix.needsUpdate = true; ref.current!.instanceColor!.needsUpdate = true;
  }, [yerler]);
  return <instancedMesh ref={ref} args={[CAM, undefined, yerler.length]} castShadow frustumCulled={false}><meshStandardMaterial vertexColors roughness={1} side={THREE.DoubleSide} /></instancedMesh>;
}

const v3 = (x: number, z: number) => new THREE.Vector3(x, 0, z);
/** Ortadaki depoya geçitten, yandakilere yan vadilerden gelinir. */
function yolEgrisi([x, , z]: Dugum["konum"]) {
  return new THREE.CatmullRomCurve3(Math.abs(x) < 3
    ? [v3(GECIT_X + 2, -62), v3(GECIT_X, -42), v3(GECIT_X - 0.5, -28), v3(GECIT_X - 3, -18), v3(x + 1.2, z - 1.5)]
    : [v3(Math.sign(x) * 46, -15), v3(Math.sign(x) * 30, -13.5), v3(x + Math.sign(x) * 4, -13), v3(x, z - 1)]);
}
/** Kapanan yolun çığ noktası; etiketi de buraya konur. */
export function cigYeri(konum: Dugum["konum"]): [number, number, number] {
  const [x, z] = Math.abs(konum[0]) < 3 ? [GECIT_X - 0.9, -25] : [konum[0] + Math.sign(konum[0]) * 5, -13];
  return [x, yukseklik(x, z), z];
}

const Yol = memo(function Yol({ depo }: { depo: Dugum }) {
  const geo = useMemo(() => {
    const n = 70, e = yolEgrisi(depo.konum), p: number[] = [], ix: number[] = [], yan = new THREE.Vector3(), t = new THREE.Vector3(), o = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      e.getPoint(i / n, o); e.getTangent(i / n, t); yan.set(-t.z, 0, t.x).normalize().multiplyScalar(0.6);
      for (const s of [-1, 1]) { const x = o.x + yan.x * s, z = o.z + yan.z * s; p.push(x, Math.max(yukseklik(x, z), yukseklik(o.x, o.z)) + 0.12, z); }
      if (i < n) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
    return g;
  }, [depo.konum]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial color="#8d9aa7" roughness={1} side={THREE.DoubleSide} /></mesh>;
});

/** Yolu kapatan kar yığını: tek parça, yüzeyi pürüzlü. */
const YIGIN = (() => {
  const g = new THREE.SphereGeometry(1, 48, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.74 + gurultu(x * 1.9 + 5, z * 1.9 + 3) * 0.42 + gurultu(x * 4.5 + 9, z * 4.5 + 7) * 0.1;
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  return g;
})();
/** Yolu kapatan çığ ve arkasında kalan konvoy. */
const Cig = memo(function Cig({ depo }: { depo: Dugum }) {
  const yer = cigYeri(depo.konum), gecit = Math.abs(depo.konum[0]) < 3;
  const yigin: [number, number, number, number, number, number][] = [[0, 0, 0, 3.1, 1.25, 1.7], [-2, 0, 0.9, 1.7, 0.75, 1.2], [1.9, 0, 0.8, 1.5, 0.8, 1.1], [0.5, 0, 1.7, 1.3, 0.45, 0.8]];
  return (
    <group position={yer}>
      {yigin.map(([x, y, z, a, b, c], i) => <mesh key={i} castShadow receiveShadow geometry={YIGIN} position={[x, y, z]} rotation={[0, i * 1.7, 0]} scale={[a, b, c]}><meshStandardMaterial color="#f4f6f8" roughness={1} /></mesh>)}
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} castShadow position={[(karma(i, 8) - 0.5) * 5, 0.15, 1.6 + karma(i, 9) * 1.4]} rotation={[i, i * 2, 0]} scale={0.14 + karma(i, 7) * 0.16}><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#70777d" roughness={1} /></mesh>)}
      {gecit && [0, 1, 2].map((i) => { // konvoy yolun üstünde, çığın arkasında
        const x = 0.4 + i * 0.12, z = -3.6 - i * 4, y = yukseklik(yer[0] + x, yer[2] + z) - yer[1];
        return <group key={i} position={[x, y + 0.14, z]} scale={1.35}><Kamyon /></group>;
      })}
    </group>
  );
});

export const Vadi = memo(function Vadi({ depolar }: { depolar: Dugum[] }) {
  return (
    <>
      <color attach="background" args={["#dfe8ef"]} />
      <fog attach="fog" args={["#e6edf2", 48, 125]} />
      <hemisphereLight args={["#eef5fb", "#cbd7e2", 1.85]} />
      <directionalLight castShadow color="#fff0da" intensity={1.7} position={[-22, 42, 14]} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.06}>
        <orthographicCamera attach="shadow-camera" args={[-46, 46, 40, -40, 1, 120]} />
      </directionalLight>
      <Zemin /><Camlar />
      {depolar.map((d) => <Yol key={d.id} depo={d} />)}
      {depolar.filter((d) => d.yolKapali).map((d) => <Cig key={d.id} depo={d} />)}
    </>
  );
});
