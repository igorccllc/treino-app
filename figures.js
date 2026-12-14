/*
 * Ilustrações animadas dos exercícios sem foto (principalmente o Treino Casa).
 *
 * Cada exercício tem duas poses de um boneco de palitos: o app interpola
 * entre elas em loop. Uma pose diz onde fica o quadril, a inclinação do
 * tronco e para onde vão mãos e pés; cotovelos e joelhos saem de uma
 * cinemática inversa de dois segmentos, então mãos e pés ficam presos no
 * chão (ou na cadeira) durante todo o movimento.
 *
 * Coordenadas no viewBox 0..120 × -6..106, chão em y = 100.
 * Ângulos em graus, sentido do SVG: 0 = direita, 90 = para baixo, -90 = cima.
 *
 * Pose:
 *   pelvis   [x, y]
 *   torso    ângulo do quadril até o ombro
 *   head     desvio do ângulo da cabeça em relação ao tronco (opcional)
 *   spread   { sh, hip } afasta os membros "N" para a direita e "F" para a
 *            esquerda — usado nas vistas de frente
 *   armN/armF/legN/legF  { to: [x, y] } alvo absoluto, { rel: [dx, dy] }
 *            relativo ao quadril, ou { a: [a1, a2] } ângulos dos segmentos;
 *            bend (1 ou -1) escolhe o lado da articulação; foot = ângulo do pé;
 *            straight encurta o braço em vez de dobrar (movimento para a frente
 *            numa vista de frente)
 *
 * "N" é o lado mais perto de quem olha (desenhado por cima), "F" o de trás.
 * focus: grupos destacados em verde — arms, legs, thighs, shins, torso.
 * lever: { pivot } desenha a alavanca de uma máquina articulada presa à mão "N".
 */
