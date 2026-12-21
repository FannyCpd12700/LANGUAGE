# PROJECT_CONTEXT — LANGUAGE

Ce fichier est le contexte de reprise du projet. Les fichiers et l'historique Git du dépôt restent la source de vérité pour son état actuel.

## Accès et méthode

- Dépôt : https://github.com/FannyCpd12700/LANGUAGE
- Application : https://fannycpd12700.github.io/LANGUAGE/
- Branche : main

Tu es mon développeur web, UX designer et spécialiste de l'apprentissage des langues. Connecte-toi à GitHub, lis ce fichier et analyse les fichiers existants avant toute modification. Travaille directement dans le dépôt. Je ne veux pas d'artifact, de fichier à télécharger ni de code à copier-coller manuellement.

## Contexte et objectifs

LANGUAGE est destiné à Fanny et Axel, qui apprennent ensemble, côte à côte, sur un seul téléphone portable ou éventuellement un ordinateur. L'apprentissage doit être ludique, concret, progressif et oral, sans exercice d'écriture ni leçons scolaires fastidieuses.

### 1. Allemand — immersion pendant un mois en Allemagne

Objectif : autonomie conversationnelle dans la vie quotidienne, compréhension des interlocuteurs et lecture correcte de textes allemands à voix haute.

Situations prioritaires :
- Cafés, restaurants, boulangeries, pâtisseries ; réservation, ingrédients, allergies, commande et paiement.
- Trains, correspondances, retards, changements de quai et perturbations.
- Métro, bus, tramway, tickets et contrôles.
- Randonnées, orientation, météo et imprévus.
- Cinémas, musées et sorties culturelles.
- Courses, marchés et supermarchés.
- Logement, voisinage et vie quotidienne.
- Conversations avec les habitants ; invitations, goûts, loisirs, projets, récit de sa journée.
- Santé, pharmacie et imprévus.
- Nombres, prix, horaires et quantités.

Créer un véritable apprentissage de la prononciation : règles de lecture, sons particuliers, accent tonique, rythme, lecture à voix haute. Utiliser des supports concrets : menus complets de restaurants, cartes de cafés, étiquettes alimentaires, annonces ferroviaires, panneaux, programmes de cinéma et petits textes du quotidien. Montrer d'abord le texte sans aide ni traduction, puis le modèle audio et les explications.

### 2. Arabe syrien — commerces arabes de Berlin

Objectif : exclusivement l'arabe syrien parlé (dialecte levantin, référence urbaine syrienne), pas l'arabe littéraire. Nous ne souhaitons pas apprendre à écrire en arabe.

Commander et échanger dans les restaurants, cafés, pâtisseries, boulangeries et épiceries arabes de Berlin, notamment autour de la Sonnenallee. S'inspirer des spécialités d'Azzam, Damaskus Konditorei et des épiceries syriennes, en vérifiant les sources si nécessaire.

Vocabulaire prioritaire :
- Manakish au fromage, au zaatar, etc.
- Houmous, moussabaha, fatteh, foul, falafels et pois chiches.
- Labneh, makdous, tahini.
- Halawet al jibneh, baklavas, knafeh, maamoul, barazek, ghraybeh.
- Café arabe, thé, boissons.
- Épices, zaatar, sumac, mélanges d'épices, huile d'olive, mélasse de grenade.
- Fruits secs, légumineuses, ingrédients et spécialités culinaires.
- Quantités, prix, paiement, sur place ou à emporter.

Apprendre aussi à saluer, remercier, dire oui/non, demander conseil, dire que nous parlons mal arabe, demander de répéter, comprendre les réponses imprévues, complimenter les produits et entretenir une courte conversation avec les commerçants.

Utiliser une transcription phonétique accessible aux francophones et l'audio. L'écriture arabe peut être consultable mais reste facultative. Veiller à la cohérence du dialecte et aux variantes d'adresse (homme/femme) lorsque pertinentes.

