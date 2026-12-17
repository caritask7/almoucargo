# Almou Cargo

Site vitrine d'Almou Cargo : fret maritime Chine → Lomé (Togo) et Cotonou (Bénin), en groupage (CBM) ou en conteneur complet.
C'est un site statique, sans framework ni étape de build, en français par défaut avec une version anglaise (bouton FR / EN).

## Pages et fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Accueil : globe, chiffres clés, services, comment ça marche, calculateur de volume, devis, FAQ, contact |
| `a-propos.html` | Page À propos |
| `mentions-legales.html` | Mentions légales |
| `admin.html` | Gestion du contenu (CMS) |
| `content.json` | Tout le contenu du site (textes FR et EN, plus les réglages communs) |
| `assets/site.js`, `assets/site.css` | Sections partagées : menu, pied de page, bouton WhatsApp, formulaire, calculateur, statistiques |

## Tester sur votre ordinateur

Depuis le dossier du projet :

```bash
python -m http.server 8000
```

Ouvrez ensuite http://localhost:8000/. Ouvrir les fichiers directement (double-clic) ne marche pas, car le site doit charger `content.json`.

## Modifier le contenu (CMS)

1. Ouvrez `https://<votre-site>/admin.html`.
2. Choisissez la langue en haut (**Français** ou **English**). Les textes de chaque langue sont séparés.
   Les **réglages communs** (téléphones, tarifs, globe, images…) valent pour les deux langues.
3. Modifiez les champs à gauche. L'aperçu à droite se met à jour en direct. La liste « Aperçu » permet d'afficher la page d'accueil, À propos ou Mentions légales.
4. Cliquez sur **Publier**. Le CMS enregistre `content.json` dans le dépôt GitHub, et le site hébergé se met à jour en une à deux minutes.

### Première connexion (une seule fois par appareil)

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. *Repository access* : uniquement ce dépôt. *Permissions* : **Contents : Read and write**, rien d'autre.
3. Dans `admin.html` : **Plus → Connexion GitHub…**, collez le jeton, vérifiez propriétaire / dépôt / branche, puis **Tester**.

Le jeton reste dans le navigateur. Sans jeton, on peut ouvrir `admin.html`, mais pas publier.

## Réglages à compléter

Tout se fait dans `admin.html`, section **Réglages communs** :

- **Destinations et tarifs** : prix par m³ (CBM) pour Lomé et Cotonou. À 0, le calculateur affiche « tarif sur demande ».
  Vous pouvez aussi régler le volume minimum facturé, la devise et la capacité des conteneurs.
- **Coordonnées** : téléphones, numéro WhatsApp (utilisé par le bouton flottant et le formulaire de devis), e-mail, adresse, lien Google Maps, pages Facebook.
- **Envoi du formulaire par e-mail** (facultatif). Par défaut, une demande de devis s'ouvre dans WhatsApp, déjà rédigée.
  Pour la recevoir aussi par e-mail, créez une clé gratuite sur web3forms.com (avec almoucargo@gmail.com) et collez-la ici.
  Formspree est aussi accepté. Sans l'un ni l'autre, le bouton e-mail ouvre la messagerie du visiteur.
- **Statistiques de visite** : choisissez Plausible, Umami ou Google Analytics 4, puis renseignez le domaine ou l'identifiant.
  Avec Google Analytics, un bandeau de consentement aux cookies s'affiche. Les statistiques ne comptent pas les visites de l'aperçu du CMS.
- **Mentions légales** (section Textes du site) : remplacez les « [à compléter] » par le numéro RCCM, le NIF et le nom du directeur de la publication.

## Mettre en ligne (GitHub Pages)

Dépôt GitHub → **Settings → Pages** → *Deploy from a branch* → choisissez la branche et le dossier `/ (root)`.
