import * as THREE from 'three';

type MakeMatFn = (
  color: string | number,
  roughness?: number,
  metalness?: number,
  tintRole?: 'primary' | 'secondary',
  extras?: Partial<THREE.MeshStandardMaterialParameters>,
) => THREE.MeshStandardMaterial;

export type FestivalModelType =
  | 'diya'
  | 'diya_thali'
  | 'rangoli'
  | 'kandil'
  | 'mithai_box'
  | 'puja_thali'
  | 'kalash'
  | 'lotus_bloom'
  | 'toran_arch'
  | 'sparkler_pot'
  | 'gulal_bowls'
  | 'pichkari'
  | 'dandiya_sticks'
  | 'dhol_drum'
  | 'garba_pot'
  | 'bansuri_flute'
  | 'peacock_feather'
  | 'dahi_handi'
  | 'jhula_swing'
  | 'rakhi_thali'
  | 'crescent_lamp'
  | 'fanoos_lantern'
  | 'dates_platter'
  | 'star_finial'
  | 'gingerbread_house'
  | 'stocking'
  | 'candy_cane'
  | 'sleigh'
  | 'patang_kite'
  | 'firki_spool'
  | 'sugarcane_bundle'
  | 'tilgul_bowl'
  | 'pookalam_ring'
  | 'snake_boat'
  | 'kasavu_umbrella'
  | 'shivling_stand'
  | 'damru_drum'
  | 'trishul_stand'
  | 'marigold_garland'
  | 'gift_hamper';

function addFlame(g: THREE.Group, x: number, y: number, z: number, scale: number, makeMat: MakeMatFn) {
  const outer = new THREE.Mesh(
    new THREE.ConeGeometry(0.08 * scale, 0.24 * scale, 10),
    makeMat('#e89b3c', 0.25, 0.0, undefined, {
      emissive: new THREE.Color('#d9822b'),
      emissiveIntensity: 1.2,
    }),
  );
  outer.position.set(x, y + 0.1 * scale, z);
  g.add(outer);
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.045 * scale, 10, 10),
    makeMat('#fff3c4', 0.2, 0.0, undefined, {
      emissive: new THREE.Color('#ffe08a'),
      emissiveIntensity: 1.4,
    }),
  );
  core.position.set(x, y + 0.04 * scale, z);
  g.add(core);
}

function buildDiya(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.08, 20), m(p, 0.65, 0.15, 'primary'));
  base.position.y = 0.04;
  g.add(base);
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.24, 0.28, 24),
    m(p, 0.58, 0.2, 'primary'),
  );
  bowl.position.y = 0.2;
  g.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 10, 24), m(s, 0.35, 0.55, 'secondary'));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.34;
  g.add(rim);
  const oil = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.03, 20), m('#8c5323', 0.18, 0.2));
  oil.position.y = 0.3;
  g.add(oil);
  // Spout
  const spout = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 12), m(p, 0.58, 0.2, 'primary'));
  spout.rotation.x = Math.PI / 2;
  spout.position.set(0, 0.26, 0.44);
  g.add(spout);
  addFlame(g, 0, 0.33, 0.44, 1.05, m);
  return g;
}

function buildDiyaThali(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.78, 0.07, 28), m(s, 0.28, 0.72, 'secondary'));
  plate.position.y = 0.035;
  g.add(plate);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.04, 10, 32), m(s, 0.25, 0.75, 'secondary'));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.08;
  g.add(rim);
  // Center flower
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), m(p, 0.7, 0.05, 'primary'));
    petal.scale.set(1.2, 0.4, 0.7);
    petal.position.set(Math.cos(a) * 0.18, 0.12, Math.sin(a) * 0.18);
    petal.rotation.y = -a;
    g.add(petal);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), m('#f2d080', 0.5, 0.2));
  core.position.y = 0.14;
  g.add(core);
  // 5 mini diyas around ring
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const dx = Math.cos(a) * 0.58;
    const dz = Math.sin(a) * 0.58;
    const mini = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.12, 14), m(p, 0.62, 0.15, 'primary'));
    mini.position.set(dx, 0.13, dz);
    g.add(mini);
    addFlame(g, dx, 0.2, dz, 0.58, m);
  }
  return g;
}

function buildRangoli(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const mat1 = m(p, 0.9, 0.02, 'primary');
  const mat2 = m(s, 0.88, 0.02, 'secondary');
  const matCream = m('#f7efe0', 0.92, 0.0);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.035, 32), matCream);
  base.position.y = 0.018;
  g.add(base);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.06, 8, 28), mat1);
  ring1.rotation.x = Math.PI / 2;
  ring1.position.y = 0.04;
  g.add(ring1);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p1 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 6), i % 2 === 0 ? mat1 : mat2);
    p1.rotation.z = Math.PI / 2;
    p1.rotation.y = -a;
    p1.position.set(Math.cos(a) * 0.5, 0.055, Math.sin(a) * 0.5);
    g.add(p1);

    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.045, 12), i % 2 === 0 ? mat2 : mat1);
    dot.position.set(Math.cos(a + Math.PI / 8) * 0.68, 0.045, Math.sin(a + Math.PI / 8) * 0.68);
    g.add(dot);
  }
  const center = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 16), mat2);
  center.position.y = 0.05;
  g.add(center);
  return g;
}

