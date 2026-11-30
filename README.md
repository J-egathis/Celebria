<p align="center">
  <img src="./assets/readme/hero-banner.svg" alt="Celebria — Digital Wedding Invitation Studio" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-F57799?style=for-the-badge&logo=react&logoColor=161616" alt="React 19" />&nbsp;
  <img src="https://img.shields.io/badge/Vite-8-FB9B8F?style=for-the-badge&logo=vite&logoColor=161616" alt="Vite 8" />&nbsp;
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-FDC3A1?style=for-the-badge&logo=tailwindcss&logoColor=161616" alt="Tailwind CSS v4" />&nbsp;
  <img src="https://img.shields.io/badge/Node.js-Express_5-FFF7CD?style=for-the-badge&logo=express&logoColor=161616" alt="Express 5" />&nbsp;
  <img src="https://img.shields.io/badge/MySQL-mysql2-F57799?style=for-the-badge&logo=mysql&logoColor=161616" alt="MySQL" />&nbsp;
  <img src="https://img.shields.io/badge/Framer_Motion-UI-FB9B8F?style=for-the-badge&logo=framer&logoColor=161616" alt="Framer Motion" />
</p>

<p align="center">
  <a href="#overview"><strong>Overview</strong></a> &nbsp;•&nbsp;
  <a href="#features"><strong>Features</strong></a> &nbsp;•&nbsp;
  <a href="#architecture"><strong>Architecture</strong></a> &nbsp;•&nbsp;
  <a href="#tech-stack"><strong>Tech Stack</strong></a> &nbsp;•&nbsp;
  <a href="#installation"><strong>Installation</strong></a> &nbsp;•&nbsp;
  <a href="#api-reference"><strong>API Reference</strong></a> &nbsp;•&nbsp;
  <a href="#developer"><strong>Developer</strong></a>
</p>

<p align="center">
  <img src="./assets/readme/divider.svg" alt="Divider" width="100%" />
</p>

<a id="overview"></a>

## ✨ Overview

**Celebria** is a modern full-stack **Digital Wedding Invitation Studio** built with **React 19, Vite, Tailwind CSS v4, Node.js, Express 5, and MySQL**. It transforms static HTML wedding templates into interactive, customizable, and instantly publishable digital invitations — complete with custom shareable URLs, Google Maps synchronization, countdown timers, photo uploads, a personal User Dashboard, and a Visual Template Builder for admins.

<p align="center">
  <img src="./assets/readme/brand-palette.svg" alt="Celebria Brand Color Palette" width="100%" />
</p>

<a id="features"></a>

## 💎 Core Features

<p align="center">
  <img src="./assets/readme/features-showcase.svg" alt="Celebria Core Features" width="100%" />
</p>

<p align="center">
  <img src="./assets/readme/divider.svg" alt="Divider" width="100%" />
</p>

<a id="architecture"></a>

## 🏗️ System Architecture & Workflow

<p align="center">
  <img src="./assets/readme/architecture.svg" alt="Celebria System Architecture" width="100%" />
</p>

### 🧭 Platform Journeys

| Stage | 💍 Couple / User Journey | 🛡️ Admin Journey |
| :--- | :--- | :--- |
| **01. Setup** | Register or log in via JWT-secured auth | Sign in to role-protected `/admin` console |
| **02. Templates** | Browse curated collections & live HTML previews | Upload `.ZIP` HTML templates, thumbnails & videos |
| **03. Mapping** | Customize names, dates, venues, maps & photos | Visually click & tag editable regions in Visual Builder |
| **04. Publishing** | Publish to a unique `/invite/bride-weds-groom` URL | Feature templates (`Star`) & inspect all live invites |
| **05. Management** | Re-edit saved designs, preview, or delete in Dashboard | Search by name/email/slug, filter by date & bulk delete |

<p align="center">
  <img src="./assets/readme/divider.svg" alt="Divider" width="100%" />
</p>

<a id="tech-stack"></a>

## 🛠️ Tech Stack

<p align="center">
  <img src="./assets/readme/tech-stack.svg" alt="Celebria Tech Stack" width="100%" />
</p>

<p align="center">
  <img src="./assets/readme/divider.svg" alt="Divider" width="100%" />
</p>

## 📂 Project Structure

```text
Celebria/
├── assets/
│   └── readme/                            # Custom Celebria-themed animated SVG visuals
├── backend/
│   ├── middleware/
│   │   └── auth.js                        # JWT verification & admin role middleware
│   ├── routes/
│   │   ├── auth.js                        # Auth, user listing, single & bulk delete
│   │   ├── templates.js                   # ZIP extraction, Visual Builder & Cheerio renderer
│   │   └── invites.js                     # Slug publishing, User Dashboard & admin invites
│   ├── db.js                              # MySQL connection pool (mysql2/promise)
│   ├── schema.sql                         # Database schema (users, templates, published_invites)
│   ├── server.js                          # Express 5 server & static asset delivery
│   ├── .env.example                       # Environment configuration template
│   └── package.json
├── frontend/
│   ├── public/                            # Static editorial media & icons
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminDashboard.jsx         # Template manager, user & invite filters + bulk delete
│   │   │   ├── TemplateBuilder.jsx        # Visual DOM selector & editable field mapper
│   │   │   ├── CustomizePage.jsx          # Live form editor with persistent data & iframe preview
│   │   │   ├── UserDashboard.jsx          # Saved designs hub (Edit, Live View & Delete)
│   │   │   ├── InvitePage.jsx             # Dynamic template HTML preview viewer
│   │   │   ├── PublishedInvitePage.jsx    # Public shareable invite microsite renderer
│   │   │   ├── CollectionPage.jsx         # Categorized invitation catalog
│   │   │   └── Hero.jsx, Navbar.jsx, TheEdit.jsx, Pricing.jsx, FAQ.jsx, Footer.jsx
│   │   ├── App.jsx                        # React Router v7 application routes
│   │   ├── index.css                      # Tailwind CSS v4 & Celebria Brand Palette tokens
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
└── README.md
```

