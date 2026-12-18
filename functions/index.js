// Page d'accueil de l'application (route « / » seulement, voir _routes.json).
// À l'adresse de Black Limousine, la page est servie avec le titre, la description, l'icône et l'image d'aperçu de
// Black Limousine : c'est ce que lisent WhatsApp, les SMS et Google quand on colle le lien (ils n'exécutent pas le
// code de la page). Aux autres adresses, la page est rendue telle quelle, avec ses en-têtes de sécurité.
// En cas d'erreur, la page d'origine est rendue : cette fonction ne peut pas bloquer l'application.
const BL_HOTE = 'app.black-limousine.com';
const BL_SITE = 'https://app.black-limousine.com';
const NOM = 'Black Limousine';
const TITRE = 'Black Limousine — Chauffeur privé';
const DESCRIPTION = 'Black Limousine, chauffeur privé : aéroports CDG, Orly et Beauvais, Disneyland Paris, Paris. Espace client et suivi de vos transferts.';
const META = {
  'application-name': NOM, 'apple-mobile-web-app-title': NOM, 'author': NOM,
  'theme-color': '#000000', 'description': DESCRIPTION,
};
const OG = { 'og:title': TITRE, 'og:description': 'Espace client et suivi de vos transferts Black Limousine.', 'og:url': BL_SITE };

export async function onRequest(context) {
  try { context.passThroughOnException(); } catch (e) {}
  let reponse;
  try { reponse = await context.next(); }
  catch (e) { return context.env.ASSETS.fetch(context.request); }
  try {
    const url = new URL(context.request.url);
    // Contrôle possible sur une adresse d'essai du projet (jamais sur l'adresse MOBILEA) : …pages.dev/?apercu=bl
    const essai = url.hostname.endsWith('.mobilea-6tg.pages.dev') && url.searchParams.get('apercu') === 'bl';
    if (url.hostname !== BL_HOTE && !essai) return reponse;
    if (context.request.method !== 'GET' || reponse.status !== 200) return reponse;
    if (!(reponse.headers.get('content-type') || '').includes('text/html')) return reponse;
    return new HTMLRewriter()
      .on('title', { element(e) { e.setInnerContent(TITRE); } })
      .on('meta[name]', { element(e) { const v = META[e.getAttribute('name')]; if (v) e.setAttribute('content', v); } })
      .on('meta[property]', { element(e) {
        const p = e.getAttribute('property'); if (OG[p]) e.setAttribute('content', OG[p]);
        if (p === 'og:url') e.after('\n<meta property="og:site_name" content="' + NOM + '">\n<meta property="og:image" content="' + BL_SITE + '/icons/bl-512.png">\n<meta property="og:image:width" content="512">\n<meta property="og:image:height" content="512">\n<meta name="twitter:card" content="summary">', { html: true });
      } })
      .on('link[rel="apple-touch-icon"]', { element(e) { e.setAttribute('href', '/icons/bl-180.png'); e.setAttribute('sizes', '180x180'); } })
      .on('link[rel="icon"]', { element(e) { e.setAttribute('href', '/icons/bl-192.png'); e.setAttribute('sizes', '192x192'); } })
      .on('link[rel="manifest"]', { element(e) { e.setAttribute('href', '/manifest-bl.json'); } })
      .transform(reponse);
  } catch (e) { return reponse; }
}