function buildKandil(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 16), m(s, 0.35, 0.6, 'secondary'));
  stand.position.y = 0.04;
  g.add(stand);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.48, 10), m(s, 0.32, 0.65, 'secondary'));
  pole.position.set(-0.28, 0.76, 0);
  g.add(pole);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), m(s, 0.32, 0.65, 'secondary'));
  arm.rotation.z = Math.PI / 2;
  arm.position.set(-0.1, 1.46, 0);
  g.add(arm);
  // Faceted glowing lantern body
  const body = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    m(p, 0.45, 0.08, 'primary', {
      emissive: new THREE.Color(p),
      emissiveIntensity: 0.28,
    }),
  );
  body.scale.set(1, 1.25, 1);
  body.position.set(0.08, 1.0, 0);
  g.add(body);
  // Decorative tassel streamers
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.015, 0.42, 8), m(s, 0.7, 0.1, 'secondary'));
    tail.position.set(0.08 + Math.cos(a) * 0.14, 0.46, Math.sin(a) * 0.14);
    g.add(tail);
  }
  return g;
}

function buildMithaiBox(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.2, 0.88), m(p, 0.55, 0.15, 'primary'));
  box.position.y = 0.1;
  g.add(box);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.86), m(p, 0.5, 0.18, 'primary'));
  lid.position.set(0, 0.52, -0.46);
  lid.rotation.x = -0.92;
  g.add(lid);
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 0.12), m(s, 0.4, 0.45, 'secondary'));
  ribbon.position.y = 0.1;
  g.add(ribbon);
  // Assorted sweets inside: 3 laddoos & 3 barfi diamonds
  const sweetColors = ['#f0c15a', '#f7f1e3', '#e8a27a'];
  for (let i = 0; i < 3; i++) {
    const laddoo = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), m(sweetColors[0], 0.78, 0.0));
    laddoo.position.set(-0.32 + i * 0.32, 0.26, 0.18);
    g.add(laddoo);
    const barfi = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.1, 0.19), m(sweetColors[i === 1 ? 2 : 1], 0.68, 0.05));
    barfi.rotation.y = Math.PI / 4;
    barfi.position.set(-0.32 + i * 0.32, 0.25, -0.18);
    g.add(barfi);
  }
  return g;
}

function buildPujaThali(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.74, 0.08, 28), m(s, 0.28, 0.7, 'secondary'));
  plate.position.y = 0.04;
  g.add(plate);
  // Kumkum & haldi katoris
  const k1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.12, 16), m(s, 0.3, 0.65, 'secondary'));
  k1.position.set(-0.3, 0.14, 0.22);
  g.add(k1);
  const red = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.09, 14), m('#b83b3b', 0.9, 0.0));
  red.position.set(-0.3, 0.22, 0.22);
  g.add(red);

  const k2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.12, 16), m(s, 0.3, 0.65, 'secondary'));
  k2.position.set(0.3, 0.14, 0.22);
  g.add(k2);
  const yellow = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.09, 14), m('#e0a832', 0.9, 0.0));
  yellow.position.set(0.3, 0.22, 0.22);
  g.add(yellow);
  // Center diya
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.14, 16), m(p, 0.6, 0.2, 'primary'));
  d.position.set(0, 0.15, -0.26);
  g.add(d);
  addFlame(g, 0, 0.22, -0.26, 0.7, m);
  // Mini brass bell
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 14), m(s, 0.26, 0.75, 'secondary'));
  bell.position.set(0, 0.2, 0.04);
  g.add(bell);
  return g;
}

function buildKalash(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), m(p, 0.35, 0.58, 'primary'));
  pot.scale.set(1, 0.92, 1);
  pot.position.y = 0.38;
  g.add(pot);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.24, 18), m(p, 0.35, 0.58, 'primary'));
  neck.position.y = 0.78;
  g.add(neck);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 24), m(s, 0.4, 0.5, 'secondary'));
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.42;
  g.add(band);
  // Mango leaves fan
  const leafMat = m('#5a8f49', 0.75, 0.04);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), leafMat);
    leaf.scale.set(0.55, 1.35, 0.16);
    leaf.position.set(Math.cos(a) * 0.24, 0.96, Math.sin(a) * 0.24);
    leaf.rotation.y = -a;
    leaf.rotation.z = 0.55;
    g.add(leaf);
  }
  const coconut = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), m('#7a5338', 0.9, 0.0));
  coconut.scale.set(1, 1.15, 1);
  coconut.position.y = 1.04;
  g.add(coconut);
  return g;
}

