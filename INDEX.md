# MEDIA OFFICINE — Index & architecture

Plateforme BtoB connectant **laboratoires pharmaceutiques** et **pharmacies** pour améliorer la vente des produits en officine.  
Outil métier utilisé chaque semaine par les pharmaciens — **pas un site vitrine**.

---

## 1. Utilisateurs & rôles

| Rôle | Accès | Modèle |
|------|--------|--------|
| **Pharmacie** | Consultation gratuite | Lecture : dashboard, mediaplanning, fiches produits, merchandising, catalogue |
| **Laboratoire** | Publication via abonnement | Lecture + écriture : publication campagnes, produits, supports merchandising |
| **Admin** | Gestion plateforme | Tout : utilisateurs, abonnements, modération, config |

---

## 2. Pages & parcours (navigation ≤ 3 clics)

| Page | Rôle | Contenu principal |
|------|------|-------------------|
| **Dashboard** | Central | Produits en pub, opportunités de la semaine, nouveautés, alertes merchandising |
| **Mediaplanning** | Tous | Calendrier interactif, filtres (média, labo, catégorie), fiche produit en 1 clic |
| **Fiches Produits** | Tous | Arguments de vente, bénéfices, cible, vidéo, documents téléchargeables |
| **Outils Merchandising** | Tous | Bibliothèque de supports, téléchargement rapide |
| **Catalogue / Commande** | Tous | Accès catalogue, lien commande, contact laboratoire |

---

## 3. Contraintes UX

- Design **moderne type SaaS**
- **Navigation en 3 clics max**
- Interface **très visuelle**
- **Dashboard = page centrale** (entrée principale)

---

## 4. Stack technique proposée

| Couche | Techno | Rôle |
|--------|--------|------|
| Frontend | **Next.js 14+** (App Router), React, TypeScript | SSR, routing, composants |
| UI | **Tailwind CSS**, composants (shadcn/ui ou équivalent) | Design system, rapidité |
| State / Data | **React Query (TanStack Query)** + **Zustand** si besoin | Données serveur + state local |
| Backend | **Next.js API Routes** ou **Node (Fastify/Express)** | API REST ou tRPC |
| Base de données | **PostgreSQL** (Supabase, Neon ou self-hosted) | Données métier |
| ORM | **Prisma** | Modèle, migrations, typage |
| Auth | **NextAuth.js** ou **Clerk** | Rôles, sessions, SSO possible |
| Fichiers | **S3-compatible** (Vercel Blob, AWS S3, Cloudflare R2) | Vidéos, PDF, visuels |
| Hébergement | **Vercel** (front) + **DB hébergée** | Scalable, CI/CD |

---

## 5. Arborescence projet (structure propre)

```
media-officine/
├── .env.local
├── .env.example
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
├── postcss.config.js
├── INDEX.md                 # Ce fichier
├── index.html               # Point d’entrée web (optionnel)
│
├── prisma/
│   ├── schema.prisma        # Modèle BDD
│   └── migrations/
│
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Layout racine
│   │   ├── page.tsx         # Redirige vers /dashboard
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   └── (dashboard)/
│   │       ├── layout.tsx   # Sidebar + header
│   │       ├── dashboard/
│   │       │   └── page.tsx
│   │       ├── mediaplanning/
│   │       │   └── page.tsx
│   │       ├── produits/
│   │       │   ├── page.tsx
│   │       │   └── [slug]/
│   │       │       └── page.tsx
│   │       ├── merchandising/
│   │       │   └── page.tsx
│   │       └── catalogue/
│   │           └── page.tsx
│   │
│   ├── components/
│   │   ├── ui/              # Boutons, inputs, cards, modales
│   │   ├── layout/          # Sidebar, Header, Footer
│   │   ├── dashboard/       # Blocs dashboard (opportunités, alertes…)
│   │   ├── mediaplanning/   # Calendrier, filtres, cartes campagnes
│   │   ├── products/        # Fiche produit, liste, preview
│   │   ├── merchandising/   # Grille supports, téléchargement
│   │   └── catalogue/       # Liste catalogue, lien commande
│   │
│   ├── lib/
│   │   ├── db.ts            # Prisma client
│   │   ├── auth.ts          # Config auth
│   │   └── utils.ts
│   │
│   ├── hooks/               # useProducts, useCampaigns, etc.
│   ├── types/               # Types TS (Product, Campaign, User…)
│   └── styles/
│       └── globals.css
│
└── public/
    ├── images/
    └── favicon.ico
```

