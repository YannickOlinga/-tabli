import { convertir } from './unites';

const planches = [
  { nom: 'plateau', longueur: 180 },
  { nom: 'pied', longueur: 74 },
  { nom: 'traverse', longueur: 120 },
];

for (const p of planches) {
  console.log(p.nom.padEnd(10), convertir(p.longueur, 'cm', 'm'), 'm');
}

const total = planches.reduce((somme, p) => somme + p.longueur, 0);
console.log('Total :', convertir(total, 'cm', 'm'), 'm');