function buildLotusBloom(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.05, 24), m('#4f8556', 0.72, 0.03));
  pad.position.y = 0.025;
  g.add(pad);
  for (let ring = 0; ring < 2; ring++) {
    const count = ring === 0 ? 8 : 6;
    const r = ring === 0 ? 0.38 : 0.22;
    const tilt = ring === 0 ? 0.92 : 0.48;
    const y = ring === 0 ? 0.22 : 0.3;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + ring * 0.35;
      const petal = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 12, 12),
        m(ring === 0 ? p : s, 0.52, 0.05, ring === 0 ? 'primary' : 'secondary'),
      );
      petal.scale.set(0.72, 1.45, 0.24);
      petal.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      petal.rotation.order = 'YXZ';
      petal.rotation.y = -a + Math.PI / 2;
      petal.rotation.x = tilt;
      g.add(petal);
    }
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 14), m('#f0c869', 0.6, 0.1));
  core.position.y = 0.24;
  g.add(core);
  return g;
}

function buildToranArch(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const postMat = m('#7a553d', 0.82, 0.05);
  [-0.78, 0.78].forEach((x) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.38, 10), postMat);
    post.position.set(x, 0.69, 0);
    g.add(post);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 12), m(s, 0.35, 0.6, 'secondary'));
    foot.position.set(x, 0.04, 0);
    g.add(foot);
  });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.09, 0.12), postMat);
  bar.position.y = 1.36;
  g.add(bar);
  // Draped marigold puffs
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const x = -0.72 + t * 1.44;
    const sag = Math.sin(t * Math.PI) * 0.26;
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      m(i % 2 === 0 ? p : s, 0.78, 0.02, i % 2 === 0 ? 'primary' : 'secondary'),
    );
    ball.position.set(x, 1.28 - sag, 0.06);
    g.add(ball);
  }
  return g;
}

function buildSparklerPot(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.64, 18), m(p, 0.58, 0.15, 'primary'));
  cone.position.y = 0.32;
  g.add(cone);
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 20), m(s, 0.4, 0.4, 'secondary'));
  stripe.rotation.x = Math.PI / 2;
  stripe.position.y = 0.26;
  g.add(stripe);
  // Spark fountain plume
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const h = 0.25 + (i % 3) * 0.18;
    const ray = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      m(i % 2 === 0 ? '#ffe08a' : s, 0.2, 0.0, undefined, {
        emissive: new THREE.Color('#f0c259'),
        emissiveIntensity: 1.3,
      }),
    );
    ray.position.set(Math.cos(a) * (0.12 + h * 0.32), 0.72 + h, Math.sin(a) * (0.12 + h * 0.32));
    g.add(ray);
  }
  return g;
}

function buildGulalBowls(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.8, 0.05, 24), m('#e8dfd1', 0.6, 0.1));
  tray.position.y = 0.025;
  g.add(tray);
  const entries: Array<[number, number, string]> = [
    [-0.36, 0.2, p],
    [0.36, 0.2, s],
    [0, -0.34, '#f2b84b'],
  ];
  entries.forEach(([x, z, col], i) => {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.22, 18), m('#f7f2ea', 0.55, 0.05));
    bowl.position.set(x, 0.16, z);
    g.add(bowl);
    const mound = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.24, 16),
      m(col, 0.94, 0.0, i === 0 ? 'primary' : i === 1 ? 'secondary' : undefined),
    );
    mound.position.set(x, 0.32, z);
    g.add(mound);
  });
  return g;
}

function buildPichkari(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.36), m('#e8dfd1', 0.65, 0.05));
  stand.position.y = 0.04;
  g.add(stand);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.05, 18), m(p, 0.32, 0.45, 'primary'));
  barrel.rotation.z = Math.PI / 2 - 0.18;
  barrel.position.set(0, 0.34, 0);
  g.add(barrel);
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 12), m(s, 0.28, 0.68, 'secondary'));
  nozzle.rotation.z = -Math.PI / 2 - 0.18;
  nozzle.position.set(0.62, 0.45, 0);
  g.add(nozzle);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 16), m(s, 0.3, 0.6, 'secondary'));
  handle.position.set(-0.62, 0.22, 0);
  g.add(handle);
  return g;
}

function buildDandiyaSticks(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.08, 20), m('#f2e6d8', 0.65, 0.05));
  base.position.y = 0.04;
  g.add(base);
  [-1, 1].forEach((dir) => {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.045, 1.38, 14),
      m(dir < 0 ? p : s, 0.48, 0.25, dir < 0 ? 'primary' : 'secondary'),
    );
    stick.position.set(0, 0.72, dir * 0.05);
    stick.rotation.z = dir * 0.44;
    g.add(stick);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), m('#e8c87a', 0.32, 0.55));
    tip.position.set(-dir * 0.29, 1.32, dir * 0.05);
    g.add(tip);
  });
  return g;
}

