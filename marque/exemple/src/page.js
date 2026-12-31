const curseur = document.querySelector('#curseur');
const regle = document.querySelector('#regle');
const valeur = document.querySelector('#valeur');

function dessiner() {
  regle.style.width = `${curseur.value * 24}px`;
  valeur.textContent = `${curseur.value} cm`;
}

curseur.addEventListener('input', dessiner);
dessiner();
