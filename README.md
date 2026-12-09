# InColab | Connect. Collaborate. Build Together.

<div align="center">

<img src="atom-logo.png" alt="InColab Logo" width="110" />

### Connect. Collaborate. Build Together.

**A developer collaboration platform to discover talent, showcase projects, build teams, and manage collaboration in one place.**

[![Live Demo](https://img.shields.io/badge/Live-Demo-6C5CE7?style=for-the-badge)](https://incolab.onrender.com)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/ram-vogalaboina/INCOLAB)
[![GitHub Stars](https://img.shields.io/github/stars/ram-vogalaboina/INCOLAB?style=for-the-badge)](https://github.com/ram-vogalaboina/INCOLAB/stargazers)

[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-Framework-000000?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker-Containerization-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![Render](https://img.shields.io/badge/Render-Deployed-46E3B7?logo=render&logoColor=black)](https://render.com/)

**[Live Application](https://incolab.onrender.com) · [Source Code](https://github.com/ram-vogalaboina/INCOLAB) · [Report an Issue](https://github.com/ram-vogalaboina/INCOLAB/issues)**

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Tech Stack](#️-tech-stack)
- [Architecture](#️-architecture)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Docker](#-docker)
- [API Reference](#-api-reference)
- [Authentication Flow](#-authentication-flow)
- [Deployment](#️-deployment)
- [Security](#-security)
- [Roadmap](#️-roadmap)
- [Skills Demonstrated](#-skills-demonstrated)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)

## 📌 Overview

**InColab** is a full-stack developer collaboration platform designed to make it easier for developers to connect, discover opportunities, showcase projects, and work together.

Instead of managing different parts of collaboration across disconnected platforms, InColab brings essential developer networking and project collaboration features into one unified environment.

**Discover → Connect → Collaborate → Build → Ship**

Whether you're a student searching for hackathon teammates, a developer looking for collaboration opportunities, or a project creator building a team, InColab provides a shared space to turn ideas into collaborative projects.

| Audience | Use Case |
|---|---|
| Students | Find teammates for hackathons and academic projects |
| Developers | Showcase skills and discover collaboration opportunities |
| Project Creators | Share ideas and find contributors |
| Open-Source Contributors | Discover projects and collaborate with developers |

## ✨ Features

| Category | Capabilities |
|---|---|
| 👤 Developer Profiles | Personal profiles with skills, bio, experience, profile photos, and portfolio links |
| 🔍 Developer Discovery | Explore developers and find potential collaborators through Team Finder |
| 📢 ProjectsX Community | Share project updates, achievements, and collaboration opportunities |
| 📁 Project Discovery | Explore projects and discover opportunities to contribute |
| 🤝 Collaborative Workspaces | Organize project collaboration in dedicated workspaces |
| ✅ Task Management | Create, assign, and track tasks across project workflows |
| ✉️ Team Invitations | Invite developers to collaborate on projects |
| 💬 Messaging | Communicate directly with collaborators |
| 🔔 Notifications | Stay informed about invitations, tasks, messages, and collaboration activity |
| 🔐 GitHub Integration | Sign in using GitHub OAuth and connect your developer account |

## 📸 Screenshots

Explore the InColab interface through the screenshots below.

> Screenshots will be added here after capturing the final application UI.

### 1. Main Dashboard

<!-- Add dashboard screenshot at: assets/screenshots/dashboard.png -->

`Dashboard Preview`

*Developer overview, profile information, workspace summary, ProjectsX feed, and navigation.*

### 2. Workspace Projects

<!-- Add workspace screenshot at: assets/screenshots/workspace.png -->

`Workspace Preview`

*View and organize projects, monitor project status, and access collaboration features.*

### 3. Create a Project

<!-- Add create-project screenshot at: assets/screenshots/create-project.png -->

`Create Project Preview`

*Create a project by providing its name, description, and required skills.*

### 4. Team Finder

<!-- Add team-finder screenshot at: assets/screenshots/team-finder.png -->

`Team Finder Preview`

*Discover developers and explore potential collaborators.*

### 5. Login Page

<!-- Add login screenshot at: assets/screenshots/login.png -->

`Login Preview`

*Authentication interface with GitHub sign-in.*

### 6. Live Deployment

[Visit the deployed InColab application](https://incolab.onrender.com)

*Production application hosted on Render with MongoDB Atlas as its database.*

## 🛠️ Tech Stack

InColab uses a modular full-stack architecture built with JavaScript technologies.

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose ODM |
| Authentication | GitHub OAuth 2.0, Express Sessions |
| Session Storage | express-session, connect-mongo |
| Security | Environment-based secrets, session protection, token encryption, and applicable rate limiting |
| DevOps | Docker, Docker Compose |
| Development Tools | Git, GitHub, npm, Visual Studio Code |
| Deployment | Render, MongoDB Atlas |

## 🏗️ Architecture

### High-Level Architecture

```mermaid
graph TD
    A[User / Browser] -->|HTTP Requests| B[Frontend]
    B -->|REST API| C[Express Server]
    C --> D[Routes]
    D --> E[Middleware]
    E --> F[Controllers]
    F --> G[Services]
    G --> H[Models / Mongoose]
    H --> I[(MongoDB Atlas)]
    C --> J[connect-mongo]
    C <-->|OAuth| K[GitHub]
```

### Request Flow

```text
User / Browser
      |
      v
Frontend (HTML, CSS, JavaScript)
      |
      v
Express Routes
      |
      v
Middleware
      |
      v
Controllers
      |
      v
Services
      |
      v
Mongoose Models
      |
      v
MongoDB
      |
      v
JSON Response
```

### Design Approach

- **Modular Architecture:** Separates routes, controllers, middleware, services, and models.
- **Separation of Concerns:** Keeps application responsibilities organized.
- **Reusable Components:** Supports easier maintenance and feature development.
- **Database Integration:** Uses MongoDB with Mongoose for data modeling.
- **Secure Authentication:** Integrates GitHub OAuth and session-based authentication.

## 📁 Project Structure

```text
InColab/
│
├── index.html
├── login.html
├── login.css
├── login.js
│
├── auth-client.js
├── collaboration-client.js
├── notifications-client.js
├── projectsx-client.js
├── profile-photo.js
│
├── professional-polish.css
├── projectsx.css
├── atom-logo.png
│
├── backend/
│   ├── server.mjs
│   ├── auth/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   └── tests/
│
├── scripts/
├── Dockerfile
├── docker-compose.yml
├── package.json
├── package-lock.json
├── .env.example
└── README.md
```

## 🚀 Quick Start

Follow these steps to run InColab locally.

### Prerequisites

- Node.js 18 or later
- npm
- Git
- MongoDB local installation or MongoDB Atlas account
- GitHub OAuth application

### 1. Clone the Repository

```bash
git clone https://github.com/ram-vogalaboina/INCOLAB.git
cd INCOLAB
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Example configuration:

```env
APP_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017/incolab

SESSION_SECRET=your_session_secret
TOKEN_ENCRYPTION_KEY=your_encryption_key

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

Use your own credentials and generate strong random secrets. Never commit `.env` or expose credentials publicly.

### 4. Configure GitHub OAuth

1. Open GitHub Settings.
2. Navigate to Developer settings → OAuth Apps.
3. Create a new OAuth application.
4. Configure the local application URLs:

| Setting | Value |
|---|---|
| Homepage URL | `http://localhost:3000` |
| Authorization Callback URL | `http://localhost:3000/auth/github/callback` |

5. Add the generated Client ID and Client Secret to your `.env` file.

### 5. Start the Application

Use the start command configured in `package.json`:

```bash
npm start
```

Open your browser:

```text
http://localhost:3000
```

## 🐳 Docker

InColab includes Docker configuration for containerized development and deployment.

Build and start the containers:

```bash
docker-compose up --build
```

Run in the background:

```bash
docker-compose up -d
```

Stop the containers:

```bash
docker-compose down
```

> Docker requires the appropriate environment variables and database configuration.

## 🔌 API Reference

The backend exposes REST API endpoints for authentication, developer profiles, projects, collaboration, and notifications.

**Base URL (local):**

```text
http://localhost:3000
```

The following is an overview of the API areas. Confirm exact route paths and HTTP methods against the implementation before publishing a complete endpoint reference.

| API Area | Purpose |
|---|---|
| Authentication | Registration, login, logout, session, and GitHub OAuth |
| Developers | Discover developers and manage profile information |
| Projects | Create, retrieve, and manage projects |
| Workspaces | Access shared project collaboration spaces |
| Tasks | Create, assign, and update project tasks |
| ProjectsX | Publish and explore community project posts |
| Invitations | Manage collaboration invitations |
| Messages | Communicate with collaborators |
| Notifications | Retrieve and manage activity notifications |
| GitHub Integration | Connect and synchronize GitHub account information |

## 🔐 Authentication Flow

InColab integrates GitHub OAuth with server-side session management.

```mermaid
sequenceDiagram
    participant U as User
    participant A as InColab
    participant G as GitHub
    participant D as MongoDB

    U->>A: Select GitHub Login
    A->>G: Redirect to OAuth Authorization
    G->>A: Return Authorization Callback
    A->>G: Exchange Authorization Code
    G->>A: Return Access Token
    A->>A: Establish Authenticated Session
    A->>D: Persist Session
    A->>U: Redirect to Dashboard
```

## ☁️ Deployment

InColab is deployed using Render and MongoDB Atlas.

| Component | Service | Status |
|---|---|---|
| Application Hosting | Render | Live |
| Database | MongoDB Atlas | Connected |
| Source Control | GitHub | Active |
| Authentication | GitHub OAuth | Configured |

**Production Application:** [https://incolab.onrender.com](https://incolab.onrender.com)

### Deployment Configuration

1. Push the project repository to GitHub.
2. Create a Web Service on Render.
3. Connect the InColab GitHub repository.
4. Configure the build and start commands from the project configuration.
5. Add production environment variables.
6. Configure MongoDB Atlas as the production database.
7. Set the production GitHub OAuth callback URL:

```text
https://incolab.onrender.com/auth/github/callback
```

8. Deploy and verify the application.

## 🔒 Security

Security considerations incorporated into the application include:

- **Environment Variables:** Sensitive configuration is kept outside committed source code.
- **Session Management:** Uses Express sessions with MongoDB-backed session storage.
- **GitHub OAuth:** Uses an OAuth authorization flow for GitHub authentication.
- **Token Protection:** GitHub token encryption is used where configured.
- **Rate Limiting:** Protects applicable endpoints against excessive requests.
- **Input Validation:** Validates incoming data through application validation logic.
- **Git Hygiene:** Excludes `.env` files and sensitive credentials from version control.

Never publish production credentials, access tokens, database passwords, or encryption keys.

## 🗺️ Roadmap

### ✅ Completed — Version 1.0

- GitHub OAuth authentication
- Developer profiles
- Developer discovery
- ProjectsX community feed
- Project discovery and showcase
- Collaborative workspaces
- Task management
- Team invitations
- Messaging and notifications
- Docker configuration
- Production deployment

### 🚧 Planned — Future Improvements

- Real-time messaging using WebSockets or Socket.IO
- AI-powered teammate recommendations
- Hackathon and event discovery
- Skill endorsements and ratings
- Email notifications
- Dark mode and enhanced mobile experience
- Swagger / OpenAPI documentation
- Postman collection
- GitHub Actions CI/CD integration

## 🎓 Skills Demonstrated

Building InColab provided practical experience in:

| Skill | Implementation |
|---|---|
| Full-Stack Development | Building frontend and backend application features |
| Backend Development | Node.js, Express.js, modular application structure |
| REST API Design | Designing endpoints and handling client-server communication |
| Database Management | MongoDB, Mongoose schemas, and data persistence |
| Authentication | GitHub OAuth 2.0 and session management |
| Security | Environment configuration, session protection, and token handling |
| DevOps | Docker, Docker Compose, and deployment |
| Version Control | Git and GitHub workflows |
| UI/UX Development | Building a user-focused application interface |
| Product Development | Identifying a real collaboration problem and developing a solution |

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome.

1. Fork the repository.
2. Create a feature branch:

```bash
git checkout -b feature/your-feature
```

3. Commit your changes:

```bash
git commit -m "feat: describe your changes"
```

4. Push your branch:

```bash
git push origin feature/your-feature
```

5. Open a Pull Request.

Please keep contributions focused and follow the existing project structure.

## 📄 License

This project is licensed under the MIT License, provided the repository includes the corresponding `LICENSE` file.

See [LICENSE](LICENSE) for details.

## 👨‍💻 Author

<div align="center">

### Ram Vogalaboina

B.Tech — Computer Science and Engineering  
Specialization: Artificial Intelligence & Machine Learning  
SR University

[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=for-the-badge&logo=github)](https://github.com/ram-vogalaboina)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Profile-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/ram-vogalaboina-b51a45387/)
[![Live App](https://img.shields.io/badge/InColab-Live%20App-6C5CE7?style=for-the-badge)](https://incolab.onrender.com)

*"I built InColab to help developers find their people — because great products are never built alone."*

⭐ If you find InColab interesting, consider giving the repository a star!

**Connect. Collaborate. Build Together.**

</div>
