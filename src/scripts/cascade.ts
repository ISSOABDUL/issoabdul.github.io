/**
 * Apparition en cascade : les enfants `.cascade-el` d'un conteneur `.cascade` apparaissent
 * l'un après l'autre, une seule fois, quand le conteneur arrive à l'écran.
 *
 * Utilisé pour les pastilles des compétences et les lignes des visuels d'études de cas.
 * Sans JavaScript, sans IntersectionObserver ou avec « réduire les animations » :
 * la classe `pret` n'est jamais posée, donc tout reste simplement visible.
 */
export function animerCascades(): void {
  const conteneurs = document.querySelectorAll<HTMLElement>('.cascade');
  const animationsAutorisees = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (conteneurs.length === 0 || !animationsAutorisees || !('IntersectionObserver' in window)) return;

  const observateur = new IntersectionObserver(
    (entrees, obs) => {
      for (const entree of entrees) {
        if (!entree.isIntersecting) continue;
        entree.target.classList.add('visible');
        obs.unobserve(entree.target); // Une seule fois : pas de réapparition en remontant.
      }
    },
    // Déclenchement quand le conteneur dépasse le bas de l'écran de 15 % de sa hauteur.
    { rootMargin: '0px 0px -15% 0px' },
  );

  for (const conteneur of conteneurs) {
    conteneur.classList.add('pret');
    observateur.observe(conteneur);
  }
}
