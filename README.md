# InColab — Developer Collaboration Platform

<div align="center">

<img src="atom-logo.png" alt="InColab Logo" width="110" />

# InColab

### Connect. Collaborate. Build Together.

A full-stack developer collaboration platform to discover talent, showcase projects, build teams, and manage collaboration in one place.

[**Live Demo**](https://incolab.onrender.com) · [**GitHub Repository**](https://github.com/ram-vogalaboina/INCOLAB) · [**Report an Issue**](https://github.com/ram-vogalaboina/INCOLAB/issues)

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-Backend-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![【entity-MongoDB¦canonical_name=MongoDB】](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Docker](https://img.shields.io/badge/Docker-Containerization-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![Render](https://img.shields.io/badge/Deployed_on-Render-46E3B7?logo=render&logoColor=black)](https://incolab.onrender.com)
**Live Application:** https://incolab.onrender.com

</div>

---



---

##  Overview
InColab is a full-stack developer collaboration platform built to turn ideas into teams — and teams into shipped products.

Today, developers juggle multiple platforms just to collaborate — one for networking, another for project discovery, another for team formation, and another for task management. The process is fragmented, slow, and frustrating.

InColab solves this by bringing the entire collaboration journey into one unified workspace.

Discover → Connect → Collaborate → Build → Ship

From finding the right teammate, to showcasing your project, to managing tasks and shipping together — everything happens in one place.


**Discover → Connect → Collaborate → Build → Ship**

Whether you're a student looking for hackathon teammates, a developer exploring collaboration opportunities, or a project creator searching for contributors, InColab provides a shared space to turn ideas into collaborative projects.

### Who is InColab for?

| Audience | Use Case |
|---|---|
| Students | Find teammates for academic projects and hackathons |
| Developers | Showcase skills and discover collaboration opportunities |
| Project Creators | Share ideas and find contributors |
| Open-Source Contributors | Discover projects and connect with developers |

## ✨ Key Features

| Feature | Description |
|---|---|
| 👤 Developer Profiles | Create profiles with skills, bios, experience, profile photos, and portfolio links. |
| 🔍 Developer Discovery | Explore developers and find potential collaborators through Team Finder. |
| 📢 ProjectsX Community | Share project updates, achievements, and collaboration opportunities. |
| 📁 Project Discovery | Showcase projects and explore opportunities to contribute. |
| 🤝 Collaborative Workspaces | Organize project collaboration in dedicated workspaces. |
| ✅ Task Management | Create, assign, and track tasks across project workflows. |
| ✉ Team Invitations | Invite developers to collaborate on projects. |
| 💬 Messaging | Communicate directly with project collaborators. |
| 🔔 Notifications | Receive updates about invitations, tasks, messages, and activity. |
| 🔐 GitHub Integration | Authenticate through GitHub OAuth and connect your developer account. |

## 📸 Screenshots

Explore the InColab interface.

> 

### 1. Main Dashboard

## Screenshots


## 📸 Screenshots

Explore the InColab interface.

### 1. Main Dashboard

![Dashboard](assets/screenshots/dashboard.png)

*Developer overview, profile information, workspace summary, ProjectsX feed, and navigation.*

### 2. Collaborative Workspace

![Collaborative Workspace](assets/screenshots/workspace.png)

*View projects, organize collaboration, and access workspace features.*

### 3. Create a Project

![Create a Project](assets/screenshots/create-project.png)

*Create projects by providing a name, description, and required skills.*

### 4. Team Finder

![Team Finder](assets/screenshots/team-finder.png)

*Discover developers and explore potential collaborators.*

### 5. Login Page

![Login Page](assets/screenshots/login.png)

*Authentication interface with GitHub sign-in.*

### 6. Live Application

![Live Application](assets/screenshots/deploy.png)

*InColab deployed on Render with MongoDB Atlas.*


### 6. Live Application

![Live Application](screenshots/deploy.png)

*Preview of the deployed InColab application.*

### 6. Live Application

![Deployment](screenshots/deploy.png)

*InColab deployed on Render with MongoDB Atlas.*

**Screenshot setup:** Create the `assets/screenshots/` folder in your repository and add the six images using the exact filenames shown above. The images will then appear in this section.

## 🛠 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose ODM |
| Authentication | GitHub OAuth 2.0, Express Sessions |
| Session Storage | express-session, connect-mongo |
| Security | Environment-based secrets, session protection, token handling, rate limiting |
| DevOps | Docker, Docker Compose |
| Development Tools | Git, GitHub, npm, Visual Studio Code |
| Deployment | Render, MongoDB Atlas |

## 🏗 Architecture

### High-Level Architecture

```mermaid
graph TD
    A[User / Browser] -->|HTTP Requests| B[Frontend]
    B -->|REST API Requests| C[Express Server]
    C --> D[Routes]
    D --> E[Middleware]
    E --> F[Controllers]
    F --> G[Services]
    G --> H[Models / Mongoose]
    H --> I[(MongoDB Atlas)]
    C <--> J[Session Store]
    C <--> K[GitHub OAuth]
```

### Request Flow

```text
User / Browser
      ↓
Frontend — HTML, CSS, JavaScript
      ↓
Express Server
      ↓
Routes and Middleware
      ↓
Controllers
      ↓
Services
      ↓
Mongoose Models
      ↓
MongoDB
      ↓
JSON Response
      ↓
Frontend Updates
```

### Design Principles

- **Modular Architecture:** Separates routes, controllers, middleware, services, and models.
- **Separation of Concerns:** Keeps application responsibilities organized.
- **Maintainability:** Uses a structured backend to support future improvements.
- **Database Integration:** Uses MongoDB with Mongoose for data modeling and persistence.
- **Authentication:** Integrates GitHub OAuth and session-based authentication.

## 📁 Project Structure

```text
InColab/
      ↓
├── index.html — Main Dashboard
├── login.html / login.css / login.js — Login Page
      ↓
├── auth-client.js — Auth Logic
├── collaboration-client.js — Workspace Logic
├── notifications-client.js — Notifications
├── projectsx-client.js — ProjectsX Feed
├── profile-photo.js — Profile Photo
      ↓
├── professional-polish.css
├── projectsx.css
      ↓
├── assets/
│   └── screenshots/
│       ├── dashboard.png
│       ├── workspace.png
│       ├── create-project.png
│       ├── team-finder.png
│       ├── login.png
│       └── deploy.png
      ↓
├── backend/
│   ├── server.mjs — Entry Point
│       ↓
│   ├── routes/ — API Routes
│       ↓
│   ├── middleware/ — Auth, Rate Limit, Validation
│       ↓
│   ├── controllers/ — Business Logic
│       ↓
│   ├── services/ — GitHub, Notifications
│       ↓
│   ├── models/ — Mongoose Schemas
│       ↓
│   ├── validators/ — Input Validation
│       ↓
│   └── tests/ — Unit & Integration Tests
      ↓
├── scripts/
├── Dockerfile
├── docker-compose.yml
├── package.json
├── .env.example
└── README.md
```

## 🚀 Getting Started

Follow these steps to run InColab locally.

### Prerequisites

Install the following:

- [Node.js 18 or later](https://nodejs.org/)
- npm
- [Git](https://git-scm.com/)
- MongoDB local installation or a MongoDB Atlas account
- A GitHub OAuth application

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

Create a `.env` file in the project root, using `.env.example` as a reference.

Configure the required variables:

```env
APP_URL=http://localhost:3000

MONGODB_URI=mongodb://127.0.0.1:27017/incolab

SESSION_SECRET=your_session_secret
TOKEN_ENCRYPTION_KEY=your_encryption_key

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

Use your own credentials and generate strong random secrets. Configure every required variable from the application's environment configuration.

**Important:** Never commit `.env` or expose private credentials in your repository.

### 4. Configure GitHub OAuth

1. Open GitHub Settings.
2. Navigate to **Developer settings → OAuth Apps**.
3. Create a new OAuth application.
4. Configure the local application details:

| Setting | Value |
|---|---|
| Homepage URL | `http://localhost:3000` |
| Authorization Callback URL | `http://localhost:3000/auth/github/callback` |

5. Add the generated Client ID and Client Secret to your `.env` file.

### 5. Start the Application

```bash
npm start
```

Open the application locally:

**http://localhost:3000**

> `localhost` is your own computer. Other users can access the deployed application through the live demo link.

## 🐳 Docker Setup

Build and start the application using Docker Compose:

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

Ensure the required environment variables and database configuration are available to the containers.

## 🔌 API Overview

InColab uses a REST-style backend built with Node.js and Express.js. The backend is organized into route, controller, middleware, service, and model layers.

| API Area | Purpose |
|---|---|
| Authentication | Registration, login, logout, session, and GitHub OAuth |
| Developer Profiles | Profile information and developer discovery |
| Projects | Project creation, listing, and management |
| ProjectsX | Community posts and collaboration opportunities |
| Workspaces | Shared project collaboration |
| Tasks | Task creation, assignment, and tracking |
| Invitations | Team invitations and collaboration requests |
| Messages | Communication between collaborators |
| Notifications | Updates related to application activity |
| GitHub Integration | Connected account and repository information |

*For the exact endpoint paths, HTTP methods, and request parameters, refer to the route files in `backend/routes/`.*

## 🔐 Authentication Flow

InColab uses GitHub OAuth for developer authentication.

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

## ☁ Deployment

InColab is deployed using Render and MongoDB Atlas.

| Component | Service | Deployment |
|---|---|---|
| Application Hosting | Render | Live |
| Database | MongoDB Atlas | Connected |
| Source Control | GitHub | Repository hosted |
| Authentication | GitHub OAuth | Configured |

### Production Application

**https://incolab.onrender.com**

### Deploy Your Own Instance

1. Push the project repository to GitHub.
2. Create a Web Service on [Render](https://render.com/).
3. Connect your GitHub repository.
4. Configure the build and start commands according to `package.json`.
5. Add the required production environment variables.
6. Configure MongoDB Atlas as the production database.
7. Set the GitHub OAuth production callback URL:

```text
https://incolab.onrender.com/auth/github/callback
```

8. Deploy and verify the application.

## 🔒 Security

Security considerations implemented in the application include:

- **Environment Variables:** Sensitive configuration is kept outside committed source code.
- **Session Management:** Express sessions with MongoDB-backed session storage.
- **GitHub OAuth:** Authentication through GitHub's OAuth authorization flow.
- **Token Protection:** Token encryption where configured by the application.
- **Rate Limiting:** Request controls to help protect against excessive requests.
- **Input Validation:** Validation logic for incoming application data.
- **Git Hygiene:** Private environment files and credentials are excluded from version control.

Never publish production credentials, access tokens, or encryption keys.


### Completed — Version 1.0

🎯 Real-World Impact
01
GitHub OAuth Authentication

OAuth 2.0 + Express Sessions + Encrypted Tokens
Login in 5 seconds, zero password friction, bank-level session security
02
Developer Profiles

Skills, bio, experience, photo, portfolio links
Every developer gets a professional, shareable identity
03
Developer Discovery

Team Finder — filter by skill, stack & interest
Find your perfect teammate in minutes, not weeks
04
ProjectsX Community

Feed for updates, achievements & collaboration calls
A living community where ideas get attention
05
Project Discovery

Showcase projects, explore live projects
Great ideas no longer die without builders
06
Collaborative Workspaces

Dedicated workspace per project
One hub for docs, discussions & team work

Docker

Dockerfile + Docker Compose
Run entire app in one command, anywhere


Production Deployment

Render + MongoDB Atlas, live 24/7
Real users can use it right now, worldwide





## 🎓 Skills Demonstrated

| Skill | Implementation |
|---|---|
| Full-Stack Development | Building frontend and backend application features |
| Backend Development | Node.js, Express.js, and modular architecture |
| REST API Development | Client-server communication and API integration |
| Database Management | MongoDB, Mongoose schemas, and data persistence |
| Authentication | GitHub OAuth 2.0 and session management |
| Security Practices | Environment configuration, session protection, and token handling |
| DevOps | Docker, Docker Compose, and deployment |
| Version Control | Git and GitHub workflows |
| UI/UX Development | Designing a user-focused application interface |
| Product Development | Building a platform around a real developer collaboration problem |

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

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.



<div align="left">

##  Author

### Ram Vogalaboina

B.Tech — Computer Science and Engineering  
Specialization: Artificial Intelligence & Machine Learning  
SR University

[GitHub](https://github.com/ram-vogalaboina) · [LinkedIn](https://www.linkedin.com/in/ram-vogalaboina-b51a45387/) · [Live Application](https://incolab.onrender.com)

*"I built InColab to help developers find their people — because great products are never built alone."*





</div>
 