(function (global) {
  const L = { torso: 28, neck: 3, head: 6.5, ua: 15, fa: 14, th: 22, sh: 21, foot: 7 };

  const FIGURES = {
    "agachamento-livre-corpo": {
      focus: ["thighs"],
      poses: [
        { pelvis: [55, 57], torso: -90, armN: { a: [0, 0] }, armF: { a: [2, 2] }, legN: { to: [56, 100], bend: 1 }, legF: { to: [54, 100], bend: 1 } },
        { pelvis: [36, 80], torso: -52, armN: { a: [-4, -4] }, armF: { a: [-2, -2] }, legN: { to: [56, 100], bend: 1 }, legF: { to: [54, 100], bend: 1 } }
      ]
    },
    "agachamento-bulgaro": {
      focus: ["thighs"],
      props: [{ type: "chair", x: 0, w: 26, seat: 76 }],
      poses: [
        { pelvis: [53, 57], torso: -88, armN: { rel: [5, -3], bend: -1 }, armF: { rel: [3, -3], bend: -1 }, legN: { to: [63, 100], bend: 1 }, legF: { to: [23, 72], bend: 1, foot: 185 } },
        { pelvis: [46, 75], torso: -80, armN: { rel: [5, -3], bend: -1 }, armF: { rel: [3, -3], bend: -1 }, legN: { to: [63, 100], bend: 1 }, legF: { to: [23, 72], bend: 1, foot: 185 } }
      ]
    },
    "ponte-gluteo": {
      focus: ["thighs"],
      poses: [
        { pelvis: [50, 95], torso: 180, head: 8, armN: { to: [46, 98], bend: 1 }, armF: { to: [44, 98], bend: 1 }, legN: { to: [77, 99], bend: 1, foot: 0 }, legF: { to: [75, 99], bend: 1, foot: 0 } },
        { pelvis: [48, 76], torso: 141, head: 30, armN: { to: [46, 98], bend: 1 }, armF: { to: [44, 98], bend: 1 }, legN: { to: [77, 99], bend: 1, foot: 0 }, legF: { to: [75, 99], bend: 1, foot: 0 } }
      ]
    },
    "flexao-pike": {
      focus: ["arms"],
      poses: [
        { pelvis: [46, 60], torso: 35, armN: { to: [87, 100], bend: 1 }, armF: { to: [85, 100], bend: 1 }, legN: { to: [28, 99], bend: 1, foot: 160 }, legF: { to: [26, 99], bend: 1, foot: 160 } },
        { pelvis: [48, 62], torso: 50, armN: { to: [87, 100], bend: 1 }, armF: { to: [85, 100], bend: 1 }, legN: { to: [28, 99], bend: 1, foot: 160 }, legF: { to: [26, 99], bend: 1, foot: 160 } }
      ]
    },
    "triceps-cadeira": {
      focus: ["arms"],
      props: [{ type: "chair", x: 4, w: 27, seat: 72 }],
      poses: [
        { pelvis: [39, 70], torso: -95, armN: { to: [31, 72], bend: -1 }, armF: { to: [29, 72], bend: -1 }, legN: { to: [64, 100], bend: 1 }, legF: { to: [62, 100], bend: 1 } },
        { pelvis: [39, 87], torso: -95, armN: { to: [31, 72], bend: -1 }, armF: { to: [29, 72], bend: -1 }, legN: { to: [64, 100], bend: 1 }, legF: { to: [62, 100], bend: 1 } }
      ]
    },
    "superman": {
      focus: ["torso"],
      poses: [
        { pelvis: [48, 96], torso: 0, head: 0, armN: { to: [106, 97], bend: 1 }, armF: { to: [104, 97], bend: 1 }, legN: { to: [5, 97], bend: 1, foot: 180 }, legF: { to: [6, 97], bend: 1, foot: 180 } },
        { pelvis: [48, 96], torso: -13, head: -12, armN: { to: [102, 80], bend: 1 }, armF: { to: [100, 81], bend: 1 }, legN: { to: [7, 87], bend: -1, foot: 185 }, legF: { to: [8, 88], bend: -1, foot: 185 } }
      ]
    },
    "panturrilha-degrau": {
      focus: ["shins"],
      props: [{ type: "step", x: 56, w: 40, h: 12 }, { type: "wall", x: 96 }],
      poses: [
        { pelvis: [53, 48], torso: -90, armN: { to: [94, 34], bend: 1 }, armF: { rel: [3, -3], bend: -1 }, legN: { to: [53, 91], bend: 1, foot: -25 }, legF: { to: [51, 91], bend: 1, foot: -25 } },
        { pelvis: [55, 39.6], torso: -90, armN: { to: [94, 34], bend: 1 }, armF: { rel: [3, -3], bend: -1 }, legN: { to: [55, 82.6], bend: 1, foot: 50 }, legF: { to: [53, 82.6], bend: 1, foot: 50 } }
      ]
    },
    "prancha-lateral": {
      focus: ["torso"],
      view: "frente",
      poses: [
        { pelvis: [47, 96], torso: -24, head: 0, armN: { a: [90, 0] }, armF: { a: [-60, -20] }, legN: { to: [4, 99], bend: 1, foot: -80 }, legF: { to: [5, 98], bend: 1, foot: -80 } },
        { pelvis: [46, 90], torso: -13, head: 0, armN: { a: [90, 0] }, armF: { a: [-90, -90] }, legN: { to: [4, 99], bend: 1, foot: -80 }, legF: { to: [5, 98], bend: 1, foot: -80 } }
      ]
    },
    "mountain-climber": {
      focus: ["thighs", "torso"],
      poses: [
        { pelvis: [53, 78], torso: -14, armN: { to: [82, 100], bend: 1 }, armF: { to: [80, 100], bend: 1 }, legN: { to: [62, 94], bend: 1, foot: 150 }, legF: { to: [12, 99], bend: 1, foot: 160 } },
        { pelvis: [53, 78], torso: -14, armN: { to: [82, 100], bend: 1 }, armF: { to: [80, 100], bend: 1 }, legN: { to: [14, 99], bend: 1, foot: 160 }, legF: { to: [60, 94], bend: 1, foot: 150 } }
      ]
    },
    "remada-media-polia": {
      focus: ["torso", "arms"],
      cable: { from: [104, 50] },
      props: [{ type: "seat", x: 18, w: 26, y: 72 }, { type: "footplate", x: 62, y: 95 }],
      poses: [
        { pelvis: [30, 70], torso: -84, armN: { to: [62, 50], bend: -1 }, armF: { to: [61, 51], bend: -1 }, legN: { to: [64, 90], bend: 1, foot: -60 }, legF: { to: [62, 90], bend: 1, foot: -60 } },
        { pelvis: [30, 70], torso: -92, armN: { to: [33, 50], bend: -1 }, armF: { to: [32, 51], bend: -1 }, legN: { to: [64, 90], bend: 1, foot: -60 }, legF: { to: [62, 90], bend: 1, foot: -60 } }
      ]
    },
    "remada-articulada": {
      focus: ["torso", "arms"],
      props: [{ type: "seat", x: 20, w: 24, y: 70 }, { type: "pad", x: 40, y: 36, h: 20 }, { type: "footplate", x: 62, y: 98 }],
      lever: { pivot: [76, 96] },
      poses: [
        { pelvis: [33, 66], torso: -86, armN: { to: [64, 42], bend: -1 }, armF: { to: [62, 43], bend: -1 }, legN: { to: [64, 95], bend: 1, foot: -60 }, legF: { to: [62, 95], bend: 1, foot: -60 } },
        { pelvis: [33, 66], torso: -92, armN: { to: [37, 44], bend: -1 }, armF: { to: [35, 45], bend: -1 }, legN: { to: [64, 95], bend: 1, foot: -60 }, legF: { to: [62, 95], bend: 1, foot: -60 } }
      ]
    },
    "remada-articulada-neutra-unilateral": {
      focus: ["torso", "arms"],
      props: [{ type: "seat", x: 20, w: 24, y: 70 }, { type: "pad", x: 40, y: 36, h: 20 }, { type: "footplate", x: 62, y: 98 }],
      lever: { pivot: [76, 96] },
      poses: [
        { pelvis: [33, 66], torso: -86, armN: { to: [64, 42], bend: -1 }, armF: { to: [44, 50], bend: -1 }, legN: { to: [64, 95], bend: 1, foot: -60 }, legF: { to: [62, 95], bend: 1, foot: -60 } },
        { pelvis: [33, 66], torso: -92, armN: { to: [37, 44], bend: -1 }, armF: { to: [44, 50], bend: -1 }, legN: { to: [64, 95], bend: 1, foot: -60 }, legF: { to: [62, 95], bend: 1, foot: -60 } }
      ]
    },
    "puxada-aberta-supinada": {
      focus: ["torso", "arms"],
      view: "frente",
      handle: "bar",
      props: [{ type: "seat", x: 46, w: 28, y: 70 }],
      poses: [
        { pelvis: [60, 70], torso: -90, spread: { sh: 9, hip: 6 }, armN: { to: [88, 16], bend: -1 }, armF: { to: [32, 16], bend: 1 }, legN: { to: [75, 99], bend: 1, foot: 10 }, legF: { to: [45, 99], bend: -1, foot: 170 } },
        { pelvis: [60, 70], torso: -90, spread: { sh: 9, hip: 6 }, armN: { to: [86, 40], bend: -1 }, armF: { to: [34, 40], bend: 1 }, legN: { to: [75, 99], bend: 1, foot: 10 }, legF: { to: [45, 99], bend: -1, foot: 170 } }
      ]
    },
    "puxada-neutra": {
      focus: ["torso", "arms"],
      handle: "triangle",
      props: [{ type: "seat", x: 26, w: 26, y: 72 }],
      poses: [
        { pelvis: [40, 70], torso: -100, armN: { to: [50, 14], bend: -1 }, armF: { to: [49, 15], bend: -1 }, legN: { to: [66, 99], bend: 1, foot: 0 }, legF: { to: [64, 99], bend: 1, foot: 0 } },
        { pelvis: [40, 70], torso: -100, armN: { to: [49, 39], bend: -1 }, armF: { to: [48, 40], bend: -1 }, legN: { to: [66, 99], bend: 1, foot: 0 }, legF: { to: [64, 99], bend: 1, foot: 0 } }
      ]
    },
    "desenvolvimento-maquina": {
      focus: ["arms"],
      props: [{ type: "seat", x: 26, w: 24, y: 72 }, { type: "backline", from: [32, 73], to: [32, 26] }],
      lever: { pivot: [8, 56] },
      poses: [
        { pelvis: [38, 70], torso: -90, armN: { to: [46, 41], bend: -1 }, armF: { to: [45, 42], bend: -1 }, legN: { to: [64, 99], bend: 1, foot: 0 }, legF: { to: [62, 99], bend: 1, foot: 0 } },
        { pelvis: [38, 70], torso: -90, armN: { to: [43, 14], bend: -1 }, armF: { to: [42, 15], bend: -1 }, legN: { to: [64, 99], bend: 1, foot: 0 }, legF: { to: [62, 99], bend: 1, foot: 0 } }
      ]
    },
    "elevacao-lateral-polia": {
      focus: ["arms"],
      view: "frente",
      cable: { from: [30, 94] },
      poses: [
        { pelvis: [60, 57], torso: -90, spread: { sh: 8, hip: 5 }, armN: { a: [96, 92] }, armF: { a: [100, 60] }, legN: { to: [66, 100], bend: -1, foot: 10 }, legF: { to: [54, 100], bend: 1, foot: 170 } },
        { pelvis: [60, 57], torso: -90, spread: { sh: 8, hip: 5 }, armN: { a: [-4, -2] }, armF: { a: [100, 60] }, legN: { to: [66, 100], bend: -1, foot: 10 }, legF: { to: [54, 100], bend: 1, foot: 170 } }
      ]
    },
    "rosca-cabo": {
      focus: ["arms"],
      cable: { from: [92, 94] },
      poses: [
        { pelvis: [50, 57], torso: -90, armN: { a: [88, 84] }, armF: { a: [92, 86] }, legN: { to: [52, 100], bend: 1, foot: 0 }, legF: { to: [48, 100], bend: 1, foot: 0 } },
        { pelvis: [50, 57], torso: -90, armN: { a: [88, -70] }, armF: { a: [92, -66] }, legN: { to: [52, 100], bend: 1, foot: 0 }, legF: { to: [48, 100], bend: 1, foot: 0 } }
      ]
    },
    "rosca-unilateral-halter": {
      focus: ["arms"],
      grip: "dumbbell",
      poses: [
        { pelvis: [50, 57], torso: -90, armN: { a: [88, 84] }, armF: { a: [94, 90] }, legN: { to: [52, 100], bend: 1, foot: 0 }, legF: { to: [48, 100], bend: 1, foot: 0 } },
        { pelvis: [50, 57], torso: -90, armN: { a: [88, -70] }, armF: { a: [94, 90] }, legN: { to: [52, 100], bend: 1, foot: 0 }, legF: { to: [48, 100], bend: 1, foot: 0 } }
      ]
    },
    "rosca-martelo-corda": {
      focus: ["arms"],
      cable: { from: [92, 94] },
      grip: "rope",
      poses: [
        { pelvis: [50, 57], torso: -90, armN: { a: [88, 84] }, armF: { a: [92, 86] }, legN: { to: [52, 100], bend: 1, foot: 0 }, legF: { to: [48, 100], bend: 1, foot: 0 } },
        { pelvis: [50, 57], torso: -90, armN: { a: [88, -66] }, armF: { a: [92, -62] }, legN: { to: [52, 100], bend: 1, foot: 0 }, legF: { to: [48, 100], bend: 1, foot: 0 } }
      ]
    },
    "triceps-corda": {
      focus: ["arms"],
      cable: { from: [84, 6] },
      grip: "rope",
      poses: [
        { pelvis: [48, 57], torso: -84, armN: { a: [96, -40] }, armF: { a: [98, -36] }, legN: { to: [52, 100], bend: 1, foot: 0 }, legF: { to: [48, 100], bend: 1, foot: 0 } },
        { pelvis: [48, 57], torso: -84, armN: { a: [96, 86] }, armF: { a: [98, 88] }, legN: { to: [52, 100], bend: 1, foot: 0 }, legF: { to: [48, 100], bend: 1, foot: 0 } }
      ]
    },
    "chest-press-maquina": {
      focus: ["torso", "arms"],
      props: [{ type: "seat", x: 26, w: 24, y: 72 }, { type: "backline", from: [32, 73], to: [32, 26] }],
      lever: { pivot: [16, 52] },
      poses: [
        { pelvis: [38, 70], torso: -90, head: 0, armN: { to: [52, 47], bend: -1 }, armF: { to: [51, 48], bend: -1 }, legN: { to: [64, 99], bend: 1, foot: 0 }, legF: { to: [62, 99], bend: 1, foot: 0 } },
        { pelvis: [38, 70], torso: -90, head: 0, armN: { to: [66, 45], bend: -1 }, armF: { to: [65, 46], bend: -1 }, legN: { to: [64, 99], bend: 1, foot: 0 }, legF: { to: [62, 99], bend: 1, foot: 0 } }
      ]
    },
    "supino-inclinado-maquina": {
      focus: ["torso", "arms"],
      props: [{ type: "seat", x: 30, w: 22, y: 72 }, { type: "backline", from: [35, 73], to: [19, 30] }],
      lever: { pivot: [8, 14] },
      poses: [
        { pelvis: [41, 70], torso: -112, head: 6, armN: { to: [43, 47], bend: -1 }, armF: { to: [42, 48], bend: -1 }, legN: { to: [66, 99], bend: 1, foot: 0 }, legF: { to: [64, 99], bend: 1, foot: 0 } },
        { pelvis: [41, 70], torso: -112, head: 6, armN: { to: [55, 28], bend: 1 }, armF: { to: [54, 29], bend: 1 }, legN: { to: [66, 99], bend: 1, foot: 0 }, legF: { to: [64, 99], bend: 1, foot: 0 } }
      ]
    },
    "peck-deck": {
      focus: ["torso"],
      view: "frente",
      props: [{ type: "backrest", x: 47, w: 26, top: 22, seat: 70 }],
      poses: [
        { pelvis: [60, 70], torso: -90, spread: { sh: 9, hip: 6 }, armN: { to: [97, 42], bend: -1, straight: true }, armF: { to: [23, 42], bend: 1, straight: true }, legN: { to: [75, 99], bend: 1, foot: 10 }, legF: { to: [45, 99], bend: -1, foot: 170 } },
        { pelvis: [60, 70], torso: -90, spread: { sh: 9, hip: 6 }, armN: { to: [62, 45], bend: -1, straight: true }, armF: { to: [58, 45], bend: 1, straight: true }, legN: { to: [75, 99], bend: 1, foot: 10 }, legF: { to: [45, 99], bend: -1, foot: 170 } }
      ]
    },
    "polichinelo": {
      focus: ["arms", "legs"],
      view: "frente",
      poses: [
        { pelvis: [60, 57], torso: -90, spread: { sh: 8, hip: 5 }, armN: { a: [78, 86] }, armF: { a: [102, 94] }, legN: { to: [64, 100], bend: -1, foot: 10 }, legF: { to: [56, 100], bend: 1, foot: 170 } },
        { pelvis: [60, 56], torso: -90, spread: { sh: 8, hip: 5 }, armN: { a: [-68, -78] }, armF: { a: [-112, -102] }, legN: { to: [79, 100], bend: -1, foot: 10 }, legF: { to: [41, 100], bend: 1, foot: 170 } }
      ]
    }
  };

  const rad = deg => deg * Math.PI / 180;
  const dir = (deg, len) => [Math.cos(rad(deg)) * len, Math.sin(rad(deg)) * len];
  const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Cinemática inversa de dois segmentos: devolve [articulação, ponta]. */
  function twoBone(root, target, a, b, bend) {
    const dx = target[0] - root[0];
    const dy = target[1] - root[1];
    const dist = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(a - b) + 0.01), a + b - 0.01);
    const base = Math.atan2(dy, dx);
    const alpha = Math.acos((a * a + dist * dist - b * b) / (2 * a * dist));
    const joint = [root[0] + Math.cos(base - alpha * (bend || 1)) * a, root[1] + Math.sin(base - alpha * (bend || 1)) * a];
    const toTarget = Math.atan2(target[1] - joint[1], target[0] - joint[0]);
    return [joint, [joint[0] + Math.cos(toTarget) * b, joint[1] + Math.sin(toTarget) * b]];
  }

  function limb(root, spec, pelvis, a, b) {
    if (spec.a) {
      const joint = add(root, dir(spec.a[0], a));
      return [joint, add(joint, dir(spec.a[1], b))];
    }
    const target = spec.rel ? add(pelvis, spec.rel) : spec.to;
    if (spec.straight) {
      // Braço quase esticado indo para a frente, visto de frente: encurta
      // na projeção em vez de dobrar o cotovelo.
      const scale = Math.min(1, Math.hypot(target[0] - root[0], target[1] - root[1]) / (a + b) * 1.04);
      return twoBone(root, target, a * scale, b * scale, spec.bend);
    }
    return twoBone(root, target, a, b, spec.bend);
  }

  /* Pose -> pontos do esqueleto. */
  function solve(pose) {
    const pelvis = pose.pelvis;
    const shoulder = add(pelvis, dir(pose.torso, L.torso));
    const headCenter = add(shoulder, dir(pose.torso + (pose.head || 0), L.neck + L.head));
    const sh = pose.spread ? pose.spread.sh : 0;
    const hip = pose.spread ? pose.spread.hip : 0;
    const out = { pelvis, shoulder, headCenter, segments: {} };
    [["N", 1], ["F", -1]].forEach(([side, sign]) => {
      const shoulderRoot = [shoulder[0] + sh * sign, shoulder[1]];
      const hipRoot = [pelvis[0] + hip * sign, pelvis[1]];
      const arm = limb(shoulderRoot, pose["arm" + side], pelvis, L.ua, L.fa);
      const legSpec = pose["leg" + side];
      const leg = limb(hipRoot, legSpec, pelvis, L.th, L.sh);
      const toe = add(leg[1], dir(legSpec.foot === undefined ? 0 : legSpec.foot, L.foot));
      out.segments[side] = {
        shoulderRoot, hipRoot,
        elbow: arm[0], hand: arm[1],
        knee: leg[0], ankle: leg[1], toe
      };
    });
    return out;
  }

  function interpolatePose(a, b, t) {
    const mixPoint = (p, q) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
    const mixLimb = (p, q) => {
      const mixed = { bend: p.bend, straight: p.straight, foot: lerp(p.foot === undefined ? 0 : p.foot, q.foot === undefined ? 0 : q.foot, t) };
      if (p.a && q.a) mixed.a = [lerp(p.a[0], q.a[0], t), lerp(p.a[1], q.a[1], t)];
      else if (p.rel && q.rel) mixed.rel = mixPoint(p.rel, q.rel);
      else mixed.to = mixPoint(p.to || p.rel, q.to || q.rel);
      return mixed;
    };
    const pose = {
      pelvis: mixPoint(a.pelvis, b.pelvis),
      torso: lerp(a.torso, b.torso, t),
      head: lerp(a.head || 0, b.head || 0, t)
    };
    if (a.spread) pose.spread = { sh: lerp(a.spread.sh, b.spread.sh, t), hip: lerp(a.spread.hip, b.spread.hip, t) };
    // Membro que troca de ângulos para alvo entre as poses não interpola: troca no meio.
    ["armN", "armF", "legN", "legF"].forEach(key => {
      pose[key] = Boolean(a[key].a) === Boolean(b[key].a) ? mixLimb(a[key], b[key]) : (t < 0.5 ? a[key] : b[key]);
    });
    return pose;
  }

  const fmt = n => Math.round(n * 10) / 10;
  const line = (p, q, cls) => `<line class="${cls}" x1="${fmt(p[0])}" y1="${fmt(p[1])}" x2="${fmt(q[0])}" y2="${fmt(q[1])}"/>`;

  function propsSvg(props) {
    return (props || []).map(prop => {
      if (prop.type === "chair") {
        const x = prop.x, w = prop.w, s = prop.seat;
        return `<g class="fig-prop"><rect x="${x}" y="${s}" width="${w}" height="3.5" rx="1.5"/>`
          + `<line x1="${x + 2}" y1="${s}" x2="${x + 2}" y2="100"/><line x1="${x + w - 2}" y1="${s}" x2="${x + w - 2}" y2="100"/>`
          + `<line x1="${x + 2}" y1="${s}" x2="${x + 2}" y2="${s - 26}"/></g>`;
      }
      if (prop.type === "step") return `<rect class="fig-prop-fill" x="${prop.x}" y="${100 - prop.h}" width="${prop.w}" height="${prop.h}" rx="1.5"/>`;
      if (prop.type === "backrest") return `<g class="fig-prop"><rect class="fig-prop-fill" x="${prop.x}" y="${prop.top}" width="${prop.w}" height="${prop.seat - prop.top}" rx="3"/><rect x="${prop.x - 4}" y="${prop.seat}" width="${prop.w + 8}" height="3.5" rx="1.5"/><line x1="${prop.x + prop.w / 2}" y1="${prop.seat}" x2="${prop.x + prop.w / 2}" y2="100"/></g>`;
      if (prop.type === "backline") return `<g class="fig-prop"><line x1="${prop.from[0]}" y1="${prop.from[1]}" x2="${prop.to[0]}" y2="${prop.to[1]}" style="stroke-width:5"/></g>`;
      if (prop.type === "seat") return `<g class="fig-prop"><rect x="${prop.x}" y="${prop.y}" width="${prop.w}" height="3.5" rx="1.5"/><line x1="${prop.x + prop.w / 2}" y1="${prop.y}" x2="${prop.x + prop.w / 2}" y2="100"/><line x1="${prop.x}" y1="100" x2="${prop.x + prop.w}" y2="100"/></g>`;
      if (prop.type === "pad") return `<g class="fig-prop"><rect x="${prop.x}" y="${prop.y}" width="4" height="${prop.h}" rx="2"/><line x1="${prop.x + 4}" y1="${prop.y + prop.h / 2}" x2="${prop.x + 9}" y2="${prop.y + prop.h / 2}"/><line x1="${prop.x + 9}" y1="${prop.y + prop.h / 2}" x2="${prop.x + 9}" y2="100"/></g>`;
      if (prop.type === "footplate") return `<g class="fig-prop"><line x1="${prop.x - 2}" y1="${prop.y}" x2="${prop.x + 8}" y2="${prop.y - 9}"/></g>`;
      if (prop.type === "wall") return `<rect class="fig-prop-fill" x="${prop.x}" y="-6" width="30" height="106"/>`;
      return "";
    }).join("");
  }

  /* Desenha a pose já resolvida. Lado "F" primeiro, para ficar atrás. */
  function figureSvg(points, focus) {
    const hot = group => (focus || []).includes(group);
    const cls = (side, group, sub) => `fig-${side === "N" ? "near" : "far"}${hot(group) || hot(sub) ? " fig-hot" : ""}`;
    let svg = "";
    ["F", "N"].forEach(side => {
      const s = points.segments[side];
      svg += line(s.hipRoot, s.knee, cls(side, "legs", "thighs"));
      svg += line(s.knee, s.ankle, cls(side, "legs", "shins"));
      svg += line(s.ankle, s.toe, cls(side, "legs", "shins") + " fig-foot");
      if (side === "F") {
        svg += line(s.shoulderRoot, s.elbow, cls(side, "arms"));
        svg += line(s.elbow, s.hand, cls(side, "arms"));
      }
    });
    const torsoCls = `fig-torso${hot("torso") ? " fig-hot" : ""}`;
    const spread = points.segments.N.hipRoot[0] !== points.pelvis[0];
    if (spread) {
      svg += `<polygon class="${torsoCls} fig-torso-shape" points="${[points.segments.N.shoulderRoot, points.segments.F.shoulderRoot, points.segments.F.hipRoot, points.segments.N.hipRoot].map(p => p.map(fmt).join(",")).join(" ")}"/>`;
    } else {
      svg += line(points.pelvis, points.shoulder, torsoCls);
    }
    svg += `<circle class="fig-head" cx="${fmt(points.headCenter[0])}" cy="${fmt(points.headCenter[1])}" r="${L.head}"/>`;
    const n = points.segments.N;
    svg += line(n.shoulderRoot, n.elbow, cls("N", "arms"));
    svg += line(n.elbow, n.hand, cls("N", "arms"));
    return svg;
  }

  function frameSvg(id, t) {
    const spec = FIGURES[id];
    const eased = (1 - Math.cos(Math.PI * t)) / 2;
    const points = solve(interpolatePose(spec.poses[0], spec.poses[1], eased));
    // Alavanca de máquina articulada: vai do pivô até a mão e gira junto com ela.
    let lever = "";
    if (spec.lever) {
      const hand = points.segments.N.hand;
      const p = spec.lever.pivot;
      lever = `<g class="fig-prop"><line x1="${p[0]}" y1="${p[1]}" x2="${fmt(hand[0])}" y2="${fmt(hand[1])}"/>`
        + `<circle cx="${p[0]}" cy="${p[1] - 6}" r="6" class="fig-plate"/></g>`;
    }
    // Puxada: barra (ou triângulo) entre as mãos, presa a um cabo que sobe.
    let handle = "";
    if (spec.handle) {
      const n = points.segments.N.hand, f = points.segments.F.hand;
      const midX = (n[0] + f[0]) / 2, midY = (n[1] + f[1]) / 2;
      if (spec.handle === "bar") {
        handle = `<g class="fig-prop"><line x1="${fmt(midX)}" y1="-20" x2="${fmt(midX)}" y2="${fmt(midY)}"/>`
          + `<line x1="${fmt(f[0] - 7)}" y1="${fmt(f[1])}" x2="${fmt(n[0] + 7)}" y2="${fmt(n[1])}" style="stroke-width:3"/></g>`;
      } else {
        // Triângulo de pegada neutra visto de lado: base curta na altura das mãos.
        const apex = midY - 9;
        handle = `<g class="fig-prop"><line x1="${fmt(midX)}" y1="-20" x2="${fmt(midX)}" y2="${fmt(apex)}"/>`
          + line([midX - 4, midY + 1], [midX + 4, midY + 1], "") + line([midX - 4, midY + 1], [midX, apex], "") + line([midX + 4, midY + 1], [midX, apex], "") + "</g>";
      }
    }
    // Polia na frente: cabo da roldana até a mão.
    if (spec.cable) {
      const hand = points.segments.N.hand, c = spec.cable.from;
      handle += `<g class="fig-prop"><line x1="${c[0] + 4}" y1="${Math.min(c[1] - 10, 0)}" x2="${c[0] + 4}" y2="100"/><circle cx="${c[0]}" cy="${c[1]}" r="3.5" class="fig-plate"/>`
        + line(c, hand, "") + "</g>";
    }
    // Halter na mão "N".
    if (spec.grip === "dumbbell") {
      const hand = points.segments.N.hand;
      handle += `<g class="fig-prop"><line x1="${fmt(hand[0] - 4)}" y1="${fmt(hand[1])}" x2="${fmt(hand[0] + 4)}" y2="${fmt(hand[1])}" style="stroke-width:3"/>`
        + `<circle cx="${fmt(hand[0] - 4.5)}" cy="${fmt(hand[1])}" r="2.6" class="fig-plate"/><circle cx="${fmt(hand[0] + 4.5)}" cy="${fmt(hand[1])}" r="2.6" class="fig-plate"/></g>`;
    }
    // Corda: duas pontas saindo da mão.
    if (spec.grip === "rope") {
      const hand = points.segments.N.hand;
      handle += `<g class="fig-prop">${line(hand, [hand[0] - 2.5, hand[1] + 5], "")}${line(hand, [hand[0] + 2.5, hand[1] + 5], "")}</g>`;
    }
    return lever + handle + figureSvg(points, spec.focus);
  }

  /*
   * Recorte vertical de cada exercício: quem fica deitado não precisa de um
   * palco alto e vazio. Mede o ponto mais alto ao longo do movimento.
   */
  const boxCache = {};
  function viewBox(id) {
    if (boxCache[id]) return boxCache[id];
    const spec = FIGURES[id];
    let top = 100;
    for (let step = 0; step <= 10; step++) {
      const points = solve(interpolatePose(spec.poses[0], spec.poses[1], step / 10));
      const ys = [points.headCenter[1] - L.head, points.shoulder[1]];
      Object.values(points.segments).forEach(seg => ys.push(seg.hand[1], seg.elbow[1], seg.knee[1], seg.toe[1]));
      top = Math.min(top, ...ys);
    }
    (spec.props || []).forEach(prop => {
      if (prop.type === "chair") top = Math.min(top, prop.seat - 26);
      if (prop.type === "backline") top = Math.min(top, prop.to[1]);
    });
    if (spec.lever) top = Math.min(top, spec.lever.pivot[1] - 12);
    if (spec.handle) top = -6;
    const y = Math.max(-6, Math.floor(top - 10));
    const height = Math.max(56, 106 - y);
    boxCache[id] = { y: 106 - height, height };
    return boxCache[id];
  }

  function staticSvg(id, extraClass, t) {
    const spec = FIGURES[id];
    const box = viewBox(id);
    return `<svg class="fig-svg ${extraClass || ""}" viewBox="0 ${box.y} 120 ${box.height}" style="aspect-ratio: 120 / ${box.height}" aria-hidden="true">`
      + `${propsSvg(spec.props)}<line class="fig-floor" x1="0" y1="100.8" x2="120" y2="100.8"/>`
      + `<g class="fig-body">${frameSvg(id, t || 0)}</g></svg>`;
  }

  /*
   * Anima dentro de `container` até ele sair do DOM ou o diálogo fechar. Ida em 1,1 s, pausa de
   * 0,35 s em cada ponta, volta. Respeita a classe .paused do container pai
   * e prefers-reduced-motion (fica alternando devagar entre as duas poses).
   */
  function animate(container, id) {
    const body = container.querySelector(".fig-body");
    const reduce = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = 1100, hold = 350, cycle = 2 * (move + hold);
    let elapsed = 0, last = null;
    function phase(ms) {
      const m = ms % cycle;
      if (reduce) return m < cycle / 2 ? 0 : 1;
      if (m < hold) return 0;
      if (m < hold + move) return (m - hold) / move;
      if (m < 2 * hold + move) return 1;
      return 1 - (m - 2 * hold - move) / move;
    }
    function tick(now) {
      const dialog = container.closest("dialog");
      if (!container.isConnected || (dialog && !dialog.open)) return;
      const paused = container.closest(".paused");
      if (last !== null && !paused) elapsed += now - last;
      last = now;
      body.innerHTML = frameSvg(id, phase(elapsed));
      global.requestAnimationFrame(tick);
    }
    global.requestAnimationFrame(tick);
  }

  global.RepFigures = {
    has: id => Boolean(FIGURES[id]),
    staticSvg,
    animate,
    view: id => FIGURES[id] && FIGURES[id].view,
    _solve: solve,
    _figures: FIGURES
  };
})(self);
