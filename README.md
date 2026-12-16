# KV Freight

Landing page en un seul fichier (`index.html`), sans framework ni étape de build.

## Modifier le contenu (CMS)

Tous les textes, chiffres, cartes de services, ports du globe, photos et vidéos sont dans **`content.json`**.
Le site lit ce fichier au chargement. Vous n’avez pas besoin de l’éditer à la main : utilisez **`admin.html`**.

1. Ouvrez `https://<votre-site>/admin.html`.
2. Modifiez les champs à gauche. L’aperçu à droite se met à jour en direct (ordinateur, tablette ou mobile).
   Vos modifications sont gardées dans le navigateur tant qu’elles ne sont pas publiées.
3. Cliquez sur **Publier**. Le CMS enregistre `content.json` dans le dépôt GitHub (un commit), et le site
   hébergé se met à jour tout seul, généralement en une à deux minutes.

### Première connexion (une seule fois par appareil)

La publication passe par l’API GitHub avec un jeton personnel, sans serveur :

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. *Repository access* : uniquement ce dépôt. *Permissions* : **Contents : Read and write**, rien d’autre.
3. Dans `admin.html` : **Plus → Connexion GitHub…**, collez le jeton, vérifiez propriétaire / dépôt / branche, puis **Tester**.

Le jeton reste dans le navigateur (session, ou appareil si vous cochez « Se souvenir »). Quiconque n’a pas de
jeton peut ouvrir `admin.html` mais ne peut rien publier.

### Ce que vous pouvez modifier

| Section | Contenu |
|---|---|
| Accueil | surtitre, grand titre (lignes), paragraphe, libellés des deux boutons |
| Menu | libellés des deux liens |
| Globe | ports (nom, latitude, longitude) et routes entre eux |
| Chiffres clés | photo (URL ou téléversement), grand titre, introduction, liens, chiffres (ajout, suppression, ordre, compteur animé, décimales, préfixe/suffixe) |
| Services | lettres géantes, titre (dernière ligne en bleu), paragraphes, cartes (icône, titre, texte ; ajout, suppression, ordre), bouton |
| Médias | vidéos 1080p/720p et image d’attente |
| Référencement | titre de l’onglet, description |

Autres actions (menu **Plus**) : télécharger ou importer le contenu en JSON, annuler les modifications non publiées.

### Bon à savoir

- Les images téléversées sont enregistrées dans `assets/` du dépôt.
- La vidéo est pilotée par le défilement et la mise en page est calée sur son plan : une autre vidéo doit garder le même cadrage.
- Le HTML contient aussi les textes d’origine, affichés si `content.json` ne peut pas être lu (par exemple en ouvrant `index.html` directement depuis le disque). Pour tester en local, servez le dossier : `npx serve` ou `python3 -m http.server`.

## Divers

- `?rec=1` active le mode enregistrement (`window.__recTime(video, t)`).
- Les points du globe sont précalculés à partir de `land-50m.json` (world-atlas) et intégrés dans `#landdots`.
