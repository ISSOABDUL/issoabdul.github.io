/**
 * Parallaxe à la souris dans l'en-tête : les motifs se décalent selon la position du pointeur,
 * chacun selon sa « profondeur » (variable CSS `--profondeur`, voir .parallaxe dans global.css).
 *
 * Le script ne fait qu'écrire `--px` et `--py` (de -1 à 1) sur la zone : le CSS fait le reste.
 * Ignoré sur écran tactile (pas de pointeur à suivre) et si le mouvement réduit est demandé.
 */
export function activerParallaxe(): void {
  const zone = document.querySelector<HTMLElement>('[data-parallaxe]');
  if (!zone) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let image = 0;
  zone.addEventListener('pointermove', (evenement) => {
    const cadre = zone.getBoundingClientRect();
    const x = ((evenement.clientX - cadre.left) / cadre.width) * 2 - 1;
    const y = ((evenement.clientY - cadre.top) / cadre.height) * 2 - 1;
    cancelAnimationFrame(image);
    image = requestAnimationFrame(() => {
      zone.style.setProperty('--px', x.toFixed(3));
      zone.style.setProperty('--py', y.toFixed(3));
    });
  });
  zone.addEventListener('pointerleave', () => {
    cancelAnimationFrame(image);
    zone.style.setProperty('--px', '0');
    zone.style.setProperty('--py', '0');
  });
}
