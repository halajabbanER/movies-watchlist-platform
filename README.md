# CineTrack — Film ve Dizi İzleme Listesi ve İnceleme Platformu

**Ders:** BLM22441 — Web Tasarımı ve Programlama (2026–2027 Güz Yarıyılı)  
**Öğretim Üyesi:** Dr. Öğr. Üyesi Samet Kaya  
**Öğrenci No:** 2121221350  
**Proje Konusu:** Film ve Dizi İzleme Listesi ve İnceleme Platformu  
**GitHub Deposu:** https://github.com/halajabbanER/movies-watchlist-platform

---

## 1. Projenin Amacı ve Kapsamı

**CineTrack**, kullanıcıların **TMDB (The Movie Database)** API'si üzerinden film ve dizileri canlı olarak arayabildiği, kişisel (gizli veya herkese açık) izleme listeleri oluşturabildiği, izleme durumlarını takip edebildiği, 1–10 arası puan verip inceleme yazabildiği ve diğer kullanıcıları takip ederek herkese açık listeleri keşfedebildiği tam kapsamlı (Full-Stack) bir web platformudur. Yönetici (`ROLE_ADMIN`) rolündeki kullanıcılar ise kullanıcı rollerini yönetebilir ve uygunsuz/bildirilen (`flagged`) incelemeleri denetleyebilir.

---

## 2. Teknoloji Yığını ve Mimari

Proje katmanlı mimari (`Controller → Service → Repository → Entity`) ve hibrit ön uç (`Thymeleaf + React.js`) yaklaşımıyla geliştirilmiştir:

### Arka Uç (Back-End)
- **Dil ve Çalışma Ortamı:** Java 21 (Eclipse Temurin JDK 21)
- **Çatı (Framework):** Spring Boot 3.5.16
- **Güvenlik ve Kimlik Doğrulama:** Spring Security (Stateless oturum yönetimi), JWT Bearer Token (`JwtUtil`, `JwtAuthenticationFilter`), BCrypt parola şifreleme, Rol Tabanlı Erişim Kontrolü (`ROLE_USER`, `ROLE_ADMIN`)
- **Harici API Entegrasyonu:** `TmdbService` (`RestClient` ile TMDB API v3 — arama, detaylar, özet, türler, yönetmen, oyuncu kadrosu ve afişler)
- **Hata Yönetimi:** Merkezi `GlobalExceptionHandler`

### Ön Uç (Hibrit Front-End)
- **Sunucu Taraflı (SSR):** Thymeleaf (`src/main/resources/templates/index.html` & `HomeController.java` — `/` rotası)
- **Dinamik Arayüz (SPA):** React 19 + Vite 6 + Bootstrap 5 + Bootstrap Icons (`frontend/` — `/app/` rotası)
- **Ön Uç Modülleri (`frontend/src/`):**
  - `context/AuthContext.jsx` & `services/api.js`: `localStorage` oturum yönetimi ve otomatik `Authorization: Bearer <token>` ekleme
  - `components/layout/LandingPage.jsx`: Ziyaretçiler için TMDB canlı afişli tanıtım sayfası (Açık/Koyu tema uyumlu)
  - `components/auth/AuthScreen.jsx`: Giriş (Login) ve Kayıt (Register) ekranı
  - `components/watchlists/`: İzleme listesi oluşturma, düzenleme (ad ve gizlilik), silme, durum güncelleme (`PLAN_TO_WATCH`, `WATCHING`, `COMPLETED`, `DROPPED`), listeler arası kopyalama ve durum/isim filtreleme
  - `components/tmdb/`: Canlı TMDB arama, koleksiyon seçici / yeni koleksiyon oluşturma penceresi ve `MovieDetailsModal` (hikâye, yönetmen, oyuncu kadrosu, topluluk yorumları ve yorum bildirme)
  - `components/reviews/ReviewsTab.jsx`: 1–10 yıldızlı inceleme yazma, düzenleme ve silme
  - `components/community/CommunityTab.jsx`: Üye dizini, takip etme/bırakma, herkese açık listeleri ve profil detaylarını görüntüleme
  - `components/admin/AdminTab.jsx`: Kullanıcı yönetimi (yetki değiştirme/silme) ve bildirilen incelemeleri denetleme (onaylama/gizleme/silme)