---

## 6. Modèle de base de données (Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  PHARMACY
  LABORATORY
  ADMIN
}

model User {
  id            String   @id @default(cuid())
  email         String   @unique
  name          String?
  role          Role
  pharmacyId    String?  @unique
  laboratoryId  String?  @unique
  emailVerified DateTime?
  image         String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  pharmacy   Pharmacy?   @relation(fields: [pharmacyId], references: [id])
  laboratory Laboratory? @relation(fields: [laboratoryId], references: [id])
  accounts   Account[]
  sessions   Session[]
}

model Pharmacy {
  id        String   @id @default(cuid())
  name      String
  address   String?
  city      String?
  rpps      String?  @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  users User[]
}

model Laboratory {
  id          String   @id @default(cuid())
  name        String
  subscriptionEndsAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  users          User[]
  products       Product[]
  campaigns      Campaign[]
  merchandising  MerchandisingSupport[]
}

model Product {
  id           String   @id @default(cuid())
  name         String
  slug         String   @unique
  laboratoryId String
  description  String?
  target       String?   // cible
  benefits     String?   // bénéfices (texte ou JSON)
  salesArgs    String?   // arguments de vente (texte ou JSON)
  videoUrl     String?
  category     String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  laboratory    Laboratory  @relation(fields: [laboratoryId], references: [id], onDelete: Cascade)
  documents     Document[]
  campaigns     CampaignProduct[]
  merchandising MerchandisingSupport[]
}

model Document {
  id        String   @id @default(cuid())
  productId String
  name      String
  url       String
  type      String?  // pdf, doc, etc.
  createdAt DateTime @default(now())

  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)
}

model Campaign {
  id           String   @id @default(cuid())
  laboratoryId String
  name         String
  startDate    DateTime
  endDate      DateTime
  media        String?  // TV, presse, digital, etc.
  category     String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  laboratory Laboratory        @relation(fields: [laboratoryId], references: [id], onDelete: Cascade)
  products  CampaignProduct[]
}

model CampaignProduct {
  id         String   @id @default(cuid())
  campaignId String
  productId  String

  campaign Campaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)
  product  Product  @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([campaignId, productId])
}

model MerchandisingSupport {
  id         String   @id @default(cuid())
  productId  String?
  laboratoryId String
  name       String
  url        String
  type       String?  // affiche, PLV, etc.
  createdAt  DateTime @default(now())

  product    Product?   @relation(fields: [productId], references: [id], onDelete: SetNull)
  laboratory Laboratory @relation(fields: [laboratoryId], references: [id], onDelete: Cascade)
}

// NextAuth.js (optionnel)
model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}
```

---

## 7. Composants principaux (mapping pages)

| Zone | Composants |
|------|------------|
| **Layout** | `Sidebar`, `Header`, `UserMenu`, `NavLink` |
| **Dashboard** | `DashboardHero`, `ProductsInCampaign`, `WeeklyOpportunities`, `NewReleases`, `MerchandisingAlerts` |
| **Mediaplanning** | `Calendar`, `CampaignFilters` (média, labo, catégorie), `CampaignCard`, `ProductQuickView` |
| **Fiches Produits** | `ProductHeader`, `ProductVideo`, `ProductBenefits`, `ProductDocuments`, `ProductCta` (catalogue / contact) |
| **Merchandising** | `SupportGrid`, `SupportCard`, `DownloadButton`, `FilterBar` |
| **Catalogue** | `CatalogueList`, `ProductRow`, `OrderLink`, `LabContact` |

---

## 8. Résumé

- **Produit** : SaaS BtoB, UX rapide et orientée action.
- **Cible** : Pharmaciens (consultation) + Laboratoires (publication).
- **Central** : Dashboard ; tout accessible en ≤ 3 clics.
- **Tech** : Next.js, TypeScript, Prisma, PostgreSQL, auth par rôles.
- **Structure** : Dossier `src/` avec `app/`, `components/`, `lib/`, `types/`, `hooks/`.

Ce document sert d’**index** et de référence pour l’architecture MEDIA OFFICINE.
