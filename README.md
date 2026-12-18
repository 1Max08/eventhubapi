# EventHub - Backend J5

Backend REST en TypeScript avec Express et une architecture en couches. Toutes les données sont stockées en mémoire: aucun serveur SQL ou NoSQL n'est requis.

## Architecture

- `src/domain`: entités et contrats des repositories.
- `src/application/usecases`: règles métier, indépendantes d'Express et de l'infrastructure.
- `src/infrastructure/repositories`: repositories mémoire des utilisateurs, événements, catégories et lieux.
- `src/infrastructure/security`: hash des mots de passe, JWT et génération d'identifiants.
- `src/api`: routes REST, contrôleurs et middleware d'authentification.

Les utilisateurs et événements sont conservés uniquement tant que le processus Node tourne. Ils sont réinitialisés au redémarrage. Les catégories `tech`, `music`, `sport` et les lieux `venue-demo`, `venue-1` sont préchargés en mémoire.

## Démarrage

1. Copier `.env.example` vers `.env` et définir un `JWT_SECRET` aléatoire.
2. Installer les dépendances: `npm install`.
3. Démarrer l'API: `npm run dev`.

L'API écoute sur `http://localhost:8000`.

## Authentification et routes

| Méthode | Route | Accès | Rôle |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Créer un compte participant |
| `POST` | `/auth/login` | Public | Connexion; pose le JWT en cookie HttpOnly |
| `POST` | `/auth/logout` | Public | Effacer le cookie de session |
| `GET` | `/auth/me` | Cookie JWT ou Bearer | Récupérer l'identité authentifiée |
| `POST` | `/events` | Cookie JWT ou Bearer | Créer un événement |
| `GET` | `/events?page=1&pageSize=10` | Public | Lister les événements avec pagination |
| `GET` | `/events/:id` | Public | Consulter un événement |

Le JWT est placé dans le cookie `eventhub_access_token` avec `HttpOnly`, `SameSite=Lax` et une durée d'une heure. En production, le cookie est également `Secure`. Le client web doit envoyer les requêtes avec `credentials: "include"`; CORS autorise l'origine configurée par `FRONTEND_ORIGIN`. L'en-tête Bearer reste accepté pour les clients non navigateur. La déconnexion supprime le cookie; comme le JWT est sans état, un token déjà copié reste valide jusqu'à son expiration.

Exemple de création (le navigateur réutilise automatiquement le cookie HttpOnly après la connexion):

```json
{
  "title": "Meetup TypeScript",
  "description": "Soirée de talks autour de TypeScript",
  "startDate": "2027-01-15T18:30:00.000Z",
  "venueId": "venue-demo",
  "capacity": 50,
  "ticketsAvailable": 45,
  "price": 10,
  "categoryId": "tech"
}
```

Le titre, la date future, le lieu existant, la capacité entière positive, le nombre de billets disponibles (entier entre zéro et la capacité), le prix non négatif, la catégorie existante et l'organisateur authentifié sont vérifiés avant la création. Si `ticketsAvailable` est absent, il prend la valeur de `capacity`; le prix absent vaut `0`.

## Création d'événement en sept étapes

1. **Règles métier** : titre, date future, lieu et catégorie existants, capacité, stock de billets, prix et organisateur authentifié.
2. **Tests unitaires** : cas valide et cas invalides associés aux règles métier.
3. **Entité `Event`** : propriétés et validation de cohérence dans le domaine.
4. **`CreateEventUseCase`** : construit l'entité, valide les références et orchestre la sauvegarde via des interfaces.
5. **`IEventRepository`** : contrat de sauvegarde, recherche par ID et lecture paginée.
6. **`MemoryEventRepository`** : implémentation retenue pour le TP; elle remplace volontairement le repository SQL et conserve les données pendant la vie du processus.
7. **`EventController` et route REST** : convertit le corps HTTP en données métier, appelle le UseCase et renvoie `201` ou une erreur explicite.

Le parcours HTTP est `POST /events` → `EventController` → `CreateEventUseCase` → repositories mémoire. Le contrôleur ne manipule pas directement les collections.

## Choix de la pagination

La liste utilise une pagination par numéro de page et taille (`page`, `pageSize`), appliquée en mémoire avec `slice(offset, offset + pageSize)`. C'est adapté à une API de liste classique: le client demande uniquement la tranche visible et reçoit le nombre total de résultats et de pages. La taille maximale de 100 évite de renvoyer une réponse sans limite. Le lazy loading concerne plutôt le chargement progressif côté interface (images ou contenu au défilement); ici, la pagination de l'API est le choix pertinent. Avec le stockage mémoire, toutes les entités restent en RAM côté serveur, mais seule la page demandée est renvoyée au client.

## Vérification

- `npm test`: tests unitaires et HTTP (authentification par cookie, protection de la création, création et consultation).
- `npm run typecheck`: vérification TypeScript.
