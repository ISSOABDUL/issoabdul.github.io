/**
 * Rendu des schémas d'architecture (Mermaid) côté navigateur.
 *
 * Pourquoi côté navigateur et pas au build ? Le rendu au build exige un
 * navigateur headless (Playwright) dans la CI : lourd et fragile pour 3 schémas.
 * Compromis accepté : ~0,5 s de rendu à l'ouverture d'une étude de cas.
 *
 * Pourquoi un import dynamique ? Mermaid pèse plusieurs centaines de Ko :
 * il n'est téléchargé que sur les pages qui contiennent un schéma.
 */

// Astro produit <pre><code class="language-mermaid"> pour les blocs exclus de la coloration (cf. astro.config.mjs).
const SELECTEUR_BLOCS = 'pre > code.language-mermaid';

/** Lit une variable CSS du thème actif, pour que les schémas suivent le mode clair/sombre. */
function couleurTheme(nom: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(nom).trim();
}

/** Échelle minimale acceptée : en dessous, le texte du schéma tombe sous ~11 px. */
const ECHELLE_MINIMALE = 0.75;

/** Largeur utile pour le schéma : celle de la colonne de texte, moins le padding du cadre (2 × 24 px). */
function largeurDisponible(bloc: HTMLElement): number {
  const colonne = bloc.closest<HTMLElement>('.contenu') ?? document.body;
  return colonne.clientWidth - 48;
}

type Mermaid = (typeof import('mermaid'))['default'];

/**
 * Un schéma horizontal (LR) trop large serait réduit jusqu'à rendre son texte illisible.
 * Dans ce cas, on le redessine de haut en bas (TD) : plus haut, mais lu à taille réelle.
 */
async function rendreLisible(mermaid: Mermaid, id: string, source: string, largeur: number): Promise<string> {
  const { svg } = await mermaid.render(id, source);
  if (!/^\s*flowchart\s+LR/.test(source)) return svg;

  const largeurNaturelle = Number(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+)/.exec(svg)?.[1] ?? 0);
  if (largeurNaturelle === 0 || largeur / largeurNaturelle >= ECHELLE_MINIMALE) return svg;

  const vertical = source.replace(/^(\s*flowchart\s+)LR/, '$1TD');
  return (await mermaid.render(`${id}-vertical`, vertical)).svg;
}

/**
 * Dernier recours, si même la version verticale est trop large (petit téléphone) :
 * le schéma garde une taille lisible et son cadre défile horizontalement.
 */
function garantirLisibilite(conteneur: HTMLElement, largeur: number): void {
  const svg = conteneur.querySelector('svg');
  const largeurNaturelle = svg?.viewBox.baseVal.width ?? 0;
  if (!svg || largeurNaturelle === 0 || largeur / largeurNaturelle >= ECHELLE_MINIMALE) return;

  svg.style.minWidth = `${Math.round(largeurNaturelle * ECHELLE_MINIMALE)}px`;
  const indice = document.createElement('p');
  indice.className = 'indice-defilement';
  indice.textContent = 'Faites défiler le schéma horizontalement.';
  conteneur.after(indice);
}

export async function rendreSchemas(): Promise<void> {
  const blocs = document.querySelectorAll<HTMLElement>(SELECTEUR_BLOCS);
  if (blocs.length === 0) return;

  const { default: mermaid } = await import('mermaid');

  mermaid.initialize({
    startOnLoad: false,
    // `strict` : Mermaid n'exécute aucun script ni lien JavaScript dans les schémas.
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: '"Plus Jakarta Sans Variable", sans-serif',
    // Espacements resserrés : un schéma moins large est moins réduit, donc son texte reste lisible.
    flowchart: { nodeSpacing: 28, rankSpacing: 34, padding: 12, diagramPadding: 4 },
    themeVariables: {
      primaryColor: couleurTheme('--surface'),
      primaryBorderColor: couleurTheme('--accent'),
      primaryTextColor: couleurTheme('--encre'),
      lineColor: couleurTheme('--encre-douce'),
      secondaryColor: couleurTheme('--accent-doux'),
      tertiaryColor: couleurTheme('--papier'),
      edgeLabelBackground: couleurTheme('--papier'),
    },
  });

  // Rendu séquentiel : Mermaid n'est pas conçu pour des rendus parallèles.
  for (const [index, bloc] of Array.from(blocs).entries()) {
    const source = bloc.textContent ?? '';
    try {
      const svg = await rendreLisible(mermaid, `schema-${index}`, source, largeurDisponible(bloc));
      const conteneur = document.createElement('figure');
      conteneur.className = 'schema';
      conteneur.setAttribute('role', 'img');
      conteneur.setAttribute('aria-label', "Schéma d'architecture de la solution");
      conteneur.innerHTML = svg; // SVG produit par Mermaid en mode `strict` à partir de notre propre contenu.
      // On remplace le <pre> parent, pas seulement le <code>, pour ne pas garder un cadre vide.
      const largeur = largeurDisponible(bloc);
      (bloc.parentElement ?? bloc).replaceWith(conteneur);
      garantirLisibilite(conteneur, largeur);
    } catch (erreur) {
      // Échec explicite : on garde le texte source visible plutôt qu'un trou dans la page.
      console.error(`Rendu du schéma ${index} impossible`, erreur);
    }
  }
}