---

## 3. Veritabanı Tasarımı (MySQL 8.4)

Tam SQL şeması [`docs/schema.sql`](docs/schema.sql) dosyasında yer almaktadır. Veritabanı ilişkisel olarak 5 temel tablodan oluşur:

| Tablo | Açıklama ve Önemli Alanlar | İlişkiler |
| :--- | :--- | :--- |
| **`users`** | `id`, `username` (unique), `email` (unique), `password` (BCrypt), `role` (`ROLE_USER` / `ROLE_ADMIN`), `created_at` | Ana kullanıcı tablosu |
| **`watchlists`** | `id`, `user_id`, `title`, `is_public`, `created_at` | `user_id → users.id` (N:1) |
| **`watchlist_items`** | `id`, `watchlist_id`, `tmdb_id`, `media_type` (`MOVIE`/`TV`), `title`, `poster_path`, `status`, `added_at` | `watchlist_id → watchlists.id` (N:1) |
| **`reviews`** | `id`, `user_id`, `tmdb_id`, `media_type`, `media_title`, `rating` (1–10), `content`, `is_flagged`, `is_hidden`, `created_at` | `user_id → users.id` (N:1) |
| **`follows`** | `id`, `follower_id`, `following_id`, `created_at` | `follower_id, following_id → users.id` (N:M) |

---

## 4. Kurulum ve Çalıştırma

### Docker Compose ile Çalıştırma (Önerilen)

Proje kök dizininde aşağıdaki komutları çalıştırın:

```bash
docker compose up -d
docker compose ps
```

Başlatılan servisler:
- **`app`**: Maven + Eclipse Temurin JDK 21 + Spring Boot (`http://localhost:8080`)
- **`mysql`**: MySQL 8.4 (`localhost:3308` → konteyner içi `3306`)

Uygulama loglarını izlemek ve sağlık kontrolü yapmak için:

```bash
docker compose logs -f app
curl http://localhost:8080/api/v1/health
```

Beklenen yanıt:
```json
{"status":"UP"}
```

Durdurmak için:
```bash
docker compose down
```

### Ön Uç (React) Geliştirme ve Derleme

```bash
# Geliştirme sunucusu (port 5173, /api isteklerini 8080'e yönlendirir)
cd frontend
npm install
npm run dev

# Üretim derlemesi (Spring Boot static/app dizinine derler)
npm run build
```

### Testleri Çalıştırma

```bash
docker compose exec app mvn test
```

---

## 5. Erişim Noktaları (URL'ler)

- **Thymeleaf Sunucu Taraflı Sayfa:** `http://localhost:8080/`
- **React Ana Uygulama:** `http://localhost:8080/app/`
- **Sağlık Kontrolü (Health Check):** `http://localhost:8080/api/v1/health`

---

## 6. Güvenlik ve Üretim Ortamı (Deployment)

- Üretim ortamı için [`Dockerfile`](Dockerfile) (çok aşamalı: Node 22 + Maven JDK 21 + JRE 21 Alpine) ve [`docker-compose.prod.yml`](docker-compose.prod.yml) dosyaları hazırlanmıştır.
- Ortam değişkenleri şablonu [`.env.example`](.env.example) dosyasında tanımlıdır (`DB_HOST`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `TMDB_API_KEY`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`).
- Tüm korumalı API uç noktaları JWT Bearer Token gerektirir; yönetici işlemleri (`ROLE_ADMIN`) `SecurityConfig` üzerinden yetkilendirilir.
