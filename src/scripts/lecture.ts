/**
 * Aides à la lecture d'une étude de cas :
 * - la barre de progression sous l'en-tête suit la lecture du texte (pas de toute la page) ;
 * - le sommaire collant allume la section en cours de lecture.
 */

/** Ligne de lecture, en part de la hauteur d'écran : un titre passé au-dessus est « en cours de lecture ». */
const LIGNE_DE_LECTURE = 0.35;

/** Barre de progression : `scaleX` de 0 (début du texte) à 1 (fin du texte). */
export function suivreProgression(): void {
  const barre = document.querySelector<HTMLElement>('[data-progression]');
  const texte = document.querySelector<HTMLElement>('[data-texte-etude]');
  if (!barre || !texte) return;

  let image = 0;
  const mettreAJour = (): void => {
    const cadre = texte.getBoundingClientRect();
    const parcouru = window.innerHeight * LIGNE_DE_LECTURE - cadre.top;
    const ratio = Math.min(1, Math.max(0, parcouru / cadre.height));
    barre.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };
  window.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(image);
      image = requestAnimationFrame(mettreAJour);
    },
    { passive: true },
  );
  window.addEventListener('resize', mettreAJour);
  mettreAJour();
}


/**
 * Sommaire : le lien de la section lue en ce moment reçoit `aria-current="true"`.
 * Calculé à chaque défilement (et non par IntersectionObserver) : un saut d'ancre ou un
 * défilement rapide peut faire passer un titre sans qu'il soit jamais « vu » par l'observateur.
 */
export function suivreSommaire(): void {
  const liens = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-sommaire] a'));
  if (liens.length === 0) return;

  const sections = liens
    .map((lien) => ({ lien, titre: document.getElementById(decodeURIComponent(lien.hash.slice(1))) }))
    .filter((section): section is { lien: HTMLAnchorElement; titre: HTMLElement } => section.titre !== null);
  if (sections.length === 0) return;

  let image = 0;
  const mettreAJour = (): void => {
    const enBasDePage =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    // Dernière section dont le titre est passé sous l'en-tête ; en bas de page, la dernière tout court.
    let active = sections[0];
    for (const section of sections) {
      if (section.titre.getBoundingClientRect().top <= window.innerHeight * LIGNE_DE_LECTURE) active = section;
    }
    if (enBasDePage && sections.at(-1)!.titre.getBoundingClientRect().top < window.innerHeight) {
      active = sections.at(-1)!;
    }
    for (const { lien } of sections) {
      if (lien === active.lien) lien.setAttribute('aria-current', 'true');
      else lien.removeAttribute('aria-current');
    }
  };
  window.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(image);
      image = requestAnimationFrame(mettreAJour);
    },
    { passive: true },
  );
  window.addEventListener('resize', mettreAJour);
  mettreAJour();
}