function buildDholDrum(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 1.02, 20), m(p, 0.62, 0.12, 'primary'));
  barrel.rotation.z = Math.PI / 2;
  barrel.position.y = 0.48;
  g.add(barrel);
  [-0.51, 0.51].forEach((x) => {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 20), m('#f7efe0', 0.85, 0.0));
    head.rotation.z = Math.PI / 2;
    head.position.set(x, 0.48, 0);
    g.add(head);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 24), m(s, 0.4, 0.45, 'secondary'));
    hoop.rotation.y = Math.PI / 2;
    hoop.position.set(x, 0.48, 0);
    g.add(hoop);
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const strap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.025, 0.03), m(s, 0.72, 0.1, 'secondary'));
    strap.position.set(0, 0.48 + Math.sin(a) * 0.42, Math.cos(a) * 0.42);
    g.add(strap);
  }
  return g;
}

function buildGarbaPot(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.48, 22, 18), m(p, 0.68, 0.1, 'primary'));
  pot.position.y = 0.46;
  g.add(pot);
  const neck = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 10, 20), m(s, 0.4, 0.45, 'secondary'));
  neck.rotation.x = Math.PI / 2;
  neck.position.y = 0.9;
  g.add(neck);
  // Warm glowing cut-out dots
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      m('#ffe09e', 0.25, 0.0, undefined, {
        emissive: new THREE.Color('#e8b254'),
        emissiveIntensity: 1.15,
      }),
    );
    dot.position.set(Math.cos(a) * 0.46, 0.5, Math.sin(a) * 0.46);
    g.add(dot);
  }
  return g;
}

function buildBansuriFlute(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.16, 0.44), m(s, 0.85, 0.05, 'secondary'));
  cushion.position.y = 0.08;
  g.add(cushion);
  const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.38, 16), m(p, 0.45, 0.18, 'primary'));
  flute.rotation.z = Math.PI / 2 - 0.08;
  flute.position.set(0, 0.24, 0);
  g.add(flute);
  for (let i = 0; i < 6; i++) {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10), m('#2c1d12', 0.9, 0.0));
    hole.position.set(-0.22 + i * 0.12, 0.28 + i * 0.01, 0);
    g.add(hole);
  }
  return g;
}

function buildPeacockFeather(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.12, 16), m('#d4a84f', 0.3, 0.65));
  base.position.y = 0.06;
  g.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 1.3, 8), m('#e8c87a', 0.35, 0.5));
  stem.position.y = 0.72;
  g.add(stem);
  const outer = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), m(p, 0.45, 0.22, 'primary'));
  outer.scale.set(0.95, 1.32, 0.14);
  outer.position.y = 1.24;
  g.add(outer);
  const mid = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), m(s, 0.35, 0.35, 'secondary'));
  mid.scale.set(0.9, 1.25, 0.18);
  mid.position.set(0, 1.26, 0.03);
  g.add(mid);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), m('#1a2b4c', 0.25, 0.3));
  eye.scale.set(0.9, 1.2, 0.22);
  eye.position.set(0, 1.26, 0.055);
  g.add(eye);
  return g;
}

function buildDahiHandi(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 18), m(p, 0.65, 0.1, 'primary'));
  pot.position.y = 0.44;
  g.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 10, 20), m(s, 0.4, 0.35, 'secondary'));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.84;
  g.add(rim);
  // Overflowing makhan (butter)
  const butter = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 14), m('#fffaf0', 0.72, 0.0));
  butter.scale.set(1, 0.65, 1);
  butter.position.y = 0.88;
  g.add(butter);
  // Painted garland ring
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), m(s, 0.55, 0.2, 'secondary'));
    dot.position.set(Math.cos(a) * 0.45, 0.48, Math.sin(a) * 0.45);
    g.add(dot);
  }
  return g;
}

function buildJhulaSwing(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const frameMat = m('#7a553d', 0.65, 0.1);
  [-0.62, 0.62].forEach((x) => {
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.48, 10), frameMat);
    p1.position.set(x, 0.72, 0.22);
    p1.rotation.x = -0.18;
    g.add(p1);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.48, 10), frameMat);
    p2.position.set(x, 0.72, -0.22);
    p2.rotation.x = 0.18;
    g.add(p2);
  });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.12), frameMat);
  top.position.y = 1.42;
  g.add(top);
  // Ropes
  [-0.38, 0.38].forEach((x) => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 8), m(s, 0.4, 0.55, 'secondary'));
    rope.position.set(x, 0.9, 0);
    g.add(rope);
  });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.42), m(p, 0.7, 0.06, 'primary'));
  seat.position.y = 0.42;
  g.add(seat);
  const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.72, 12), m(s, 0.85, 0.02, 'secondary'));
  bolster.rotation.z = Math.PI / 2;
  bolster.position.set(0, 0.52, -0.12);
  g.add(bolster);
  return g;
}