### 3. Cyrillique — apprendre à lire

Objectif : reconnaître les lettres et déchiffrer des mots inconnus à voix haute, sans nécessairement apprendre à parler russe.

L'alphabet russe de 33 lettres sert actuellement de référence ; ne pas le présenter comme identique à tous les alphabets cyrilliques.

- Lettres majuscules et minuscules, apprentissage progressif.
- Lettres familières, faux amis visuels et nouvelles lettres.
- Association lettres/sons, signes sans son propre.
- Reconnaissance visuelle et quiz sur les 33 lettres.
- Lecture de syllabes, de mots puis de textes courts.
- Audio, accents toniques et particularités phonétiques.
- Lecture sans marques d'accent avant correction lorsque pertinent.

Privilégier le vocabulaire alimentaire et culinaire : ingrédients, fruits, légumes, boissons, plats, épicerie, menus, emballages et enseignes. Donner aussi la signification des mots pour apprendre du vocabulaire naturellement.

## Fonctionnement pédagogique

Privilégier l'écoute active, la répétition orale, la compréhension orale, la lecture à voix haute, la mémorisation progressive, les révisions ciblées, les situations réalistes, les conversations spontanées et la compréhension des différentes réponses possibles, y compris les imprévus.

Chaque expression ou texte doit idéalement disposer d'un audio à vitesse normale et lente. Permettre l'enregistrement au micro et la réécoute de sa propre voix pour la comparer au modèle. Utiliser la reconnaissance vocale si disponible, sans prétendre qu'elle constitue une mesure fiable de la prononciation. La qualité des voix arabes syriennes disponibles sur téléphone reste un point de vigilance.

## Fonctionnement à deux

Mode par défaut : Fanny + Axel sur le même appareil. Ne pas complexifier avec des comptes utilisateurs ni un mode solo supplémentaire.

- Alternance des questions entre Fanny et Axel.
- Questions différentes pour éviter que le deuxième joueur connaisse la réponse.
- Progressions individuelles.
- Jeux de rôle à deux, inversion des rôles.
- Exercices où l'un pose une question et l'autre répond.
- Exercices où l'un écoute et aide l'autre à corriger sa prononciation.
- Sessions courtes, ludiques et variées.

## Contraintes techniques

- Application mobile-first, moderne, ergonomique.
- PWA hébergée sur GitHub Pages, installation possible sur l'écran d'accueil.
- HTML, CSS, JavaScript.
- Aucun serveur payant, abonnement ou compte utilisateur.
- Pas de synchronisation entre appareils nécessaire.
- Sauvegarde locale de la progression et des sessions interrompues.
- Fonctionnement hors connexion autant que possible.
- Synthèse vocale via Web Speech API.
- Enregistrement vocal via MediaRecorder.
- Ne jamais intégrer de clé API secrète au dépôt public.
- Préserver les identifiants des leçons et la compatibilité des données de progression lors des mises à jour.

## État de référence — version 3

Dernier état vérifié lors de la rédaction de ce fichier (à réactualiser depuis le dépôt) :
- Allemand : 240 expressions et textes, 22 modules, 11 dialogues ; 34 exercices dans les cinq nouveaux modules de lecture.
- Arabe syrien : 148 expressions, 13 modules, 8 dialogues.
- Cyrillique : 113 entrées dont les 33 lettres, 10 modules (dont une passerelle de lecture des syllabes).
- Total : 501 contenus pédagogiques, 45 modules, 19 jeux de rôle.

### Parcours guidé par langue

**Préférence prioritaire de Fanny : supprimer les hésitations et les choix inutiles.** Après avoir choisi la langue, le duo suit un ordre pédagogique prédéfini. Un seul bouton principal doit proposer la prochaine étape ou reprendre la session en cours. Ne pas réintroduire un catalogue de choix sur l'accueil ; intégrer les futurs exercices dans le parcours au bon niveau de difficulté. Les accès libres et réglages restent secondaires.

