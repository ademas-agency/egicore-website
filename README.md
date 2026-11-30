# Egicore — site vitrine

Le site public d'Egicore, servi sur **egicore.fr**. Déployé sur Vercel, séparé
de la plateforme.

## Ce que ce dépôt peut faire, et ce qu'il ne peut pas

Ce dépôt ne contient que le site vitrine. Vous pouvez tout y changer : pages,
styles, scripts, structure. Déployez aussi souvent que vous voulez.

Il n'a **aucun** accès à la plateforme : ni à l'API (`api.egicore.fr`), ni à
l'application (`app.egicore.fr`), ni à la base de données, ni aux serveurs.
Un déploiement d'ici ne peut rien casser d'autre que ce site.

## Structure

```
public/            le site : 102 pages HTML, aucune compilation
  assets/          les styles et scripts partagés entre pages
  obj/             images et vidéo
api/
  liste-attente.js la fonction qui envoie les inscriptions à Brevo
vercel.json        adresses sans extension (.html masqué)
```

## Modifier une page

Les pages sont autonomes : ouvrez le fichier, modifiez, déployez. Les styles
et scripts communs à plusieurs pages sont dans `public/assets/` — une seule
modification s'y applique partout :

| Fichier | Portée |
|---|---|
| `global.css`, `global-2.css`, `global-3.css` | toutes les pages, ou presque |
| `global.js` | menus, animations, formulaires (91 pages) |
| `parcours-vendeur.css` / `parcours-acheteur.css` | les deux parcours |
| `pages-metier*.css`, `pages-metier.js` | les 70 pages métier |
| `pages-editoriales.css`, `pages-contenu.css` | pages de contenu |
| `formulaire.js` | l'envoi des formulaires |
| `cookies.js` | bandeau cookies + Google Analytics (toutes les pages) |

Le reste du CSS et du JS est propre à chaque page et reste dans la page.

## Les formulaires

Les quatre formulaires du site (liste d'attente, principal, partenaire,
newsletter) gardent chacun leur validation et appellent `egicoreEnvoyer()`,
qui poste sur `/api/liste-attente`. Cette fonction serveur est le seul endroit
qui connaît la clé Brevo.

**Variables d'environnement à définir sur Vercel :**

| Variable | |
|---|---|
| `BREVO_API_KEY` | obligatoire — clé d'API v3 (Brevo → SMTP & API) |
| `BREVO_LIST_ID` | facultatif — identifiant de la liste de destination |

Sans `BREVO_API_KEY`, la fonction répond 503 et le formulaire affiche une
erreur honnête plutôt que de laisser croire à un envoi.

**Côté Brevo :**

- Les attributs de contact `PROFIL`, `METIER`, `NOM`, `SOCIETE` et
  `PAGE_INSCRIPTION` (type Texte) doivent exister : Brevo ignore sans erreur
  un attribut inconnu. Seuls les champs remplis sont envoyés.
- Le blocage des adresses IP non autorisées doit être désactivé pour les clés
  API (Sécurité → IPs autorisées) : Vercel appelle Brevo depuis des adresses
  qui changent, et Brevo répondrait 401.

## Cookies et Google Analytics

`public/assets/cookies.js` est chargé par toutes les pages. Tant que `GA_ID`
vaut `null` en haut du fichier, il ne fait rien. Pour brancher Google Analytics,
remplacer `null` par l'identifiant de mesure (`'G-XXXXXXXXXX'`) : le bandeau
apparaît, Google Analytics n'est chargé qu'après « Accepter », le choix est
gardé 6 mois et un lien « Gérer les cookies » s'ajoute au pied de page. Les
pages `/confidentialite` et `/mentions-legales` décrivent déjà ce
fonctionnement.

## Développer en local

```bash
npx vercel dev      # http://localhost:3000 — adresses sans extension, fonction incluse
```

`npx serve public` suffit pour regarder les pages, mais les formulaires ne
partiront pas : la fonction serveur n'est pas servie.

## Le blog

`/blog` est le répertoire des articles (filtre par catégorie), chaque article
est servi sur `/blog/<slug>` (mêmes adresses que l'ancien site). Les articles
sont dans `contenu/articles.json` ; pour en publier un, ajoutez une entrée
puis lancez :

```bash
python3 outils/blog.py
```

Le script réécrit la liste dans `public/blog.html` (entre `<!--blog-liste-->`
et `<!--/blog-liste-->`, le reste de la page n'est pas touché) et une page par
article dans `public/blog/`. Les pages d'article portent `<base href="/">` :
leurs liens relatifs partent de la racine du site.

## Adresses

`vercel.json` active `cleanUrls` : les pages sont servies sans `.html`
(`/tarifs`, pas `/tarifs.html`), et les liens internes sont déjà écrits sous
cette forme. Pour ajouter une page, créez `public/ma-page.html` et liez-la
avec `href="ma-page"`.

## Ce qui reste à faire

- **Pages légales** : CGU, CGV, mentions légales et politique de confidentialité
  en ligne (`/cgu`, `/cgv`, `/mentions-legales`, `/confidentialite`, liées dans le
  pied de page). Les deux dernières sont PROVISOIRES (30/11/2026) : médiateur de
  la consommation à désigner, textes à faire relire.
- **Liens vers l'application** : « Se connecter » mène à `https://app.egicore.fr`
  (en-tête et menu mobile) ; « Ouvrir un compte » mène encore à la liste d'attente.
- **En-têtes et pieds de page** : ils sont recopiés dans chaque page. Les
  factoriser demande un générateur — à faire quand le contenu sera stabilisé.