function buildRakhiThali(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.72, 0.07, 28), m(s, 0.32, 0.6, 'secondary'));
  plate.position.y = 0.035;
  g.add(plate);
  // Silk thread ribbon lying across plate
  const thread = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.025, 0.08), m(p, 0.75, 0.05, 'primary'));
  thread.position.set(0, 0.09, 0.12);
  g.add(thread);
  // Ornate central rakhi medallion
  const med = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20), m(s, 0.3, 0.65, 'secondary'));
  med.position.set(0, 0.11, 0.12);
  g.add(med);
  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), m(p, 0.25, 0.25, 'primary'));
  gem.position.set(0, 0.15, 0.12);
  g.add(gem);
  // Mini laddoo beside rakhi
  const sweet = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), m('#f0c869', 0.8, 0.0));
  sweet.position.set(-0.28, 0.17, -0.26);
  g.add(sweet);
  const katori = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.1, 14), m('#b83b3b', 0.8, 0.0));
  katori.position.set(0.28, 0.12, -0.26);
  g.add(katori);
  return g;
}

function buildCrescentLamp(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.1, 20), m(s, 0.3, 0.68, 'secondary'));
  base.position.y = 0.05;
  g.add(base);
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.56, 0.45, Math.PI * 2 - 0.45, false);
  shape.absarc(0.2, 0, 0.46, Math.PI * 2 - 0.52, 0.52, true);
  const moon = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }),
    m(s, 0.28, 0.72, 'secondary'),
  );
  moon.position.set(-0.08, 0.78, -0.06);
  g.add(moon);
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 16, 16),
    m(p, 0.25, 0.0, 'primary', {
      emissive: new THREE.Color('#f7e2a6'),
      emissiveIntensity: 0.95,
    }),
  );
  orb.position.set(0.22, 0.78, 0);
  g.add(orb);
  return g;
}

function buildFanoosLantern(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.12, 6), m(s, 0.32, 0.7, 'secondary'));
  foot.position.y = 0.06;
  g.add(foot);
  const glow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.22, 0.78, 6),
    m(p, 0.35, 0.05, 'primary', {
      emissive: new THREE.Color('#f5d58c'),
      emissiveIntensity: 0.85,
    }),
  );
  glow.position.y = 0.5;
  g.add(glow);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 8), m(s, 0.3, 0.72, 'secondary'));
    rib.position.set(Math.cos(a) * 0.27, 0.5, Math.sin(a) * 0.27);
    g.add(rib);
  }
  const dome = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 6), m(s, 0.3, 0.72, 'secondary'));
  dome.position.y = 1.1;
  g.add(dome);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), m(s, 0.25, 0.75, 'secondary'));
  finial.position.y = 1.36;
  g.add(finial);
  return g;
}

function buildDatesPlatter(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.7, 0.07, 24), m(s, 0.3, 0.65, 'secondary'));
  plate.position.y = 0.035;
  g.add(plate);
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 18), m('#f7f0e2', 0.75, 0.0));
  mound.position.y = 0.09;
  g.add(mound);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.24 : 0.08;
    const date = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), m('#593320', 0.55, 0.08));
    date.scale.set(0.85, 0.85, 1.45);
    date.rotation.y = a;
    date.position.set(Math.cos(a) * r, 0.19, Math.sin(a) * r);
    g.add(date);
  }
  const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.54, 16), m(p, 0.28, 0.68, 'primary'));
  carafe.position.set(0.45, 0.32, -0.1);
  g.add(carafe);
  return g;
}

function buildStarFinial(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.18, 8), m(s, 0.32, 0.65, 'secondary'));
  base.position.y = 0.09;
  g.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.54, 12), m(s, 0.3, 0.7, 'secondary'));
  stem.position.y = 0.44;
  g.add(stem);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), m(p, 0.24, 0.62, 'primary'));
  star.position.y = 1.0;
  g.add(star);
  const star2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), m(p, 0.24, 0.62, 'primary'));
  star2.rotation.y = Math.PI / 4;
  star2.rotation.z = Math.PI / 4;
  star2.position.y = 1.0;
  g.add(star2);
  return g;
}

function buildGingerbreadHouse(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 1.04), m('#f4f6fb', 0.9, 0.0));
  base.position.y = 0.04;
  g.add(base);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.62, 0.78), m(p, 0.82, 0.02, 'primary'));
  walls.position.y = 0.38;
  g.add(walls);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.56, 4), m('#fffaf2', 0.88, 0.0));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.92;
  g.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.06), m(s, 0.65, 0.05, 'secondary'));
  door.position.set(0, 0.24, 0.39);
  g.add(door);
  [-0.24, 0.24].forEach((x) => {
    const gum = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), m(s, 0.4, 0.05, 'secondary'));
    gum.position.set(x, 0.72, 0.3);
    g.add(gum);
  });
  return g;
}

