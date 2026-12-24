let etat = { mode: null, etape: 0, data: {} };
function addMsg(t, c) { const ch = document.getElementById('chat'), d = document.createElement('div'); d.className = 'msg ' + c; d.innerHTML = t; ch.appendChild(d); ch.scrollTop = ch.scrollHeight; }
function poser(t) { document.getElementById('prompt').value = t; envoyer(); }
function getNums(s) { const m = s.replace(/,/g, '.').match(/\d+(\.\d+)?/g); return m ? m.map(Number) : new Array(); }
function resetEtat() { etat = { mode: null, etape: 0, data: {} }; }
function lireFc28(v) { return (v !== null && v >= 10 && v <= 80) ? v : null; }
function lireFe(v) { return (v !== null && v >= 200 && v <= 600) ? v : null; }

function mkTable(titre, lignes, demo) {
  let h = '<div class="note-calcul"><strong>' + titre + '</strong><table>';
  for (let i = 0; i < lignes.length; i += 2) h += '<tr><td>' + lignes.at(i) + '</td><td><strong>' + lignes.at(i + 1) + '</strong></td></tr>';
  h += '</table>';
  if (demo && demo.length > 0) {
    h += '<div class="demo-box"><strong>&#128221; Formules & Detail des Calculs (BAEL 91) :</strong><ol>';
    for (let j = 0; j < demo.length; j++) h += '<li>' + demo.at(j) + '</li>';
    h += '</ol></div>';
  }
  return h + '<button class="btn-print" onclick="window.print()">&#128424; Imprimer / PDF</button></div><br><small style="color:#00e676;">Quel autre element veux-tu etudier ? (Poutre, Poteau, Semelle, Dalle ou Beton)</small>';
}

function choisirBarres(As, minB) {
  const ds = new Array(10, 12, 14, 16, 20), ss = new Array(0.785, 1.131, 1.539, 2.011, 3.142);
  let res = new Array();
  for (let i = 0; i < ds.length; i++) {
    const n = Math.max(minB, Math.ceil(As / ss.at(i)));
    if (n <= 12) res.push(n + ' HA' + ds.at(i) + ' (' + (n * ss.at(i)).toFixed(2) + ' cm&sup2;)');
  }
  return res.slice(0, 2).join(' ou ');
}

