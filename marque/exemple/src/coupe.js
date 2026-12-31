function decouper(planche, morceaux) {
  const trait = 0.3; // épaisseur de la lame, en cm
  let reste = planche;
  const coupes = [];
  for (const longueur of morceaux) {
    if (reste < longueur + trait) continue;
    reste -= longueur + trait;
    coupes.push({ longueur, reste });
  }
  return coupes;
}

const resultat = decouper(240, [80, 74, 60, 45]);
console.log(resultat.length, 'morceaux');
