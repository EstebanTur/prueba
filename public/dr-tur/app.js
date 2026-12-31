/* ------------------------------------------------------------------
   DATOS DEL CONSULTORIO: completar acá. Lo que queda vacío no se muestra.
   El teléfono está en index.html (buscar "4428").
   whatsapp: al cargarlo aparece el formulario que arma el mensaje.
   Solo números, con código de país. Celular: 54911XXXXXXXX. Fijo con WhatsApp: 5411XXXXXXXX
------------------------------------------------------------------- */
const CONSULTORIO = {
  whatsapp: '',
  matricula: '',
  direccion: '',
  horarios: '',
};

const TRAYECTORIA = [
  { que: 'Hospital Español', detalle: '1980 a 2016', de: 1980, a: 2016 },
  { que: 'Jefe de servicio', detalle: '1986 a 2015', de: 1986, a: 2015 },
  { que: 'Sanatorio San José', detalle: '1986 a 1999', de: 1986, a: 1999 },
  { que: 'SMATA', detalle: 'Cirujano de segmento anterior y cataratas, 1988 a 1997', de: 1988, a: 1997 },
];

const MOTIVOS = [
  ['Receta de anteojos', 'por una receta de anteojos'],
  ['Control', 'para un control'],
  ['Fondo de ojo', 'para un fondo de ojo'],
  ['Presión ocular', 'para controlar la presión ocular'],
  ['Otra consulta', 'por una consulta'],
];

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;

  // Azar con semilla: los dibujos salen siempre iguales
  const azar = (s) => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const lienzo = (w, h = w) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  };

  /* ---------- Aro graduado del lente de prueba ---------- */
  {
    const punto = (a, r) => {
      const t = (a * Math.PI) / 180;
      return [(300 + Math.cos(t) * r).toFixed(1), (300 - Math.sin(t) * r).toFixed(1)];
    };
    let rayas = '', numeros = '';
    for (let a = 0; a < 360; a += 3) {
      const largo = a % 30 === 0 ? 15 : a % 15 === 0 ? 10 : 5;
      const [x1, y1] = punto(a, 252), [x2, y2] = punto(a, 252 + largo);
      rayas += `M${x1} ${y1}L${x2} ${y2}`;
      if (a % 30 === 0 && a !== 90) { // arriba va la flecha
        const [x, y] = punto(a, 282);
        numeros += `<text x="${x}" y="${y}" transform="rotate(${90 - a} ${x} ${y})" dy="5">${a % 180}</text>`;
      }
    }
    $('#aro').innerHTML = `<g id="giro"><g id="entrada">
      <path d="${rayas}" stroke="#1b1210" stroke-width="1.3" fill="none"/>
      <g font-family="Instrument Sans, Arial, sans-serif" font-size="14" fill="#6a5b56" text-anchor="middle">${numeros}</g>
      <path d="M300 22l9 -16h-18z" fill="#ee5a30"/>
    </g></g>`;
    if (!quieto) {
      const giro = $('#giro');
      addEventListener('scroll', () => {
        if (scrollY < innerHeight * 1.2) giro.style.transform = `rotate(${scrollY * 0.09}deg)`;
      }, { passive: true });
    }
  }

  /* ---------- Retina ----------
     disco = nervio óptico, macula = centro de la visión. Unidad u = escala. */
  function pintarRetina(w, h, disco, macula, u, semilla) {
    const c = lienzo(w, h), x = c.getContext('2d'), r = azar(semilla);
    const lado = Math.sign(macula.x - disco.x);
    const base = x.createRadialGradient(disco.x, disco.y, 0, (disco.x + macula.x) / 2, h / 2, Math.max(w, h) * 0.75);
    base.addColorStop(0, '#f58a4c');
    base.addColorStop(0.35, '#e0562b');
    base.addColorStop(0.75, '#c23c1c');
    base.addColorStop(1, '#8f2410');
    x.fillStyle = base; x.fillRect(0, 0, w, h);

    // Textura de la coroides
    for (let i = 0; i < 2600; i++) {
      const px = r() * w, py = r() * h, t = u * (0.02 + r() * 0.09);
      x.fillStyle = r() > 0.5 ? 'rgba(255,170,100,.035)' : 'rgba(110,15,5,.04)';
      x.beginPath(); x.ellipse(px, py, t * 2.2, t, r() * 3, 0, TAU); x.fill();
    }
    // Mácula
    const m = x.createRadialGradient(macula.x, macula.y, 0, macula.x, macula.y, u * 0.5);
    m.addColorStop(0, 'rgba(90,12,4,.75)');
    m.addColorStop(0.35, 'rgba(120,22,8,.45)');
    m.addColorStop(1, 'rgba(140,30,10,0)');
    x.fillStyle = m; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,205,150,.55)';
    x.beginPath(); x.arc(macula.x, macula.y, u * 0.012, 0, TAU); x.fill();

    // Vasos: cada uno avanza de a pasos, se curva, se afina y se ramifica
    const tramos = [];
    function vaso(px, py, ang, ancho, curva, vena, nivel) {
      const paso = u * 0.03;
      let desvio = 0, inicio = ang, prox = 5 + r() * 8;
      const pts = [[px, py, ancho]];
      const max = nivel === 0 ? 150 : 70 - nivel * 12;
      for (let i = 0; i < max && ancho > u * 0.0022; i++) {
        desvio = desvio * 0.86 + (r() - 0.5) * 0.09;
        ang += curva * Math.max(0, 1 - i / 75) + desvio;
        if (Math.abs(ang - inicio) > 2) break; // sin rulos
        const dx = px - macula.x, dy = py - macula.y, d = Math.hypot(dx, dy);
        if (d < u * 0.62) { // los vasos rodean la mácula
          const giro = Math.atan2(Math.sin(Math.atan2(dy, dx) - ang), Math.cos(Math.atan2(dy, dx) - ang));
          ang += giro * 0.12 * (1 - d / (u * 0.62));
          if (d < u * 0.2) break;
        }
        px += Math.cos(ang) * paso; py += Math.sin(ang) * paso;
        ancho *= nivel === 0 ? 0.987 : 0.972;
        pts.push([px, py, ancho]);
        if (--prox < 0 && nivel < 4) {
          prox = 7 + r() * 9;
          const s = r() > 0.5 ? 1 : -1;
          vaso(px, py, ang + s * (0.45 + r() * 0.5), ancho * (0.5 + r() * 0.2), -s * 0.006, vena, nivel + 1);
          ang -= s * 0.07;
        }
        if (px < -u || py < -u || px > w + u || py > h + u) break;
      }
      tramos.push({ pts, vena });
    }
    const t = lado > 0 ? (a) => a : (a) => Math.PI - a; // espejo según el lado
    for (const s of [-1, 1]) {
      const c1 = -s * lado;
      vaso(disco.x + lado * u * 0.02, disco.y + s * u * 0.05, t(s * 1.2), u * 0.034, c1 * 0.034, true, 0);
      vaso(disco.x - lado * u * 0.02, disco.y + s * u * 0.05, t(s * 1.5), u * 0.024, c1 * 0.036, false, 0);
      vaso(disco.x - lado * u * 0.04, disco.y + s * u * 0.05, t(s * 2.15), u * 0.027, c1 * -0.005, true, 0);
      vaso(disco.x - lado * u * 0.05, disco.y + s * u * 0.04, t(s * 2.55), u * 0.019, c1 * -0.004, false, 0);
    }
    // Nervio óptico
    const n = x.createRadialGradient(disco.x, disco.y, u * 0.02, disco.x, disco.y, u * 0.215);
    n.addColorStop(0, '#fff3cf'); n.addColorStop(0.42, '#ffdf9f');
    n.addColorStop(0.8, '#f9b36a'); n.addColorStop(1, 'rgba(240,120,60,0)');
    x.fillStyle = n;
    x.beginPath(); x.ellipse(disco.x, disco.y, u * 0.2, u * 0.215, 0, 0, TAU); x.fill();

    x.lineCap = x.lineJoin = 'round';
    const trazar = (color, k, orden) => {
      for (const { pts, vena } of tramos) {
        if (vena !== orden) continue;
        x.strokeStyle = color;
        for (let i = 1; i < pts.length; i++) {
          x.lineWidth = pts[i][2] * k;
          x.beginPath(); x.moveTo(pts[i - 1][0], pts[i - 1][1]); x.lineTo(pts[i][0], pts[i][1]); x.stroke();
        }
      }
    };
    trazar('#6f100a', 1, true); trazar('#84180f', 0.35, true);
    trazar('#a81f10', 1, false); trazar('#cf5a34', 0.3, false);
    return c;
  }

  /* ---------- Iris ---------- */
  function pintarIris(t) {
    const c = lienzo(t), x = c.getContext('2d'), r = azar(12), m = t / 2, R = t * 0.4;
    x.fillStyle = '#efe4de'; x.fillRect(0, 0, t, t);
    x.lineCap = 'round';
    for (let i = 0; i < 16; i++) { // vasitos de la esclera
      let a = (i / 16) * TAU + r() * 0.3, d = t * 0.72, b = a;
      x.strokeStyle = 'rgba(200,60,40,.35)'; x.lineWidth = t * 0.0025; x.beginPath();
      x.moveTo(m + Math.cos(b) * d, m + Math.sin(b) * d);
      while (d > R * 1.06) { d -= t * 0.012; b += (r() - 0.5) * 0.05; x.lineTo(m + Math.cos(b) * d, m + Math.sin(b) * d); }
      x.stroke();
    }
    const g = x.createRadialGradient(m, m, R * 0.3, m, m, R);
    g.addColorStop(0, '#a8703a'); g.addColorStop(0.4, '#7c4a26'); g.addColorStop(0.85, '#4e2c18'); g.addColorStop(1, '#24120b');
    x.fillStyle = g; x.beginPath(); x.arc(m, m, R, 0, TAU); x.fill();
    for (let i = 0; i < 900; i++) { // fibras
      const a = r() * TAU, d1 = R * (0.3 + r() * 0.25), d2 = R * (0.6 + r() * 0.36), k = (r() - 0.5) * 0.12;
      x.strokeStyle = r() > 0.45 ? `rgba(226,170,104,${0.08 + r() * 0.28})` : `rgba(40,18,8,${0.1 + r() * 0.3})`;
      x.lineWidth = t * (0.0012 + r() * 0.003);
      x.beginPath(); x.moveTo(m + Math.cos(a) * d1, m + Math.sin(a) * d1);
      x.quadraticCurveTo(m + Math.cos(a + k) * (d1 + d2) / 2, m + Math.sin(a + k) * (d1 + d2) / 2, m + Math.cos(a) * d2, m + Math.sin(a) * d2);
      x.stroke();
    }
    x.strokeStyle = 'rgba(214,150,84,.5)'; x.lineWidth = t * 0.006; x.beginPath(); // collarete
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * TAU, d = R * (0.5 + 0.025 * Math.sin(i * 1.9) + 0.015 * Math.sin(i * 4.3));
      x[i ? 'lineTo' : 'moveTo'](m + Math.cos(a) * d, m + Math.sin(a) * d);
    }
    x.stroke();
    x.strokeStyle = 'rgba(25,10,6,.55)'; x.lineWidth = t * 0.016;
    x.beginPath(); x.arc(m, m, R, 0, TAU); x.stroke();
    return c;
  }

  /* ---------- Lámina de puntos ---------- */
  function pintarIshihara(t) {
    const c = lienzo(t), x = c.getContext('2d'), r = azar(31);
    const mk = lienzo(t), k = mk.getContext('2d');
    k.font = `700 ${t * 0.56}px "Instrument Sans", Arial, sans-serif`;
    k.textAlign = 'center'; k.textBaseline = 'middle';
    k.fillText('80', t / 2, t * 0.52);
    const mapa = k.getImageData(0, 0, t, t).data;
    const dentro = (a, b) => mapa[((b | 0) * t + (a | 0)) * 4 + 3] > 120;
    x.fillStyle = '#fbf4ea'; x.fillRect(0, 0, t, t);
    const fig = ['#7f9a3e', '#9bb055', '#64883f', '#b3bd68'], fon = ['#e8794a', '#f09a62', '#d9603c', '#f3b581', '#e58a5a'];
    const p = [];
    for (const [rad, intentos] of [[0.018, 1300], [0.014, 3000], [0.011, 5000], [0.007, 9000]]) {
      for (let i = 0; i < intentos; i++) {
        const a = r() * TAU, d = Math.sqrt(r()) * t * 0.47, R = t * rad * (0.88 + r() * 0.24);
        const px = t / 2 + Math.cos(a) * d, py = t / 2 + Math.sin(a) * d;
        if (p.some((q) => Math.hypot(q[0] - px, q[1] - py) < q[2] + R + t * 0.0025)) continue;
        p.push([px, py, R]);
        const cs = dentro(px, py) ? fig : fon;
        x.fillStyle = cs[(r() * cs.length) | 0];
        x.beginPath(); x.arc(px, py, R, 0, TAU); x.fill();
      }
    }
    return c;
  }

  /* ---------- Vistas del ocular ---------- */
  const T = 760;
  const cartel = [['E', 30], ['F P', 20], ['T O Z', 13], ['L P E D', 9], ['P E C F D', 6.4]]
    .map(([l, s]) => `<b style="font-size:${s}cqw">${l.replace(/ /g, '')}</b>`).join('');

  const paisaje = `
    <rect width="400" height="400" fill="#8fc7e6"/>
    <path d="M0 245Q90 205 190 236T400 226V400H0z" fill="#b9d08a"/>
    <path d="M0 262Q120 236 230 254T400 250V400H0z" fill="#7fa653"/>
    <path d="M193 252L90 400H310L207 252z" fill="#6b6460"/>
    <path d="M199.300 256h1.400l1.500 14h-4.400zM197 284h6l2.500 26h-11zM193.500 326h13l5 48h-23z" fill="#fff"/>
    <g>
      <path d="M200 92c-38 0-60 27-60 58 0 33 33 56 47 76h26c14-20 47-43 47-76 0-31-22-58-60-58z" fill="#ee5a30"/>
      <path d="M200 92c-20 0-31 27-31 58 0 33 15 56 23 76h16c8-20 23-43 23-76 0-31-11-58-31-58z" fill="#fff"/>
      <path d="M200 92c-6 0-10 27-10 58 0 33 4 56 7 76h6c3-20 7-43 7-76 0-31-4-58-10-58z" fill="#ee5a30"/>
      <path d="M200 92c38 0 60 27 60 58 0 33-33 56-47 76h-8c16-22 38-46 38-78 0-30-18-52-43-56z" fill="#1c0805" opacity=".16"/>
      <path d="M189 226l3 14M211 226l-3 14" stroke="#4a2c1c" stroke-width="1.6"/>
      <rect x="190" y="239" width="20" height="13" rx="2.500" fill="#7a4a2a"/>
    </g>`;

  // cada vista: epígrafe, armar(contenedor) y cuadro(tiempo) opcional
  const canvasVista = (el) => { const c = lienzo(T); el.append(c); return c.getContext('2d'); };
  let iris;
  const VISTAS = [
    {
      epigrafe: 'Lo que ve el médico: tu pupila reacciona a la luz',
      armar(el) { iris ??= pintarIris(T); this.x = canvasVista(el); },
      cuadro(s) {
        const x = this.x, m = T / 2;
        const f = (s % 5) / 5, luz = f < 0.5 ? Math.min(1, f * 9) : Math.max(0, 1 - (f - 0.5) * 3.2);
        x.drawImage(iris, 0, 0);
        x.fillStyle = '#0c0504'; x.beginPath(); x.arc(m, m, T * (0.165 - 0.055 * luz), 0, TAU); x.fill();
        x.fillStyle = `rgba(20,6,4,${0.42 * (1 - luz)})`; x.fillRect(0, 0, T, T);
        x.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * luz})`;
        x.beginPath(); x.ellipse(m - T * 0.075, m - T * 0.095, T * 0.034, T * 0.042, 0.5, 0, TAU); x.fill();
      },
    },
    {
      epigrafe: 'Lo que ves vos: las letras con cada lente',
      armar(el) { el.classList.add('cartel'); el.innerHTML = `<div class="nitido">${cartel}</div><div class="borroso" aria-hidden="true">${cartel}</div>`; },
    },
    {
      epigrafe: 'Lo que ves vos: un globo que entra y sale de foco',
      armar(el) {
        el.innerHTML = `<svg viewBox="0 0 400 400" aria-hidden="true">${paisaje}</svg><svg class="globo-b" viewBox="0 0 400 400" aria-hidden="true">${paisaje}</svg>`;
        this.b = el.lastChild;
      },
      cuadro(s) { this.b.style.opacity = quieto ? 0 : Math.max(0, Math.min(1, 0.5 + 0.9 * Math.cos(s * 1.5))).toFixed(3); },
    },
    {
      epigrafe: 'Lo que ve el médico: nervio óptico, mácula y vasos',
      armar(el) {
        this.r = pintarRetina(T, T, { x: T * 0.68, y: T * 0.47 }, { x: T * 0.3, y: T * 0.52 }, T * 0.52, 8);
        this.x = canvasVista(el);
      },
      cuadro(s) {
        const x = this.x, px = T * (0.5 + 0.2 * Math.sin(s * 0.7)), py = T * (0.5 + 0.13 * Math.sin(s * 1.1));
        x.drawImage(this.r, 0, 0); luz(x, T, T, px, py, T * 0.5, 0.72);
      },
    },
    {
      epigrafe: 'Lo que ve el médico: la retina dentro de la lupa',
      armar(el) {
        this.r = pintarRetina(1200, 1200, { x: 700, y: 580 }, { x: 510, y: 610 }, 260, 21);
        this.x = canvasVista(el);
      },
      cuadro(s) {
        const x = this.x, m = T / 2, R = T * 0.33, ox = Math.sin(s * 0.55) * 170, oy = Math.cos(s * 0.4) * 130;
        x.fillStyle = '#160705'; x.fillRect(0, 0, T, T);
        x.save(); x.beginPath(); x.arc(m, m, R, 0, TAU); x.clip();
        x.drawImage(this.r, 600 - R * 1.2 + ox, 600 - R * 1.2 + oy, R * 2.4, R * 2.4, m - R, m - R, R * 2, R * 2);
        const g = x.createRadialGradient(m, m, R * 0.55, m, m, R);
        g.addColorStop(0, 'rgba(20,4,2,0)'); g.addColorStop(1, 'rgba(20,4,2,.8)');
        x.fillStyle = g; x.fillRect(0, 0, T, T);
        x.fillStyle = 'rgba(255,255,255,.75)';
        x.beginPath(); x.ellipse(m - R * 0.5, m - R * 0.6, R * 0.1, R * 0.045, -0.7, 0, TAU); x.fill();
        x.restore();
        x.lineWidth = T * 0.036; x.strokeStyle = '#38211c'; x.beginPath(); x.arc(m, m, R + T * 0.018, 0, TAU); x.stroke();
        x.lineWidth = T * 0.005; x.strokeStyle = '#a58378'; x.beginPath(); x.arc(m, m, R + T * 0.034, 2.6, 5.4); x.stroke();
      },
    },
    {
      epigrafe: 'Lo que ve el médico: el haz de la lámpara sobre el iris',
      armar(el) { iris ??= pintarIris(T); this.x = canvasVista(el); },
      cuadro(s) {
        const x = this.x, m = T / 2, p = Math.sin(s * 0.75), cx = m + p * T * 0.3, an = T * 0.045;
        x.globalAlpha = 1; x.drawImage(iris, 0, 0);
        x.fillStyle = '#0c0504'; x.beginPath(); x.arc(m, m, T * 0.14, 0, TAU); x.fill();
        x.fillStyle = 'rgba(12,4,3,.8)'; x.fillRect(0, 0, T, T);
        const haz = (dx, w) => {
          x.beginPath();
          x.moveTo(cx + dx - w, T * 0.06); x.quadraticCurveTo(cx + dx - w + p * T * 0.09, m, cx + dx - w, T * 0.94);
          x.lineTo(cx + dx + w, T * 0.94); x.quadraticCurveTo(cx + dx + w + p * T * 0.09, m, cx + dx + w, T * 0.06);
          x.closePath();
        };
        x.save(); haz(0, an); x.clip(); x.drawImage(iris, 0, 0);
        x.fillStyle = '#5a4a3a'; x.beginPath(); x.arc(m, m, T * 0.14, 0, TAU); x.fill();
        x.fillStyle = 'rgba(255,240,205,.22)'; x.fillRect(0, 0, T, T); x.restore();
        x.fillStyle = 'rgba(205,228,255,.5)'; haz(p * T * 0.075 + T * 0.012, T * 0.011); x.fill(); // corte de la córnea
      },
    },
    {
      epigrafe: 'Lo que ve el médico: dos semicírculos que se tocan al medir',
      armar(el) { this.x = canvasVista(el); },
      cuadro(s) {
        const x = this.x, m = T / 2, R = T * 0.2, g = T * 0.04;
        const f = quieto ? 1 : 0.5 - 0.5 * Math.cos(Math.min(1, (s % 6) / 3.6) * Math.PI);
        const pulso = quieto ? 0 : Math.sin(s * 7) * T * 0.004;
        const d = (R - g / 2) * f + T * 0.03 * (1 - f) + pulso;
        const b = x.createRadialGradient(m, m, 0, m, m, T * 0.55);
        b.addColorStop(0, '#2b49e0'); b.addColorStop(0.6, '#1a2cae'); b.addColorStop(1, '#0a0f52');
        x.fillStyle = b; x.fillRect(0, 0, T, T);
        x.lineCap = 'butt';
        for (const [l, a, c] of [[g * 1.7, 0.25, '#7dff5a'], [g, 1, '#b8ff4d']]) {
          x.lineWidth = l; x.globalAlpha = a; x.strokeStyle = c;
          x.beginPath(); x.arc(m - d, m - 1, R, Math.PI, TAU); x.stroke();
          x.beginPath(); x.arc(m + d, m + 1, R, 0, Math.PI); x.stroke();
        }
        x.globalAlpha = 1;
      },
    },
    {
      epigrafe: 'Lo que ves vos: un número entre los puntos',
      armar(el) { el.append(pintarIshihara(T)); },
    },
  ];

  // Oscurece todo menos un círculo de luz
  function luz(x, w, h, px, py, R, fuerza) {
    const g = x.createRadialGradient(px, py, R * 0.25, px, py, R);
    g.addColorStop(0, 'rgba(13,3,2,0)');
    g.addColorStop(0.55, `rgba(13,3,2,${fuerza * 0.45})`);
    g.addColorStop(1, `rgba(13,3,2,${fuerza})`);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }

  /* ---------- El ocular sigue al texto, con un parpadeo en cada cambio ---------- */
  const ocular = $('#ocular'), epigrafe = $('#epigrafe'), items = $$('#lista li');
  let actual = -1, pedido = -1, reloj = 0;
  function mostrar(i) {
    const v = VISTAS[i];
    if (!v.el) {
      v.el = document.createElement('div');
      v.el.className = 'vista';
      ocular.prepend(v.el);
      v.armar(v.el);
    }
    VISTAS[actual]?.el.classList.remove('activa');
    actual = i;
    v.el.classList.add('activa');
    v.cuadro?.(quieto ? 1 : performance.now() / 1000);
    epigrafe.textContent = v.epigrafe;
  }
  function elegir(i) {
    if (i === pedido) return;
    pedido = i;
    items.forEach((li, n) => li.classList.toggle('activo', n === i));
    if (actual < 0 || quieto) return mostrar(i);
    ocular.classList.add('cerrado');
    clearTimeout(reloj);
    reloj = setTimeout(() => { mostrar(pedido); requestAnimationFrame(() => ocular.classList.remove('cerrado')); }, 210);
  }
  const angosto = matchMedia('(max-width: 680px)');
  function seguir() {
    const linea = innerHeight * (angosto.matches ? 0.68 : 0.5);
    let mejor = 0, dist = Infinity;
    items.forEach((li, i) => {
      const b = li.getBoundingClientRect(), d = Math.abs((b.top + b.bottom) / 2 - linea);
      if (d < dist) { dist = d; mejor = i; }
    });
    elegir(mejor);
  }
  addEventListener('scroll', seguir, { passive: true });
  addEventListener('resize', seguir);
  seguir();

  $$('[data-lente]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-lente]').forEach((o) => o.setAttribute('aria-pressed', o === b));
    if (pedido === 1 && actual === 1) VISTAS[1].el.classList.toggle('uno', b.dataset.lente === '1');
  }));

  /* ---------- Retina grande, con la luz en el cursor ---------- */
  const fondo = $('#fondo'), fx = fondo.getContext('2d');
  let retina, mira = null, px = 0.5, py = 0.5;
  function medir() {
    const b = fondo.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(b.width * k), h = Math.round(b.height * k);
    if (!w || (retina && Math.abs(fondo.width - w) < 2 && Math.abs(fondo.height - h) < 90)) return;
    fondo.width = w; fondo.height = h;
    const ancha = w > h * 1.2;
    const u = ancha ? Math.min(h * 0.44, w * 0.25) : w * 0.42;
    retina = pintarRetina(w, h, ancha ? { x: w * 0.72, y: h * 0.4 } : { x: w * 0.7, y: h * 0.46 }, ancha ? { x: w * 0.72 - u * 1.05, y: h * 0.45 } : { x: w * 0.7 - u * 0.95, y: h * 0.52 }, u, 5);
    pintarFondo(1);
  }
  function pintarFondo(s) {
    const w = fondo.width, h = fondo.height, ancha = w > h * 1.2;
    const mx = mira ? mira[0] : (ancha ? 0.62 : 0.5) + 0.17 * Math.sin(s * 0.45), my = mira ? mira[1] : 0.42 + 0.13 * Math.sin(s * 0.7);
    px += (mx - px) * 0.09; py += (my - py) * 0.09;
    fx.drawImage(retina, 0, 0);
    luz(fx, w, h, px * w, py * h, Math.max(h * 0.62, w * 0.36), 0.86);
  }
  new ResizeObserver(medir).observe(fondo);
  fondo.parentElement.addEventListener('pointermove', (e) => {
    const b = fondo.getBoundingClientRect();
    mira = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height];
    if (quieto) { [px, py] = mira; pintarFondo(1); }
  });
  fondo.parentElement.addEventListener('pointerleave', () => { mira = null; });

  /* ---------- Un solo reloj; solo dibuja lo que está en pantalla ---------- */
  const visible = new Map();
  const ojeador = new IntersectionObserver((es) => es.forEach((e) => visible.set(e.target, e.isIntersecting)));
  ojeador.observe(ocular); ojeador.observe(fondo);
  if (!quieto) {
    const tic = (t) => {
      if (visible.get(ocular)) VISTAS[actual]?.cuadro?.(t / 1000);
      if (retina && visible.get(fondo)) pintarFondo(t / 1000);
      requestAnimationFrame(tic);
    };
    requestAnimationFrame(tic);
  }

  /* ---------- Línea de tiempo a escala ---------- */
  {
    const caja = $('#tiempo'), ini = 1980, fin = 2016, pct = (a) => ((a - ini) / (fin - ini)) * 100;
    $('.eje', caja).innerHTML = [1980, 1985, 1990, 1995, 2000, 2005, 2010].map((a) => `<i style="left:${pct(a)}%">${a}</i>`).join('');
    $('ul', caja).innerHTML = TRAYECTORIA.map((t, i) =>
      `<li style="--i:${i};--n:${pct(t.de)};--desde:${pct(t.de)}%;--largo:${pct(t.a) - pct(t.de)}"><b>${t.que}</b><span>${t.detalle}</span><em></em></li>`).join('');
    if (!quieto) {
      caja.classList.add('espera');
      const ver = new IntersectionObserver(([e]) => { if (e.isIntersecting) { caja.classList.remove('espera'); ver.disconnect(); } }, { threshold: 0.3 });
      ver.observe(caja);
    }
  }

  /* ---------- Turno ---------- */
  {
    $('#motivos').innerHTML = MOTIVOS.map(([m], i) => `<label><input type="radio" name="motivo" id="motivo-${i}" value="${i}"${i ? '' : ' checked'}>${m}</label>`).join('');
    const datos = [['Dirección', CONSULTORIO.direccion], ['Horarios', CONSULTORIO.horarios]];
    for (const [k, v] of datos) if (v) {
      const d = document.createElement('div'), t = document.createElement('dt'), c = document.createElement('dd');
      t.textContent = k; c.textContent = v; d.append(t, c); $('#datos').append(d);
    }
    if (CONSULTORIO.matricula) $('#mat').textContent = `. ${CONSULTORIO.matricula}`;
    $('#form').hidden = !CONSULTORIO.whatsapp;
    $('#copiar').addEventListener('click', async (e) => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText('1144287000'); b.textContent = 'Copiado'; } catch { b.textContent = 'No se pudo copiar'; }
      setTimeout(() => { b.textContent = 'Copiar número'; }, 2000);
    });
    const armar = () => {
      const n = $('#nombre').value.trim(), m = MOTIVOS[$('#motivos :checked').value][1];
      const texto = `Hola, ${n ? `soy ${n} y ` : ''}quiero pedir un turno con el Dr. Tur Llacer ${m}. ¿Qué días hay?`;
      $('#mensaje').textContent = texto;
      $('#enviar').href = `https://wa.me/${CONSULTORIO.whatsapp}?text=${encodeURIComponent(texto)}`;
    };
    $('#form').addEventListener('input', armar);
    $('#form').addEventListener('submit', (e) => e.preventDefault());
    armar();
  }
})();
