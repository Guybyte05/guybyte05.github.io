function calculerBAEL(q) {
  const txt = q.toLowerCase();
  const m = txt.replace(/,/g, '.').match(/\d+(\.\d+)?/g);
  const nums = m ? m.map(Number) : new Array();

  if (txt.includes('poutre')) {
    if (nums.length >= 1) {
      const L = nums.at(0);
      const h_min = Math.ceil((L / 12) * 100 / 5) * 5;
      const b = Math.max(20, Math.ceil((0.4 * h_min) / 5) * 5);
      const d = (0.9 * h_min).toFixed(1);
      const As_min = (0.23 * b * parseFloat(d) * (2.1 / 500)).toFixed(2);

      let html = `<strong>Predimensionnement Poutre BAEL 91 (Portee L = ${L} m)</strong>
      <table>
        <tr><th>Parametre BAEL</th><th>Valeur</th></tr>
        <tr><td>Hauteur totale (h ≈ L/12)</td><td><strong>${h_min} cm</strong></td></tr>
        <tr><td>Largeur (b ≈ 0.4·h)</td><td><strong>${b} cm</strong></td></tr>
        <tr><td>Hauteur utile (d = 0.9·h)</td><td><strong>${d} cm</strong></td></tr>
        <tr><td>Section min acier (fe500)</td><td><strong>${As_min} cm²</strong></td></tr>
      </table>`;

      if (nums.length >= 2) {
        const qu = nums.at(1);
        const Mu = (qu * L * L) / 8;
        const fbu = (0.85 * 25) / 1.5;
        const d_m = parseFloat(d) / 100;
        const b_m = b / 100;
        const mu_bu = (Mu / 1000) / (b_m * d_m * d_m * fbu);
        const alpha = 1.25 * (1 - Math.sqrt(Math.max(0, 1 - 2 * mu_bu)));
        const z = d_m * (1 - 0.4 * alpha);
        const fed = 500 / 1.15;
        const As_cm2 = Math.max(parseFloat(As_min), ((Mu / 1000) / (z * fed)) * 10000).toFixed(2);
        const nbHA12 = Math.ceil(parseFloat(As_cm2) / 1.13);
        const nbHA14 = Math.ceil(parseFloat(As_cm2) / 1.54);

        html += `<br><strong>Ferraillage ELU (Charge qu = ${qu} kN/m, fc28=25 MPa) :</strong>
        <table>
          <tr><th>Calcul ELU</th><th>Resultat</th></tr>
          <tr><td>Moment ultime (Mu)</td><td><strong>${Mu.toFixed(2)} kN·m</strong></td></tr>
          <tr><td>Moment reduit (μbu)</td><td><strong>${mu_bu.toFixed(3)}</strong></td></tr>
          <tr><td>Section d'acier (As)</td><td><strong>${As_cm2} cm²</strong></td></tr>
          <tr><td>Armatures proposees</td><td><strong>${nbHA12} HA12</strong> ou <strong>${nbHA14} HA14</strong></td></tr>
        </table>`;
      }
      return html;
    }
    return "Precise la portee. Ex: Poutre BAEL portee 5m charge 25 kN/m";
  }

  if (txt.includes('poteau')) {
    if (nums.length >= 1) {
      const H = nums.at(0);
      const lf = 0.7 * H;
      const a_min = Math.max(20, Math.ceil(((lf * 3.464) / 35) * 100 / 5) * 5);
      let a = a_min;

      if (nums.length >= 2) {
        const Nu_kN = nums.at(1);
        const Nu_MN = Nu_kN / 1000;
        while (Math.pow(a/100 - 0.02, 2) * (25 / 1.35) * 0.7 < Nu_MN && a < 100) { a += 5; }
        const lambda = ((lf * 3.464) / (a / 100)).toFixed(1);
        const alpha = lambda <= 50 ? (0.85 / (1 + 0.2 * Math.pow(lambda / 35, 2))).toFixed(3) : "0.50";
        const Br = Math.pow(a / 100 - 0.02, 2);
        const Asc_theo = ((Nu_MN / parseFloat(alpha) - (Br * 25) / 1.35) * (1.15 / 500)) * 10000;
        const Asc_min = Math.max(4 * (a * 4 / 100), 0.002 * a * a);
        const Asc_final = Math.max(Asc_theo, Asc_min).toFixed(2);
        const nbHA12 = Math.max(4, Math.ceil(parseFloat(Asc_final) / 1.13));

        return `<strong>Dimensionnement Poteau BAEL (H = ${H} m, Nu = ${Nu_kN} kN)</strong>
        <table>
          <tr><th>Parametre BAEL</th><th>Valeur</th></tr>
          <tr><td>Longueur de flambement (lf)</td><td><strong>${lf.toFixed(2)} m</strong></td></tr>
          <tr><td>Section retenue (a × a)</td><td><strong>${a} × ${a} cm</strong></td></tr>
          <tr><td>Elancement (λ)</td><td><strong>${lambda}</strong></td></tr>
          <tr><td>Acier longitudinal (Asc)</td><td><strong>${Asc_final} cm²</strong></td></tr>
          <tr><td>Ferraillage</td><td><strong>${nbHA12} HA12</strong> + Cadres HA6 e=15cm</td></tr>
        </table>`;
      }
      return `<strong>Predimensionnement Poteau BAEL (H = ${H} m)</strong> : Section minimale <strong>${a_min} × ${a_min} cm</strong>.`;
    }
    return "Precise hauteur et charge. Ex: Poteau BAEL hauteur 3m charge 450 kN";
  }

  if (txt.includes('dalle') && (txt.includes('bael') || txt.includes('portee') || nums.length === 2)) {
    if (nums.length >= 2) {
      const Lx = Math.min(nums.at(0), nums.at(1));
      const Ly = Math.max(nums.at(0), nums.at(1));
      const alpha = (Lx / Ly).toFixed(2);
      const deuxSens = parseFloat(alpha) >= 0.40;
      const h0 = Math.max(12, Math.ceil((Lx / (deuxSens ? 30 : 20)) * 100));

      return `<strong>Predimensionnement Dalle Pleine BAEL (${Lx} m × ${Ly} m)</strong>
      <table>
        <tr><th>Critere BAEL</th><th>Resultat</th></tr>
        <tr><td>Rapport α = Lx / Ly</td><td><strong>${alpha}</strong></td></tr>
        <tr><td>Sens de portee</td><td><strong>${deuxSens ? '2 sens (α ≥ 0.40)' : '1 sens (α < 0.40)'}</strong></td></tr>
        <tr><td>Epaisseur minimale (h0)</td><td><strong>${h0} cm</strong></td></tr>
      </table>`;
    }
  }
  return null;
}