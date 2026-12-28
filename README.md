# Documentation o2switch

<img alt="Tigrou, la mascotte o2switch" src="public/img/illustration/librarian-tiger.svg" width="300" />

La nouvelle version de la [documentation o2switch](https://faq.o2switch.fr/), construite avec
[Nuxt](https://nuxt.com), [Nuxt Content](https://content.nuxt.com) et [Nuxt UI](https://ui.nuxt.com). Le site est
entièrement statique. Il reprend le contenu et les adresses de l'ancienne documentation Docusaurus
([o2switchfr/documentation](https://github.com/o2switchfr/documentation)).

- [Lancer le projet](#lancer-le-projet)
- [Participer](#participer)
- [Commandes et tests](#commandes-et-tests)
- [Architecture](#architecture)
- [Copyright](#copyright)

## Lancer le projet

Il faut [Node.js](https://nodejs.org/fr/download) 24 et **npm uniquement** (ni pnpm ni yarn : le `package-lock.json`
fait foi).

```bash
git clone git@github.com:mattrbdr/o2-newdoc.git
cd o2-newdoc
npm install
npm run dev        # http://localhost:3000
```

La page se rafraîchit à chaque modification. Avant de publier, lancez `npm run generate` puis `npm test` : la
génération et les tests sur le site produit révèlent des erreurs invisibles en développement.

## Participer

Le travail se fait sur `develop`. `main` reçoit ce qui est prêt à être publié.

### Où ranger les fichiers

| Contenu | Emplacement |
| --- | --- |
| Pages | `content/<rubrique>/<catégorie>/` |
| Captures et schémas d'une page | `public/img/docs/<rubrique>/<catégorie>/` |
| Icônes et aperçus des outils cPanel | `public/img/docs/tools/` |
| Images réutilisées (mascotte, fonds) | `public/img/` |

Les images suivent l'arborescence des pages, jusqu'à la catégorie : pas de dossier par outil. Les préfixes numériques
de `content/` (`01.cpanel/02.domaines/`) fixent l'ordre de navigation et n'apparaissent ni dans les adresses ni dans
`public/img/`.

### Rédiger une page

Chaque page commence par un en-tête :

```yaml
---
title: Base de données MySQL
description: L'outil Base de données MySQL permet de créer des bases et des utilisateurs, puis de gérer leurs droits.
navigation:
  title: MySQL                              # libellé court dans la barre latérale (facultatif)
image: /img/docs/tools/mysql_databases.png  # image de partage (facultatif)
tags: [cpanel, mysql, bases de données]     # aident la recherche
---
```

- `title` : moins de 60 caractères de préférence.
- `description` : de 50 à 160 caractères (vérifié par les tests), idéalement proche de 150.
- Liens internes : en absolu, **avec un slash final** (`/cpanel/bases-de-donnees/mysql-distant/`).
- Lignes : 120 caractères au maximum, quand c'est techniquement possible.

### Pages d'outils cPanel

```md
---
title: Titre de la page
description: …
image: /img/docs/tools/nom_outil.png
tool: nom_outil
---

Présentation de l'outil en quelques lignes.

::preview-tool-card
---
tool: "nom_outil"
---
::

## Sous-titre
```

`nom_outil` doit correspondre à un outil défini dans `app/utils/cpanel-tools.ts`. L'aperçu affiché par
`::preview-tool-card` est le fichier `public/img/docs/tools/<icône de l'outil>.png` : une capture assez large pour
montrer à quoi ressemble l'outil.

### Captures d'écran et illustrations

**Cadrage**
- Ne capturez que ce qui sert. Dans cPanel, le menu de gauche peut être exclu.
- Gardez assez de contexte pour que le lecteur se repère : mieux vaut annoter que zoomer.
- Les illustrations et schémas doivent rester lisibles en thème clair et en thème sombre.
- Donnez aux fichiers des noms explicites, avec les mots-clés utiles.

**Annotations** ([Snagit](https://www.techsmith.fr/snagit/) convient)
- Couleurs par défaut du logiciel, sans ombres et sans surcharge.
- Encadrez proprement les boutons et alignez les bulles d'étapes entre elles.
- Ne croisez pas les flèches, ne masquez rien d'important et vérifiez que le texte ajouté reste lisible.
- Quand plusieurs captures annotées se suivent, changez de couleur (ou passez aux lettres) pour que le lecteur ne
  confonde pas les étapes.

![Exemple de capture annotée](public/img/readme/exemple-capture-ecran.png)

**Insertion**

```md
::doc-image
---
src: "/img/docs/cpanel/bases-de-donnees/creer-base-donnees-mysql.png"
width: 1722
height: 1000
alt: "Formulaire de création d'une base de données MySQL"
caption: "Création d'une base de données MySQL dans cPanel"
---
::
```

`alt` est obligatoire et décrit l'image à qui ne la voit pas. `caption` s'affiche sous l'image, `title` au survol
(facultatif). `width` et `height` sont les dimensions réelles du fichier : elles évitent que la page saute au
chargement.

Dans le texte, renvoyez à une bulle d'étape avec un badge de la même couleur, en début de paragraphe :

```md
:u-badge{label="1" color="error" class="rounded-full step-badge"} Cliquez sur **Créer**.
```

Couleurs disponibles : `error`, `info`, `success`, `warning`.

## Commandes et tests

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run generate` | Site statique dans `.output/public` |
| `npm test` | Tous les tests (`node --test`) |
| `npm run lint` | ESLint (`npx eslint . --fix` corrige le style) |
| `npm run typecheck` | Vérification TypeScript |
| `npm run check:links` | Liens externes (réseau), rapport dans `liens-externes.md` (non suivi) |
| `node scripts/perf/serve.mjs 4000` | Sert le site généré en gzip |
| `node scripts/perf/measure.mjs http://localhost:4000` | Poids, transferts, LCP et CLS en mobile |

Avant un commit : `npm run lint`, `npm run typecheck`, `npm test`. Les tests qui portent sur le site généré sont
ignorés tant que `npm run generate` n'a pas tourné, et lisent l'ancien résultat s'il date.

| Tests | Vérifient |
| --- | --- |
| `content`, `tags`, `scripts/quality/checks` | Descriptions, textes alternatifs, titres uniques, pages orphelines, images inutilisées, tags |
| `search`, `list`, `suggestions` | Résultats, regroupement et suggestions de la recherche |
| `navigation`, `article` | Barre latérale, pages précédente et suivante, pages de tags |
| `admonitions`, `figure`, `zoom` | Rendu des encadrés et des images |

Les anomalies de contenu déjà connues sont listées dans `tests/fixtures/` : seule une nouvelle anomalie fait échouer.
Après correction, mettez la liste à jour avec `UPDATE_BASELINE=1 npm test`.

## Architecture

```
app/              application Nuxt : pages, composants, thème (orange #FF6918, bleu nuit, Sora)
  components/content/   composants utilisables dans le Markdown
content/          pages en Markdown
public/           images et polices
server/routes/    index de recherche, produit à la génération
shared/           moteur de recherche et offres cPanel, sans dépendance à Nuxt
scripts/          qualité du contenu et mesures de performance
tests/            tests du contenu et du site généré
```

La recherche donne un résultat par page, tolère les fautes de frappe et ignore les accents. Les images sont servies en WebP et le moteur de recherche n'est chargé
qu'à la première utilisation.

## Copyright

Tout le contenu de la documentation o2switch est protégé et n'est pas libre de droit. Il est interdit de le reprendre
pour créer un autre site, images, captures d'écran et illustrations comprises.

En contribuant à cette documentation, vous cédez vos droits d'auteur et acceptez que le contenu soit publié en ligne.

L'application est partie du modèle Nuxt UI Docs, distribué sous [licence MIT](LICENSE). Cette licence ne couvre pas le
contenu de la documentation.
