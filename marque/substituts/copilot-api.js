// Substitut écrit pour Établi. Le module @vscode/copilot-api est réservé par GitHub à ses produits
// et ne peut pas être redistribué. Établi n'inclut pas GitHub Copilot : tout appel échoue clairement.
const refus = () => { throw new Error('GitHub Copilot is not included in Etabli.'); };
export const RequestType = new Proxy({}, { get: (_cible, nom) => nom });
export class CAPIClient {
	constructor() { return new Proxy(this, { get: (cible, nom) => (nom in cible || nom === 'then' ? cible[nom] : refus) }); }
}