function buildStocking(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 16), m('#6e4b3a', 0.8, 0.05));
  stand.position.y = 0.04;
  g.add(stand);
  const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.38, 10), m('#d4a84f', 0.3, 0.65));
  hook.position.set(-0.24, 0.72, 0);
  g.add(hook);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 14), m(p, 0.86, 0.0, 'primary'));
  leg.position.set(0.04, 0.8, 0);
  g.add(leg);
  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), m(p, 0.86, 0.0, 'primary'));
  foot.scale.set(1.65, 0.92, 0.95);
  foot.position.set(0.2, 0.48, 0);
  g.add(foot);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.2, 16), m(s, 0.95, 0.0, 'secondary'));
  cuff.position.set(0.04, 1.14, 0);
  g.add(cuff);
  return g;
}

function buildCandyCane(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.08, 16), m('#f4f6fb', 0.9, 0.0));
  base.position.y = 0.04;
  g.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.98, 14), m(s, 0.38, 0.08, 'secondary'));
  stem.position.set(-0.12, 0.56, 0);
  g.add(stem);
  const curve = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.08, 12, 20, Math.PI), m(s, 0.38, 0.08, 'secondary'));
  curve.position.set(0.1, 1.05, 0);
  g.add(curve);
  for (let i = 0; i < 4; i++) {
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.028, 8, 16), m(p, 0.35, 0.05, 'primary'));
    stripe.rotation.x = Math.PI / 2 + 0.25;
    stripe.position.set(-0.12, 0.26 + i * 0.22, 0);
    g.add(stripe);
  }
  return g;
}

function buildSleigh(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  [-0.32, 0.32].forEach((z) => {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.06), m(s, 0.3, 0.7, 'secondary'));
    runner.position.set(0, 0.08, z);
    g.add(runner);
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.42, 0.68), m(p, 0.52, 0.15, 'primary'));
  body.position.y = 0.34;
  g.add(body);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.68), m(p, 0.52, 0.15, 'primary'));
  back.position.set(-0.46, 0.62, 0);
  back.rotation.z = 0.24;
  g.add(back);
  const parcel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.32), m(s, 0.6, 0.1, 'secondary'));
  parcel.position.set(0.12, 0.64, 0);
  g.add(parcel);
  return g;
}

function buildPatangKite(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 16), m('#e8dfd1', 0.7, 0.05));
  base.position.y = 0.04;
  g.add(base);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.7, 8), m('#8b6240', 0.8, 0.0));
  stick.position.y = 0.38;
  g.add(stick);
  const kite = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.035), m(p, 0.55, 0.05, 'primary'));
  kite.rotation.z = Math.PI / 4;
  kite.position.y = 1.02;
  g.add(kite);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.035, 0.05), m(s, 0.5, 0.1, 'secondary'));
  crossH.position.y = 1.02;
  g.add(crossH);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 3), m(s, 0.55, 0.05, 'secondary'));
  tail.position.y = 0.42;
  g.add(tail);
  return g;
}

function buildFirkiSpool(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.06, 12), m('#7a553d', 0.78, 0.04));
  axle.rotation.z = Math.PI / 2;
  axle.position.y = 0.34;
  g.add(axle);
  [-0.36, 0.36].forEach((x) => {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 20), m(s, 0.55, 0.12, 'secondary'));
    disc.rotation.z = Math.PI / 2;
    disc.position.set(x, 0.34, 0);
    g.add(disc);
  });
  const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.64, 20), m(p, 0.88, 0.0, 'primary'));
  thread.rotation.z = Math.PI / 2;
  thread.position.y = 0.34;
  g.add(thread);
  return g;
}

function buildSugarcaneBundle(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const offsets: Array<[number, number, number]> = [
    [0, 0, 0],
    [-0.14, 0.08, 0.08],
    [0.14, -0.06, -0.08],
    [-0.08, -0.14, -0.05],
    [0.1, 0.12, 0.06],
  ];
  offsets.forEach(([x, z, tilt]) => {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 1.44, 12), m(p, 0.65, 0.04, 'primary'));
    stalk.position.set(x, 0.72, z);
    stalk.rotation.z = tilt;
    g.add(stalk);
  });
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 10, 20), m(s, 0.7, 0.1, 'secondary'));
  tie.rotation.x = Math.PI / 2;
  tie.position.y = 0.64;
  g.add(tie);
  return g;
}