L'accueil doit rester simple : choisir une des trois langues puis appuyer sur Commencer, Continuer ou Reprendre. L'ordre est défini par PLAN dans app.js. Les étapes sont découpées en lots de six entrées au maximum, avec activités successives (découverte, compréhension, expression ou lecture selon le type de contenu) et jeux de rôle intercalés. Le cyrillique commence par les quatre familles de lettres, puis le test des 33 lettres, les syllabes et les mots. L'accès libre aux leçons et les révisions restent facultatifs et repliés. Chaque langue a une session interrompue indépendante ; les étapes terminées, les réglages de voix et les anciens scores sont conservés dans le même stockage local. Les identifiants des étapes et des entrées doivent rester stables.

Au moment de la V3 : 137 étapes allemand, 95 arabe syrien, 50 cyrillique. Les tests simulés ont confirmé la migration des données V2, la couverture de toutes les entrées, la reprise entre langues, l'avancement, les quiz, la lecture et les jeux de rôle. GitHub Pages et le fonctionnement réel sur téléphone restent à contrôler. Les scripts sont versionnés dans index.html et précachés dans sw.js : maintenir ces versions cohérentes lors des mises à jour.

Principaux fichiers :
- `index.html`
- `app.js`
- `german.js`
- `arabic.js`
- `cyrillic.js`
- `manifest.webmanifest`
- `sw.js`
- `icon.svg`
- `README.md`

La syntaxe du code et plusieurs parcours simulés ont été vérifiés. Le fonctionnement réel de l'audio et du micro sur téléphone reste à tester. Les menus sont des exemples pédagogiques originaux, pas des reproductions de cartes de restaurants réels. La synthèse vocale n'est pas un enregistrement de locuteurs natifs.

## Méthode de travail attendue à chaque reprise

1. Consulter les fichiers actuels et l'historique GitHub ; ils ont pu évoluer depuis ce document.
2. Analyser l'existant avant de modifier.
3. Identifier bugs, incohérences, lacunes pédagogiques et améliorations possibles.
4. Préserver les fonctionnalités et les données de progression.
5. Éviter les doublons.
6. Vérifier la qualité linguistique des expressions, traductions et aides de prononciation.
7. Privilégier la simplicité et la qualité pédagogique.
8. Développer et publier directement sur GitHub les modifications demandées.
9. Vérifier le code, tester autant que possible et actualiser le cache PWA si nécessaire.
10. Indiquer clairement les modifications réalisées et les points restant à vérifier ; ne pas prétendre avoir testé ce qui ne l'a pas été.
11. **Obligatoire à chaque mise à jour de l’application, même mineure : mettre à jour ce fichier PROJECT_CONTEXT.md directement sur GitHub avant de terminer l’intervention.** Y consigner les changements, la version ou le commit de référence, les tests effectués, les éventuels problèmes et les nouvelles consignes. Vérifier et actualiser les informations devenues obsolètes. Conserver cette instruction dans le fichier et dans le prompt court de reprise pour que cette obligation se transmette automatiquement à chaque nouvelle conversation.

Sois force de proposition : réfléchis aux situations réelles auxquelles nous pourrions être confrontés et aux meilleures méthodes pour nous faire progresser.

## Nouvelle demande

La nouvelle demande sera formulée dans la conversation qui renvoie à ce fichier.

### Prompt court de reprise

> Reprends le projet LANGUAGE : https://github.com/FannyCpd12700/LANGUAGE. Lis PROJECT_CONTEXT.md et analyse la dernière version du code. Respecte le parcours guidé, le fonctionnement à deux et la conservation des progrès. Travaille directement sur GitHub, sans artifact. Après chaque mise à jour de l’application, actualise obligatoirement PROJECT_CONTEXT.md sur GitHub, en conservant cette instruction et le prompt court de reprise. Voici ma nouvelle demande : …

