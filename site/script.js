{
  // Règle graduée : le repère avance avec la lecture, comme le curseur dans l'éditeur.
  const c = document.getElementById('regle'), x = c.getContext('2d');
  const dessiner = () => {
    const W = c.clientWidth, H = c.clientHeight, d = devicePixelRatio || 1;
    if (!W) return;
    c.width = W * d; c.height = H * d; x.scale(d, d);
    x.font = "11px 'Overpass Mono', monospace"; x.textBaseline = 'top';
    const pas = 9;
    for (let i = 0; i * pas < W; i++) {
      const dix = i % 10 === 0;
      x.fillStyle = dix ? '#a3c0bd' : '#3b6770';
      x.fillRect(i * pas, H - (dix ? 11 : i % 5 ? 4 : 7), 1, 12);
      if (dix && i) x.fillText(i, i * pas + 4, 3);
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    const col = Math.round((max > 0 ? Math.min(1, scrollY / max) : 0) * (W / pas - 5)), X = col * pas, l = x.measureText(col + 1).width + 10;
    x.fillStyle = '#f2ca45'; x.fillRect(X, 0, l, H - 7); x.beginPath(); x.moveTo(X, H - 8); x.lineTo(X, H); x.lineTo(X + 8, H - 7.5); x.fill();
    x.fillStyle = '#1c2208'; x.fillText(col + 1, X + 5, 3);
  };
  let prevu = false;
  const bientot = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; dessiner(); }); } };
  addEventListener('scroll', bientot, { passive: true }); addEventListener('resize', bientot);
  dessiner(); document.fonts?.ready.then(dessiner);

  // Tiroirs
  const l = [...document.querySelectorAll('.tiroirs button')], ecran = document.querySelector('.ecran img');
  const ouvrir = (b, focus) => {
    for (const y of l) { y.setAttribute('aria-selected', y === b); y.tabIndex = y === b ? 0 : -1; }
    ecran.src = `images/${b.dataset.image}.webp`; ecran.alt = b.dataset.alt; ecran.parentElement.setAttribute('aria-labelledby', b.id);
    if (focus) b.focus();
  };
  l.forEach((b, i) => {
    b.addEventListener('click', () => ouvrir(b));
    b.addEventListener('keydown', (e) => { const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); ouvrir(l[(i + s + l.length) % l.length], true); } });
  });
}