function buildTilgulBowl(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.34, 0.34, 22), m(s, 0.3, 0.66, 'secondary'));
  bowl.position.y = 0.17;
  g.add(bowl);
  const laddoos: Array<[number, number, number]> = [
    [0, 0.42, 0],
    [-0.22, 0.36, 0.14],
    [0.22, 0.36, 0.14],
    [0, 0.36, -0.22],
    [0.14, 0.52, -0.06],
    [-0.12, 0.52, 0.06],
  ];
  laddoos.forEach(([x, y, z]) => {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), m(p, 0.86, 0.0, 'primary'));
    ball.position.set(x, y, z);
    g.add(ball);
  });
  return g;
}

function buildPookalamRing(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const rings: Array<[number, string, number]> = [
    [0.92, '#3d7d47', 0.025],
    [0.72, p, 0.045],
    [0.5, s, 0.065],
    [0.28, '#f7f1dc', 0.085],
    [0.12, '#d96b43', 0.105],
  ];
  rings.forEach(([r, col, h], idx) => {
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, h, 28),
      m(col, 0.9, 0.0, idx === 1 ? 'primary' : idx === 2 ? 'secondary' : undefined),
    );
    disc.position.y = h / 2;
    g.add(disc);
  });
  return g;
}

function buildSnakeBoat(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 1.56, 12), m(p, 0.58, 0.15, 'primary'));
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(0.65, 1, 1.15);
  hull.position.y = 0.16;
  g.add(hull);
  const stern = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 10), m(s, 0.35, 0.45, 'secondary'));
  stern.position.set(-0.78, 0.46, 0);
  stern.rotation.z = 0.42;
  g.add(stern);
  const prow = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 10), m(s, 0.35, 0.45, 'secondary'));
  prow.position.set(0.76, 0.32, 0);
  prow.rotation.z = -0.68;
  g.add(prow);
  return g;
}

function buildKasavuUmbrella(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.24, 10), m('#6e4b3a', 0.72, 0.08));
  handle.position.y = 0.62;
  g.add(handle);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.74, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), m(p, 0.78, 0.04, 'primary'));
  dome.position.y = 0.94;
  g.add(dome);
  const border = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.045, 10, 28), m(s, 0.35, 0.62, 'secondary'));
  border.rotation.x = Math.PI / 2;
  border.position.y = 0.94;
  g.add(border);
  return g;
}

function buildShivlingStand(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.72, 0.16, 24), m(s, 0.72, 0.12, 'secondary'));
  plinth.position.y = 0.08;
  g.add(plinth);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.54, 0.24, 22), m(s, 0.68, 0.14, 'secondary'));
  base.position.y = 0.28;
  g.add(base);
  const stone = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.34, 10, 18), m(p, 0.42, 0.28, 'primary'));
  stone.position.y = 0.64;
  g.add(stone);
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.03), m('#f0eadc', 0.9, 0.0));
  mark.position.set(0, 0.74, 0.21);
  g.add(mark);
  return g;
}

function buildDamruDrum(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.08, 16), m('#5a5e78', 0.5, 0.2));
  base.position.y = 0.04;
  g.add(base);
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.44, 18), m(p, 0.55, 0.15, 'primary'));
  c1.rotation.z = Math.PI / 2;
  c1.position.set(-0.22, 0.44, 0);
  g.add(c1);
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.44, 18), m(p, 0.55, 0.15, 'primary'));
  c2.rotation.z = -Math.PI / 2;
  c2.position.set(0.22, 0.44, 0);
  g.add(c2);
  const waist = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 16), m(s, 0.4, 0.5, 'secondary'));
  waist.rotation.y = Math.PI / 2;
  waist.position.y = 0.44;
  g.add(waist);
  return g;
}

function buildTrishulStand(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.12, 18), m(s, 0.55, 0.3, 'secondary'));
  base.position.y = 0.06;
  g.add(base);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.38, 12), m(p, 0.28, 0.72, 'primary'));
  shaft.position.y = 0.75;
  g.add(shaft);
  const curve = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 10, 20, Math.PI), m(p, 0.28, 0.72, 'primary'));
  curve.rotation.z = Math.PI;
  curve.position.y = 1.24;
  g.add(curve);
  [-0.28, 0, 0.28].forEach((x, idx) => {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, idx === 1 ? 0.34 : 0.22, 8), m(p, 0.25, 0.75, 'primary'));
    tip.position.set(x, idx === 1 ? 1.56 : 1.34, 0);
    g.add(tip);
  });
  return g;
}

function buildMarigoldGarland(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const count = 14;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const a = Math.PI * 0.1 + t * Math.PI * 0.8;
    const x = Math.cos(a) * 0.62;
    const y = 0.2 + Math.sin(a) * 0.9;
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 12, 12),
      m(i % 2 === 0 ? p : s, 0.85, 0.0, i % 2 === 0 ? 'primary' : 'secondary'),
    );
    puff.position.set(x, y, 0);
    g.add(puff);
  }
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 12), m('#d4a84f', 0.28, 0.7));
  bell.position.set(0, 1.0, 0);
  g.add(bell);
  return g;
}

