# Movies Watchlist Platform

Spring Boot 3.5.16 / Java 21 backend with MySQL, Thymeleaf, and React.

## Environment Commands

Run these commands from the repository root.

### Start the Docker environment

```bash
docker compose up -d
docker compose ps
```

This starts:

- `app`: Maven + Eclipse Temurin JDK 21 + Spring Boot on port `8080`
- `mysql`: MySQL 8.4 on port `3306`

Follow application logs:

```bash
docker compose logs -f app
```

Check the health endpoint:

```bash
curl http://localhost:8080/api/v1/health
```

Expected response:

```json
{"status":"UP"}
```

### Build and test inside Docker

```bash
docker compose exec app mvn clean verify
```

### Stop the environment

```bash
docker compose down
```

The MySQL data volume is preserved. To remove the database volume as well:

```bash
docker compose down -v
```

## Dev Container

Open the repository in VS Code with the Dev Containers extension and select **Dev Containers: Reopen in Container**.

The Dev Container includes Java 21 tooling, Maven, Node.js 22, the Java extension pack, Lombok, and Spring Boot tools. Forwarded ports are `8080` (Spring Boot), `3306` (MySQL), and `5173` (Vite).

## Frontend Environment

The React project is located in `frontend/`.

Install dependencies and run the Vite development server:

```bash
cd frontend
npm install
npm run dev
```

Vite runs on port `5173` and proxies `/api` requests to Spring Boot on port `8080`.

Build React into Spring Boot static resources:

```bash
npm run build
```

The server-rendered Thymeleaf landing page is available at `/`. The React application is available at `/app/` after the frontend build.

---

## Architecture & Database Schema

### System Architecture
- **Backend (`src/main/java/com/movies/`):**
  - **Framework:** Spring Boot 3.5.16 (Java 21) with layered REST architecture (`controller` -> `service` -> `repository` -> `entity`).
  - **Security & Auth:** Spring Security (Stateless `SessionCreationPolicy.STATELESS`), JWT Bearer Token authentication (`JwtUtil`, `JwtAuthenticationFilter`), BCrypt password encoding, and role-based access control (`ROLE_USER`, `ROLE_ADMIN`).
  - **External API Integration:** `TmdbService` connects to TMDB API v3 (`RestClient`) to fetch movies/TV series search results, synopses, posters, genres, director, and cast/actors (`credits`).
  - **Exception Handling:** Centralized `GlobalExceptionHandler` for validation, duplicate entries, and foreign-key constraints.
- **Frontend (`frontend/src/`):**
  - **Stack:** React 19, Vite 6, Bootstrap 5, Bootstrap Icons, custom Light/Dark theme CSS variables.
  - **Modular Structure:**
    - `context/AuthContext.jsx` & `services/api.js`: Manages `localStorage` session & automatic `Authorization: Bearer <token>` injection.
    - `components/auth/AuthScreen.jsx`: Split-screen Login / Register UI.
    - `components/watchlists/`: Watchlist collections sidebar, movie cards, and watch status tracking (`PLAN_TO_WATCH`, `WATCHING`, `COMPLETED`, `DROPPED`).
    - `components/tmdb/`: Live TMDB search & `MovieDetailsModal` (overview, director, top cast actors, genres, community reviews).
    - `components/reviews/` & `components/community/`: 1–10 star reviews, user directory, follow/unfollow, and public watchlists feed.
    - `components/admin/AdminTab.jsx`: Admin Console for user management (`ROLE_ADMIN` promotion/deletion) and flagged review moderation.

### Database Schema (MySQL 8.4)
The full SQL definition is available in [docs/schema.sql](docs/schema.sql). Core tables:

| Table | Key Columns & Purpose |
| :--- | :--- |
| **`users`** | `id`, `username` (unique), `email` (unique), `password` (BCrypt), `role` (`ROLE_USER` / `ROLE_ADMIN`), `created_at` |
| **`watchlists`** | `id`, `user_id` (FK -> `users.id`), `title`, `is_public`, `created_at` |
| **`watchlist_items`** | `id`, `watchlist_id` (FK -> `watchlists.id`), `tmdb_id`, `media_type` (`MOVIE`/`TV`), `title`, `poster_path`, `status`, `added_at` |
| **`reviews`** | `id`, `user_id` (FK -> `users.id`), `tmdb_id`, `media_type`, `rating` (1–10), `content`, `is_flagged`, `is_hidden`, `created_at` |
| **`follows`** | `id`, `follower_id` (FK -> `users.id`), `following_id` (FK -> `users.id`), `created_at` |

---

## Live Deployment (Cloud URL)

- **Repository:** https://github.com/halajabbanER/movies-watchlist-platform
- **Live Cloud URL:** `https://<your-deployed-app-url>` *(Replace with your live Render / Railway / AWS / Azure deployment URL once published)*
- **Local Access:** `http://localhost:8080/app/` (Spring Boot) or `http://localhost:5173` (Vite Dev Server)