function suiteCaquot(st_calc, L_m) {
  const cq = new Array(7, 8, 9, 10, 11, 13, 16, 20, 25, 35, 40);
  let idx0 = 0;
  for (let i = 0; i < cq.length; i++) { if (cq.at(i) <= st_calc) idx0 = i; }
  const st0 = cq.at(idx0), rep = Math.max(1, Math.round(L_m / 2));
  let seq = new Array('1er cadre a ' + (st0 / 2) + ' cm du nu');
  for (let j = idx0; j < cq.length; j++) seq.push(rep + '&times;' + cq.at(j) + 'cm');
  return 'st0 = ' + st0 + ' cm (' + seq.join(' ; ') + ')';
}
function dialoguer(q) {
  const txt = q.toLowerCase().trim();
  if (txt === 'annuler' || txt === 'stop' || txt === 'menu' || txt === 'recommencer') { resetEtat(); return "On reprend a zero ! Que veux-tu calculer ? (<strong>Poutre</strong>, <strong>Poteau</strong>, <strong>Semelle</strong>, <strong>Dalle</strong> ou <strong>Beton</strong>)"; }
  if (!etat.mode) {
    if (txt.includes('poutre')) { etat = { mode: 'poutre', etape: 1, data: {} }; return "Etude d'une <strong>Poutre BAEL 91</strong>.<br>1. Resistance du beton <strong>fc28</strong> en MPa (ex: <strong>25</strong>) :"; }
    if (txt.includes('poteau')) { etat = { mode: 'poteau', etape: 1, data: {} }; return "Etude d'un <strong>Poteau BAEL B.8</strong>.<br>1. Resistance du beton <strong>fc28</strong> en MPa (ex: <strong>25</strong>) :"; }
    if (txt.includes('semelle') || txt.includes('fondation')) { etat = { mode: 'semelle', etape: 1, data: {} }; return "Etude d'une <strong>Semelle Isolee (Bielles)</strong>.<br>1. Limite elastique de l'acier <strong>fe</strong> en MPa (ex: <strong>500</strong> ou <strong>400</strong>) :"; }
    if (txt.includes('dalle')) { etat = { mode: 'dalle', etape: 1, data: {} }; return "Etude d'une <strong>Dalle Pleine BAEL</strong>.<br>1. Donne les <strong>deux portees Lx et Ly</strong> (en metres, ex: 4 x 5) :"; }
    if (txt.includes('beton') || txt.includes('b�ton') || txt.includes('devis')) { etat = { mode: 'beton', etape: 1, data: {} }; return "<strong>Devis Quantitatif Beton</strong>.<br>1. Quel <strong>dosage</strong> souhaites-tu (150, 250, 300, 350 ou 400 kg/m&sup3;) ?"; }
    return "Dis-moi quel ouvrage tu veux etudier : <strong>Poutre</strong>, <strong>Poteau</strong>, <strong>Semelle</strong>, <strong>Dalle</strong> ou <strong>Devis Beton</strong>.";
  }
  const nums = getNums(txt), val = nums.length > 0 ? nums.at(0) : null;

  if (etat.mode === 'poutre') {
    if (etat.etape === 1) { const fc = lireFc28(val); if (!fc) return 'Entre fc28 en MPa (ex: 25).'; etat.data.fc28 = fc; etat.etape = 2; return `Beton : <strong>fc28 = ${fc} MPa</strong>.<br>2. Limite elastique acier <strong>fe</strong> en MPa (ex: <strong>500</strong> ou <strong>400</strong>) :`; }
    if (etat.etape === 2) { const feV = lireFe(val); if (!feV) return 'Entre fe en MPa (ex: 400 ou 500).'; etat.data.fe = feV; etat.etape = 3; return `Acier : <strong>FeE${feV}</strong>.<br>3. Portee <strong>L</strong> de la poutre (en metres) ?`; }
    if (etat.etape === 3) { if (!val) return "Entre L en metres (ex: 5)."; etat.data.L = val; etat.etape = 4; return `L = <strong>${val} m</strong>.<br>4. Type de travee :<br>. <strong>1</strong> : Isostatique<br>. <strong>2</strong> : Continue`; }
    if (etat.etape === 4) { etat.data.cont = (val === 2 || txt.includes('continu')); etat.etape = 5; return `Type : <strong>${etat.data.cont ? 'Continue' : 'Isostatique'}</strong>.<br>5. Section <strong>b &times; h</strong> en cm (ex: <strong>25 x 50</strong>) ? <em>(Ou 'auto')</em>`; }
    if (etat.etape === 5) {
      if (txt.includes('auto')) { const ha = Math.max(25, Math.ceil(((etat.data.L / (etat.data.cont ? 14 : 10)) * 100) / 5) * 5); etat.data.b = Math.max(20, Math.ceil((0.4 * ha) / 5) * 5); etat.data.h = ha; etat.data.ms = "Predimensionnee"; }
      else if (nums.length >= 2) { etat.data.b = Math.min(nums.at(0), nums.at(1)); etat.data.h = Math.max(nums.at(0), nums.at(1)); etat.data.ms = "Imposee"; }
      else return "Entre <strong>b et h en cm</strong> (ex: 25 x 50) ou <strong>auto</strong>.";
      etat.etape = 6; return `Section (${etat.data.ms}) : <strong>${etat.data.b} &times; ${etat.data.h} cm</strong>.<br>6. Hauteur utile <strong>d</strong> (et <strong>d'</strong>) :<br>. <strong>1</strong> : Saisir d (et d') directement<br>. <strong>2</strong> : Calculer via enrobage c (d = h - c)<br>. <strong>3</strong> : Forfaitaire (d = 0.9&middot;h)`;
    }
    if (etat.etape === 6) {
      const h = etat.data.h;
      if (val === 3 || txt.includes('0.9')) { etat.data.d = 0.9 * h; etat.data.dp = 0.1 * h; etat.data.mD = "Forfaitaire (d=0.9h)"; etat.etape = 7; return `d = <strong>${etat.data.d.toFixed(1)} cm</strong> | d' = <strong>${etat.data.dp.toFixed(1)} cm</strong>.<br>7. Charge permanente <strong>G</strong> (en kN/m) :`; }
      if (val === 2 || txt.includes('enrobage')) { etat.etape = 62; return "Entre l'<strong>enrobage c</strong> en cm (ex: <strong>3</strong>) :"; }
      if (val === 1 || txt.includes('saisir')) { etat.etape = 61; return `Entre <strong>d</strong> (et <strong>d'</strong> optionnel) en cm (ex: <strong>45</strong> ou <strong>45 x 4</strong>) :`; }
      return "Choisis <strong>1</strong>, <strong>2</strong> ou <strong>3</strong>.";
    }
    if (etat.etape === 61) { const h = etat.data.h; if (!val || val >= h) return `Entre d < ${h} cm.`; etat.data.d = val; etat.data.dp = nums.length >= 2 ? nums.at(1) : (h - val); etat.data.mD = "Imposee"; etat.etape = 7; return `d = <strong>${etat.data.d.toFixed(1)} cm</strong> | d' = <strong>${etat.data.dp.toFixed(1)} cm</strong>.<br>7. Charge permanente <strong>G</strong> (en kN/m) :`; }
    if (etat.etape === 62) { const h = etat.data.h; if (val === null || val <= 0 || val >= h / 2) return "Entre un enrobage c valide (ex: 3)."; etat.data.d = h - val; etat.data.dp = val; etat.data.mD = "Enrobage c=" + val + "cm (d=h-c)"; etat.etape = 7; return `Enrobage c = <strong>${val} cm</strong> ? d = <strong>${etat.data.d.toFixed(1)} cm</strong> | d' = <strong>${etat.data.dp.toFixed(1)} cm</strong>.<br>7. Charge permanente <strong>G</strong> (en kN/m) :`; }
    if (etat.etape === 7) { if (val === null) return "Entre G en kN/m."; etat.data.G = val; etat.etape = 8; return `G = <strong>${val} kN/m</strong>.<br>8. Charge d'exploitation <strong>Q</strong> (en kN/m) :`; }
    if (etat.etape === 8) { if (val === null) return "Entre Q en kN/m."; etat.data.Q = val; etat.etape = 9; return `Q = <strong>${val} kN/m</strong>.<br>9. Etat de fissuration :<br>. <strong>1</strong> : Peu prejudiciable<br>. <strong>2</strong> : Prejudiciable<br>. <strong>3</strong> : Tres prejudiciable`; }
    if (etat.etape === 9) {
      let tf = val === 3 ? 3 : (val === 2 ? 2 : 1);
      const lf = tf === 3 ? 'Tres prejudiciable' : (tf === 2 ? 'Prejudiciable' : 'Peu prejudiciable');
      const { fc28, fe, L, cont, b, h, ms, d, dp, mD, G, Q } = etat.data; resetEtat();
      const fbu = (0.85 * fc28) / 1.5, ft28 = 0.6 + 0.06 * fc28, fed = fe / 1.15;
      const coefC = cont ? 0.85 : 1.0; const qu = 1.35 * G + 1.5 * Q, Mu = coefC * (qu * L * L) / 8, dm = d / 100, dpm = dp / 100, bm = b / 100;
      const mu = (Mu / 1000) / (bm * dm * dm * fbu), mu_lu = fe === 400 ? 0.392 : 0.372;
      let As = 0, Asc_p = 0, infoC = "Non requis (&mu;bu &le; &mu;lu=" + mu_lu + ")";
      if (mu <= mu_lu) { const z = dm * (1 - 0.4 * 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu)))); As = ((Mu / 1000) / (z * fed)) * 10000; }
      else { const Mu_lu = mu_lu * bm * dm * dm * fbu, z_lu = dm * (1 - 0.4 * 1.25 * (1 - Math.sqrt(1 - 2 * mu_lu))); Asc_p = ((Mu / 1000 - Mu_lu) / ((dm - dpm) * fed)) * 10000; As = ((Mu_lu / (z_lu * fed) + (Mu / 1000 - Mu_lu) / ((dm - dpm) * fed)) * 10000); infoC = "Requis (&mu;bu > &mu;lu) ? Asc = " + Asc_p.toFixed(2) + " cm&sup2; (" + choisirBarres(Asc_p, 2) + ")"; }
      const As_elu = As; const As_min = 0.23 * b * d * (ft28 / fe), As_max = 0.04 * b * h; As = Math.max(As, As_min);
      let b_recP = b, h_recP = h;
      while (h_recP < 200) {
        const d_r = (0.9 * h_recP) / 100, b_r = b_recP / 100;
        const mu_r = (Mu / 1000) / (b_r * d_r * d_r * fbu);
        const z_r = d_r * (1 - 0.4 * 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * Math.min(mu_r, mu_lu)))));
        const As_r = ((Mu / 1000) / (z_r * fed)) * 10000;
        if (mu_r <= mu_lu && As_r <= 0.04 * b_recP * h_recP) break;
        h_recP += 5;
        if (b_recP < Math.floor(0.35 * h_recP)) b_recP += 5;
      }
      const msgRecP = ' (Recommande : au moins ' + b_recP + ' &times; ' + h_recP + ' cm)';
      let sig_s = Math.min((2/3)*fe, 110 * Math.sqrt(1.6 * ft28));
      if (tf >= 2) { if (tf === 3) sig_s *= 0.8; As = Math.max(As, ((coefC * ((G + Q) * L * L) / 8) / 1000 / (0.88 * dm * sig_s)) * 10000); }
      const Vu = (qu * L) / 2, tau = (Vu / 1000) / (bm * dm), st = Math.min(0.9 * d, 40, Math.floor((0.566 * fe * 0.9 * dm) / (bm * Math.max(0.1, tau - 0.3 * ft28) * 100)));
      const demo = new Array(
        '<strong>Materiaux :</strong> Formules : <em>fbu = 0,85&middot;fc28/1,5</em> ; <em>ft28 = 0,6 + 0,06&middot;fc28</em> ; <em>fed = fe/1,15</em> &rarr; fbu = ' + fbu.toFixed(2) + ' MPa, ft28 = ' + ft28.toFixed(2) + ' MPa, fed = ' + fed.toFixed(2) + ' MPa.',
        '<strong>ELU :</strong> Formules : <em>qu = 1,35&middot;G + 1,5&middot;Q</em> ; <em>Mu = qu&middot;L&sup2;/8</em> &rarr; qu = ' + qu.toFixed(2) + ' kN/m ; Mu = <strong>' + Mu.toFixed(2) + ' kN&middot;m</strong>.',
        '<strong>Flexion :</strong> Formules : <em>&mu;bu = Mu/(b&middot;d&sup2;&middot;fbu)</em> ; <em>As,min = 0,23&middot;b&middot;d&middot;(ft28/fe)</em> &rarr; &mu;bu = ' + mu.toFixed(3) + ' ; As,min = ' + As_min.toFixed(2) + ' cm&sup2; &rarr; Retenu : <strong>' + As.toFixed(2) + ' cm&sup2;</strong>.',
        '<strong>Comparaison & Choix final (Amin &le; As &le; Amax) :</strong> ' + (As > As_max ? '?? ALERTE : As (' + As.toFixed(2) + ' cm&sup2;) > As,max (' + As_max.toFixed(2) + ' cm&sup2;) &rarr; Augmenter section b &times; h' + msgRecP + ' !' : (As_elu < As_min ? 'As,ELU < As,min (' + As_min.toFixed(2) + ' cm&sup2;) &le; As,max &rarr; Retenu As,min &rarr; Choix : ' + choisirBarres(As, 2) : 'As,min (' + As_min.toFixed(2) + ' cm&sup2;) &le; As (' + As.toFixed(2) + ' cm&sup2;) &le; As,max (' + As_max.toFixed(2) + ' cm&sup2;) &rarr; OK &rarr; Choix : ' + choisirBarres(As, 2))),
        '<strong>Tranchant :</strong> Formules : <em>Vu = qu&middot;L/2</em> ; <em>&tau;u = Vu/(b&middot;d)</em> &rarr; Vu = ' + Vu.toFixed(2) + ' kN ; &tau;u = ' + tau.toFixed(2) + ' MPa &rarr; ' + suiteCaquot(st, L)
      );
      return mkTable('Note de Calcul Poutre BAEL 91 (fc28=' + fc28 + ', FeE' + fe + ')', new Array('Config', (cont ? 'Continue' : 'Isostatique') + ' &times; L=' + L + 'm &times; Fiss. ' + lf, 'Section (' + ms + ')', b + ' &times; ' + h + ' cm', 'Hauteurs d / d\'', 'd=' + d.toFixed(1) + 'cm | d\'=' + dp.toFixed(1) + 'cm (' + mD + ')', 'ELU / Moment', qu.toFixed(2) + ' kN/m | Mu=' + Mu.toFixed(2) + ' kN&middot;m (&mu;bu=' + mu.toFixed(3) + ')', 'Acier tendu As', As.toFixed(2) + ' cm&sup2; (Max: ' + As_max.toFixed(1) + 'cm&sup2;) ' + (As <= As_max ? '? ' + choisirBarres(As, 2) : '?? > As,max !'), 'Acier comprime', infoC, 'Cadres HA6', suiteCaquot(st, L)), demo);
    }
  }
  if (etat.mode === 'poteau') {
    if (etat.etape === 1) { const fc = lireFc28(val); if (!fc) return 'Entre fc28 en MPa (ex: 25).'; etat.data.fc28 = fc; etat.etape = 2; return `Beton : <strong>fc28 = ${fc} MPa</strong>.<br>2. Limite elastique acier <strong>fe</strong> en MPa (ex: <strong>500</strong> ou <strong>400</strong>) :`; }
    if (etat.etape === 2) { const feV = lireFe(val); if (!feV) return 'Entre fe en MPa (ex: 400 ou 500).'; etat.data.fe = feV; etat.etape = 3; return `Acier : <strong>FeE${feV}</strong>.<br>3. Hauteur libre <strong>H</strong> du poteau (en metres) ?`; }
    if (etat.etape === 3) { if (!val) return "Entre H en metres (ex: 3)."; etat.data.H = val; etat.etape = 4; return `H = <strong>${val} m</strong>.<br>4. Condition d'appui :<br>. <strong>1</strong> : Encastre (lf = 0.7�H)<br>. <strong>2</strong> : Articule (lf = H)`; }
    if (etat.etape === 4) { etat.data.enc = (val === 1 || txt.includes('encast')); etat.etape = 5; return `Appui : <strong>${etat.data.enc ? 'Encastre' : 'Articule'}</strong>.<br>5. Dimensions section <strong>a &times; b</strong> en cm (ex: <strong>25 x 40</strong> ou <strong>30 x 30</strong>) ?`; }
    if (etat.etape === 5) {
      if (nums.length < 2) return "Donne les 2 dimensions <strong>a et b en cm</strong> (ex: 25 x 40).";
      etat.data.a = Math.min(nums.at(0), nums.at(1)); etat.data.b = Math.max(nums.at(0), nums.at(1));
      etat.data.forme = (etat.data.a === etat.data.b) ? "Poteau Carre" : "Poteau Rectangulaire";
      etat.etape = 6; return `Forme deduite : <strong>${etat.data.forme} (${etat.data.a} &times; ${etat.data.b} cm)</strong>.<br>6. Charge ultime <strong>Nu</strong> (en kN) ?`;
    }
    if (etat.etape === 6) {
      if (val === null) return "Entre Nu en kN (ex: 450).";
      const { fc28, fe, H, enc, a, b, forme } = etat.data, Nu = val; resetEtat();
      const fed = fe / 1.15, fbc = fc28 / 1.35, lf = (enc ? 0.7 : 1.0) * H, Nu_MN = Nu / 1000;
      const lam = (lf * 3.464) / (a / 100);
      const alpha = lam <= 50 ? 0.85 / (1 + 0.2 * Math.pow(lam / 35, 2)) : 0.6 * Math.pow(50 / lam, 2);
      const Br = (a / 100 - 0.02) * (b / 100 - 0.02);
      const Asc_theo = ((Nu_MN / alpha - Br * fbc) / fed) * 10000;
      const Asc_min = Math.max(4 * (2 * (a + b) / 100), 0.002 * a * b), Asc_max = 0.05 * a * b;
      const Asc_final = Math.max(Asc_theo, Asc_min);
      let a_rec = a, b_rec = b;
      while (a_rec < 150) {
        const l_r = (lf * 3.464) / (a_rec / 100);
        const al_r = l_r <= 50 ? 0.85 / (1 + 0.2 * Math.pow(l_r / 35, 2)) : 0.6 * Math.pow(50 / l_r, 2);
        const Br_r = (a_rec / 100 - 0.02) * (b_rec / 100 - 0.02);
        const Asc_r = ((Nu_MN / al_r - Br_r * fbc) / fed) * 10000;
        if (Asc_r <= 0.05 * a_rec * b_rec && l_r <= 70) break;
        a_rec += 5; b_rec += 5;
      }
      const msgRec = ' (Recommande : au moins ' + a_rec + ' &times; ' + b_rec + ' cm)';
      const verif = Asc_final <= Asc_max ? 'OK (? Asc,max=' + Asc_max.toFixed(1) + 'cm&sup2;)' : '?? Section insuffisante' + msgRec + ' !';
      const demo = new Array(
        '<strong>Materiaux :</strong> Formules : <em>fbc = fc28/(0,9�?b)</em> ; <em>fed = fe/?s</em> ? fbc = ' + fbc.toFixed(2) + ' MPa ; fed = ' + fed.toFixed(2) + ' MPa.',
        '<strong>Flambement :</strong> Formules : <em>lf = k�H</em> ; <em>? = (lf�?12)/a</em> ; <em>? = 0,85/[1 + 0,2�(?/35)�]</em> ? lf = ' + lf.toFixed(2) + ' m ; ? = ' + lam.toFixed(1) + ' ; ? = ' + alpha.toFixed(3) + '.',
        '<strong>Section reduite :</strong> Formule : <em>Br = (a - 0,02)�(b - 0,02)</em> ? Br = ' + Br.toFixed(4) + ' m&sup3;.',
        '<strong>Comparaison & Choix final (Asc,min ? Asc ? Asc,max) :</strong> ' + (Asc_final > Asc_max ? '?? ALERTE : Asc (' + Asc_final.toFixed(2) + ' cm&sup2;) > Asc,max (' + Asc_max.toFixed(2) + ' cm&sup2;) &rarr; Augmenter section a &times; b' + msgRec + ' !' : 'Asc,min (' + Asc_min.toFixed(2) + ' cm&sup2;) &rarr; Asc (' + Asc_final.toFixed(2) + ' cm&sup2;) &rarr; Asc,max (' + Asc_max.toFixed(2) + ' cm&sup2;) &rarr; OK &rarr; Choix : ' + choisirBarres(Asc_final, 4)),
        '<strong>Aciers Asc :</strong> Formules : <em>Asc = (Nu/? - Br�fbc)/fed</em> ; <em>Asc,min = max(4�u ; 0,2%�B)</em> ; <em>Asc,max = 0,05�a�b</em> = ' + Asc_max.toFixed(2) + ' cm&sup2; ; <em>Asc,max = 5%�B</em> = ' + Asc_max.toFixed(1) + ' cm&sup2; ? Asc,theo = ' + Asc_theo.toFixed(2) + ' cm&sup2; ; Retenu : <strong>' + Asc_final.toFixed(2) + ' cm&sup2;</strong>.'
      );
      return mkTable('Note de Calcul ' + forme + ' BAEL B.8 (fc28=' + fc28 + ', FeE' + fe + ')', new Array(
        'Geometrie deduite', forme + ' : ' + a + ' &times; ' + b + ' cm (Br=' + (Br*10000).toFixed(0) + 'cm&sup2;)',
        'Flambement / ? / ?', 'lf=' + lf.toFixed(2) + 'm | ?=' + lam.toFixed(1) + ' | ?=' + alpha.toFixed(3),
        'Effort ultime Nu', Nu + ' kN (' + Nu_MN.toFixed(3) + ' MN)',
        'Acier longitudinal Asc', Asc_final.toFixed(2) + ' cm&sup2; ? ' + choisirBarres(Asc_final, 4), 'Acier max (5% B)', Asc_max.toFixed(2) + ' cm&sup2; ' + (Asc_final <= Asc_max ? '(OK : Asc ? Asc,max)' : '?? Depasse Asc,max !'),
        'Ferraillage propose', choisirBarres(Asc_final, 4) + ' + Cadres HA6 (e=15cm)'
      ), demo);
    }
  }
  if (etat.mode === 'semelle') {
    if (etat.etape === 1) { const feV = lireFe(val); if (!feV) return 'Entre fe en MPa (ex: 400 ou 500).'; etat.data.fe = feV; etat.etape = 2; return `Acier : <strong>FeE${feV}</strong>.<br>2. Charge ultime <strong>Nu</strong> (en kN) ?`; }
    if (etat.etape === 2) { if (!val) return "Entre Nu en kN (ex: 450)."; etat.data.Nu = val; etat.etape = 3; return `Nu = <strong>${val} kN</strong>.<br>3. Dimensions <strong>a &times; b</strong> du poteau en cm (ex: <strong>25 x 40</strong>) ?`; }
    if (etat.etape === 3) {
      if (nums.length < 2) return "Entre <strong>a et b en cm</strong> (ex: 25 x 40).";
      etat.data.ap = Math.min(nums.at(0), nums.at(1)); etat.data.bp = Math.max(nums.at(0), nums.at(1)); etat.etape = 4;
      return `Poteau : <strong>${etat.data.ap} &times; ${etat.data.bp} cm</strong>.<br>4. Contrainte admissible du <strong>sol</strong> en MPa (ex: 0.2) ?`;
    }
    if (etat.etape === 4) {
      let sol = val || 0.20; if (sol > 5) sol = sol / 10;
      const { fe, Nu, ap, bp } = etat.data; resetEtat();
      const fed = fe / 1.15, formeSem = (ap === bp) ? "Semelle Carree" : "Semelle Rectangulaire (Homothetique)";
      const S_req = (Nu / 1400) / sol;
      const A_cm = Math.max(ap + 20, Math.ceil((Math.sqrt(S_req * (ap / bp)) * 100) / 5) * 5);
      const B_cm = Math.max(bp + 20, Math.ceil((A_cm * (bp / ap)) / 5) * 5);
      const d = Math.max(15, Math.ceil(((B_cm - bp) / 4) / 5) * 5), h = d + 5;
      const As_x = (((Nu / 1000) * (A_cm - ap)) / (8 * d * fed)) * 10000;
      const As_y = (((Nu / 1000) * (B_cm - bp)) / (8 * d * fed)) * 10000;
      const demoSem = new Array(
        '<strong>Contrainte acier :</strong> Formule : <em>fed = fe / ?s</em> = ' + fe + ' / 1,15 = <strong>' + fed.toFixed(2) + ' MPa</strong>.',
        '<strong>Surface portante :</strong> Formule : <em>S ? Nser / ?sol</em> (avec Nser ? Nu / 1,4) ? S ? ' + S_req.toFixed(2) + ' m&sup3;.',
        '<strong>Geometrie & Rigidite :</strong> Formules : <em>A/a = B/b</em> ; <em>d ? max[(A-a)/4 ; (B-b)/4]</em> ; <em>h = d + 5 cm</em> ? A=' + A_cm + 'cm, B=' + B_cm + 'cm, d=' + d + 'cm, h=' + h + 'cm.',
        '<strong>Bielles BAEL :</strong> Formules : <em>Ax = Nu�(A-a)/(8�d�fed)</em> ; <em>Ay = Nu�(B-b)/(8�d�fed)</em> ? Ax=' + As_x.toFixed(2) + 'cm&sup2;, Ay=' + As_y.toFixed(2) + 'cm&sup2;.'
      );
      return mkTable('Note de Calcul ' + formeSem + ' (FeE' + fe + ')', new Array('Geometrie', formeSem + ' (' + ap + '�' + bp + 'cm, ?sol=' + sol.toFixed(2) + 'MPa)', 'Plan (A &times; B)', A_cm + ' &times; ' + B_cm + ' cm', 'Hauteurs d / h', 'd=' + d + 'cm | h=' + h + 'cm', 'Nappe // A', As_x.toFixed(2) + ' cm&sup2; ? ' + choisirBarres(As_x, 4), 'Nappe // B', As_y.toFixed(2) + ' cm&sup2; ? ' + choisirBarres(As_y, 4)), demoSem);
    }
  }

  if (etat.mode === 'dalle') {
    if (etat.etape === 1) {
      if (nums.length < 2) return "Donne <strong>Lx et Ly</strong> en metres (ex: 4 x 5).";
      etat.data.Lx = Math.min(nums.at(0), nums.at(1)); etat.data.Ly = Math.max(nums.at(0), nums.at(1)); etat.etape = 2;
      return `Panneau : <strong>${etat.data.Lx} &times; ${etat.data.Ly} m</strong>.<br>2. Epaisseur <strong>h0</strong> en cm ? <em>(Ou 'auto')</em>`;
    }
    if (etat.etape === 2) {
      const { Lx, Ly } = etat.data; resetEtat();
      const al = Lx / Ly, deux = al >= 0.40, h_min = Math.max(12, Math.ceil((Lx / (deux ? 30 : 20)) * 100));
      const h0 = txt.includes('auto') ? h_min : (val || h_min);
      const demoDal = new Array('<strong>Rapport :</strong> Formule : <em>? = Lx / Ly</em> = ' + Lx + '/' + Ly + ' = <strong>' + al.toFixed(2) + '</strong>.', '<strong>Epaisseur min :</strong> Formule : <em>hmin = Lx / ' + (deux ? '30' : '20') + '</em> = <strong>' + h_min + ' cm</strong>.');
      return mkTable('Verification Dalle Pleine BAEL A.8 (' + Lx + '�' + Ly + 'm)', new Array('Rapport ?', al.toFixed(2) + (deux ? ' (2 sens)' : ' (1 sens)'), 'Epaisseur h0', h0 + ' cm ' + (h0 >= h_min ? '(OK ? ' + h_min + 'cm)' : '?? (< ' + h_min + 'cm)')), demoDal);
    }
  }

  if (etat.mode === 'beton') {
    if (etat.etape === 1) { const dos = (val === 150 || val === 250 || val === 300 || val === 400) ? val : 350; etat.data.dos = dos; etat.etape = 2; return `Dosage : <strong>${dos} kg/m&sup3;</strong>.<br>2. Dimensions <strong>L &times; l &times; h</strong> en m (ex: 5 x 4 x 0.15) ?`; }
    if (etat.etape === 2) {
      if (nums.length < 3) return "Donne 3 dimensions en m (ex: 5 x 4 x 0.15).";
      let L = nums.at(0), l = nums.at(1), h = nums.at(2); if (h > 2) h = h / 100;
      const dos = etat.data.dos; resetEtat();
      const v = L * l * h, vm = v * 1.05, sacsM3 = dos === 150 ? 3 : (dos === 250 ? 5 : (dos === 300 ? 6 : (dos === 400 ? 8 : 7)));
      const demoBet = new Array('<strong>Volume :</strong> Formule : <em>Vnet = L &times; l &times; h</em> = ' + v.toFixed(2) + ' m&sup3; ? <em>Vmaj = Vnet &times; 1,05</em> = ' + vm.toFixed(2) + ' m&sup3;.', '<strong>Quantites :</strong> Formules : <em>Ciment = Vmaj &times; ' + sacsM3 + ' sacs/m&sup3;</em> ; <em>Sable = Vmaj &times; 0,45</em> ; <em>Gravier = Vmaj &times; 0,85</em>.');
      return mkTable('Devis Quantitatif Beton (' + dos + ' kg/m&sup3;)', new Array('Volume (+5%)', vm.toFixed(2) + ' m&sup3;', 'Ciment', Math.ceil(vm * sacsM3) + ' sacs (50kg)', 'Sable / Gravier', (vm * 0.45).toFixed(2) + ' m&sup3; sable &times; ' + (vm * 0.85).toFixed(2) + ' m&sup3; gravier'), demoBet);
    }
  }
  return "Tape 'recommencer' pour revenir au menu.";
}

function envoyer() {
  const inp = document.getElementById('prompt'), q = inp.value.trim();
  if (!q) return; addMsg(q, 'user'); inp.value = '';
  setTimeout(function() { addMsg(dialoguer(q), 'bot'); }, 150);
}