<p align="center">
  <img src="./assets/readme/divider.svg" alt="Divider" width="100%" />
</p>

<a id="installation"></a>

## 🚀 Quick Start & Installation

### 1. Prerequisites

- **Node.js** `v18+` (recommended `v20+`)
- **MySQL** `v8.0+`
- **npm** `v9+`

### 2. Clone the Repository

```bash
git clone https://github.com/J-egathis/Celebria.git
cd Celebria
```

### 3. Configure MySQL Database

Import the schema into your local MySQL server:

```bash
mysql -u root -p < backend/schema.sql
```

### 4. Setup & Run the Backend

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your local credentials:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=celebria_db
JWT_SECRET=your_jwt_secret_key
```

Start the Express API server:

```bash
node server.js
```

> Backend runs at **`http://localhost:5000`**

### 5. Setup & Run the Frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

> Frontend runs at **`http://localhost:5173`**

<p align="center">
  <img src="./assets/readme/divider.svg" alt="Divider" width="100%" />
</p>

<a id="api-reference"></a>

## 🔌 REST API Reference

### 🔐 Authentication & Users (`/api/auth`)

| Method | Endpoint | Access | Description |
| :---: | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user or admin & issue JWT |
| `GET` | `/api/auth/users` | Admin | Retrieve all registered users |
| `DELETE` | `/api/auth/users/:id` | Admin | Delete a single user account |
| `POST` | `/api/auth/users/bulk-delete` | Admin | Bulk delete selected user accounts |

### 🎨 Templates & Visual Builder (`/api/templates`)

| Method | Endpoint | Access | Description |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/templates` | Public | List all available invitation templates |
| `GET` | `/api/templates/:id` | Public | Get template metadata & editable fields |
| `POST` | `/api/templates` | Admin | Upload thumbnail, video & `.ZIP` HTML template |
| `PUT` | `/api/templates/:id/star` | Admin | Toggle featured (`is_starred`) status |
| `DELETE` | `/api/templates/:id` | Admin | Delete template record & extracted folder on disk |
| `POST` | `/api/templates/:id/apply-builder` | Admin | Save visually mapped editable DOM fields |
| `GET` | `/api/templates/render/preview` | Public | Dynamically render customized HTML via Cheerio |
| `POST` | `/api/templates/upload-photo` | User | Upload customized couple/event images |

### 💌 Published Invitations (`/api/invites`)

| Method | Endpoint | Access | Description |
| :---: | :--- | :---: | :--- |
| `POST` | `/api/invites/publish` | User | Save & publish invite with unique `url_slug` |
| `GET` | `/api/invites/my-invites` | User | Fetch logged-in user's saved invites |
| `GET` | `/api/invites/mine/:template_id` | User | Load saved customization JSON for re-editing |
| `GET` | `/api/invites/:slug` | Public | Fetch published invitation by shareable slug |
| `GET` | `/api/invites/admin/all` | Admin | List all user-published invitations |
| `DELETE` | `/api/invites/:id` | User / Admin | Delete a published invitation |
| `POST` | `/api/invites/bulk-delete` | User / Admin | Bulk delete selected published invitations |

<p align="center">
  <img src="./assets/readme/divider.svg" alt="Divider" width="100%" />
</p>

<a id="developer"></a>

## 👨‍💻 Developer Profile

<p align="center">
  <a href="https://github.com/J-egathis" target="_blank" rel="noopener noreferrer">
    <img src="./assets/readme/developer-profile.svg" alt="Jegathis M — Full Stack Developer And Software Developer" width="100%" />
  </a>
</p>

<div align="center">

| Field | Details |
| :---: | :--- |
| **👤 Name** | **Jegathis M** |
| **💼 Role** | **Full Stack Developer And Software Developer** |
| **🔗 Profile** | **[J-egathis (Jegathis M)](https://github.com/J-egathis)** |

<br />

<a href="https://github.com/J-egathis">
  <img src="https://img.shields.io/badge/GitHub-J--egathis-F57799?style=for-the-badge&logo=github&logoColor=161616" alt="GitHub Profile J-egathis" />
</a>&nbsp;&nbsp;
<a href="https://github.com/J-egathis/Celebria">
  <img src="https://img.shields.io/badge/Repository-Celebria-FDC3A1?style=for-the-badge&logo=git&logoColor=161616" alt="Celebria Repository" />
</a>

</div>

<br />

<p align="center">
  <img src="./assets/readme/footer-wave.svg" alt="Celebria Animated Footer" width="100%" />
</p>