function buildGiftHamper(p: string, s: string, m: MakeMatFn): THREE.Group {
  const g = new THREE.Group();
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.52, 0.48, 22), m('#b38b62', 0.88, 0.0));
  basket.position.y = 0.24;
  g.add(basket);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 10, 24), m('#8f6b47', 0.82, 0.02));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.48;
  g.add(rim);
  const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.44, 0.36), m(p, 0.52, 0.1, 'primary'));
  box1.position.set(-0.18, 0.62, 0);
  box1.rotation.z = 0.12;
  g.add(box1);
  const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), m(s, 0.5, 0.15, 'secondary'));
  box2.position.set(0.22, 0.58, 0.08);
  box2.rotation.y = 0.4;
  g.add(box2);
  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), m(s, 0.4, 0.35, 'secondary'));
  ribbon.position.set(-0.18, 0.88, 0.08);
  g.add(ribbon);
  return g;
}

export function buildFestivalModel(
  modelType: string,
  primary: string,
  secondary: string,
  makeMat: MakeMatFn,
): THREE.Group | null {
  switch (modelType) {
    case 'diya':
      return buildDiya(primary, secondary, makeMat);
    case 'diya_thali':
      return buildDiyaThali(primary, secondary, makeMat);
    case 'rangoli':
      return buildRangoli(primary, secondary, makeMat);
    case 'kandil':
      return buildKandil(primary, secondary, makeMat);
    case 'mithai_box':
      return buildMithaiBox(primary, secondary, makeMat);
    case 'puja_thali':
      return buildPujaThali(primary, secondary, makeMat);
    case 'kalash':
      return buildKalash(primary, secondary, makeMat);
    case 'lotus_bloom':
      return buildLotusBloom(primary, secondary, makeMat);
    case 'toran_arch':
      return buildToranArch(primary, secondary, makeMat);
    case 'sparkler_pot':
      return buildSparklerPot(primary, secondary, makeMat);
    case 'gulal_bowls':
      return buildGulalBowls(primary, secondary, makeMat);
    case 'pichkari':
      return buildPichkari(primary, secondary, makeMat);
    case 'dandiya_sticks':
      return buildDandiyaSticks(primary, secondary, makeMat);
    case 'dhol_drum':
      return buildDholDrum(primary, secondary, makeMat);
    case 'garba_pot':
      return buildGarbaPot(primary, secondary, makeMat);
    case 'bansuri_flute':
      return buildBansuriFlute(primary, secondary, makeMat);
    case 'peacock_feather':
      return buildPeacockFeather(primary, secondary, makeMat);
    case 'dahi_handi':
      return buildDahiHandi(primary, secondary, makeMat);
    case 'jhula_swing':
      return buildJhulaSwing(primary, secondary, makeMat);
    case 'rakhi_thali':
      return buildRakhiThali(primary, secondary, makeMat);
    case 'crescent_lamp':
      return buildCrescentLamp(primary, secondary, makeMat);
    case 'fanoos_lantern':
      return buildFanoosLantern(primary, secondary, makeMat);
    case 'dates_platter':
      return buildDatesPlatter(primary, secondary, makeMat);
    case 'star_finial':
      return buildStarFinial(primary, secondary, makeMat);
    case 'gingerbread_house':
      return buildGingerbreadHouse(primary, secondary, makeMat);
    case 'stocking':
      return buildStocking(primary, secondary, makeMat);
    case 'candy_cane':
      return buildCandyCane(primary, secondary, makeMat);
    case 'sleigh':
      return buildSleigh(primary, secondary, makeMat);
    case 'patang_kite':
      return buildPatangKite(primary, secondary, makeMat);
    case 'firki_spool':
      return buildFirkiSpool(primary, secondary, makeMat);
    case 'sugarcane_bundle':
      return buildSugarcaneBundle(primary, secondary, makeMat);
    case 'tilgul_bowl':
      return buildTilgulBowl(primary, secondary, makeMat);
    case 'pookalam_ring':
      return buildPookalamRing(primary, secondary, makeMat);
    case 'snake_boat':
      return buildSnakeBoat(primary, secondary, makeMat);
    case 'kasavu_umbrella':
      return buildKasavuUmbrella(primary, secondary, makeMat);
    case 'shivling_stand':
      return buildShivlingStand(primary, secondary, makeMat);
    case 'damru_drum':
      return buildDamruDrum(primary, secondary, makeMat);
    case 'trishul_stand':
      return buildTrishulStand(primary, secondary, makeMat);
    case 'marigold_garland':
      return buildMarigoldGarland(primary, secondary, makeMat);
    case 'gift_hamper':
      return buildGiftHamper(primary, secondary, makeMat);
    default:
      return null;
  }
}
