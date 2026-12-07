/**
 * Ancienneté dans le poste actuel, en mois entiers : « 1 an et 7 mois ».
 *
 * Calculée une première fois à la construction du site, puis recalculée
 * dans le navigateur : sans ça, le chiffre resterait figé à la date du dernier déploiement.
 */
export function anciennete(debut: string, maintenant: Date): string {
  const [annee, mois] = debut.split('-').map(Number);
  const totalMois = Math.max(0, (maintenant.getFullYear() - annee) * 12 + (maintenant.getMonth() + 1 - mois));
  const ans = Math.floor(totalMois / 12);
  const reste = totalMois % 12;

  const partieAns = ans === 0 ? '' : `${ans} an${ans > 1 ? 's' : ''}`;
  const partieMois = reste === 0 ? '' : `${reste} mois`;
  if (partieAns && partieMois) return `${partieAns} et ${partieMois}`;
  return partieAns || partieMois || "moins d'un mois";
}

/** Met à jour chaque élément `[data-debut]` de la page. */
export function actualiserAnciennetes(): void {
  const maintenant = new Date();
  document.querySelectorAll<HTMLElement>('[data-debut]').forEach((element) => {
    const debut = element.dataset.debut;
    if (debut) element.textContent = `En poste depuis ${anciennete(debut, maintenant)}`;
  });
}
