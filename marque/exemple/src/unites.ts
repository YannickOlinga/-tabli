export type Unite = 'mm' | 'cm' | 'm';

const EN_MM: Record<Unite, number> = { mm: 1, cm: 10, m: 1000 };

/** Convertit une longueur d'une unité vers une autre. */
export function convertir(valeur: number, de: Unite, vers: Unite): number {
  return (valeur * EN_MM[de]) / EN_MM[vers];
}
