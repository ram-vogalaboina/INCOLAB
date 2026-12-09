# InColab | Developer Collaboration Platform

<p align="center">
  <img src="atom-logo.png" alt="InColab Logo" width="90" />
</p>

<h3 align="center">Connect. Collaborate. Build Together.</h3>

<p align="center">
  A full-stack platform that brings developers, projects, and collaboration opportunities together in one connected workspace.
</p>

<p align="center">
  <a href="https://incolab.onrender.com"><strong>Live Application ↗</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/ram-vogalaboina/INCOLAB"><strong>Source Code</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-Backend-000000?style=flat-square&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=flat-square&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Deployment-Render-46E3B7?style=flat-square&logo=render&logoColor=black" />
</p>

---

## Overview

**InColab** is a full-stack developer collaboration platform designed to make finding teammates, sharing ideas, and building software projects easier.

It combines developer discovery, project sharing, collaborative workspaces, and communication features in a unified environment.

The goal is simple: help developers move beyond individual development and build meaningful projects together.

## Core Features

| Feature | Description |
|---|---|
| Developer Profiles | Showcase technical skills, interests, and professional information. |
| Developer Discovery | Find potential collaborators with relevant technical skills. |
| ProjectsX Community | Share project updates, achievements, and collaboration opportunities. |
| Project Discovery | Explore projects and discover opportunities to contribute. |
| Collaborative Workspaces | Organize shared project activities and information. |
| Task Management | Create and track project tasks. |
| Team Invitations | Invite developers to collaborate on projects. |
| Messaging | Communicate with collaborators. |
| Notifications | Receive updates about relevant collaboration activities. |
| GitHub OAuth | Authenticate securely using GitHub. |
| GitHub Integration | Connect GitHub accounts and access supported development information. |

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | GitHub OAuth, Express Sessions |
| Session Storage | express-session, connect-mongo |
| Security | Password Hashing, Rate Limiting, Token Encryption |
| Tools | Git, GitHub, npm |
| Containerization | Docker, Docker Compose |
| Deployment | Render, MongoDB Atlas |

## Application Architecture

The application follows a modular architecture that separates frontend functionality, backend services, database models, and API routes.

```text
InColab/
│
├── index.html
├── login.html
├── login.css
├── login.js
│
├── backend/
│   ├── server.mjs
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   └── tests/
│
├── scripts/
├── auth-client.js
├── collaboration-client.js
├── notifications-client.js
├── projectsx-client.js
├── profile-photo.js
│
├── professional-polish.css
├── projectsx.css
│
├── Dockerfile
├── docker-compose.yml
├── package.json
├── package-lock.json
├── .env.example
└── README.md
```

## Getting Started

Follow these steps to run InColab locally.

### Prerequisites

- Node.js 18 or later
- npm
- Git
- MongoDB local instance or MongoDB Atlas

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/ram-vogalaboina/INCOLAB.git
```

**2. Open the project directory**

```bash
cd INCOLAB
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env` file in the project root and configure it using `.env.example` as a reference.

```env
APP_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017/incolab
SESSION_SECRET=your_session_secret
TOKEN_ENCRYPTION_KEY=your_encryption_key
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

Use your own credentials and generated security keys. Never upload your actual `.env` file to GitHub.

**5. Configure GitHub OAuth**

Set the local OAuth callback URL in your GitHub OAuth application:

```text
http://localhost:3000/auth/github/callback
```

**6. Start the application**

```bash
npm start
```

Open the application:

http://localhost:3000

## Deployment

InColab is deployed using Render, with MongoDB Atlas providing cloud database services.

<p align="center">
  <a href="https://incolab.onrender.com">
    <img src="https://img.shields.io/badge/Visit_InColab-Live_Application-16A34A?style=for-the-badge" alt="Visit InColab" />
  </a>
</p>

| Component | Service |
|---|---|
| Application Hosting | Render |
| Database Hosting | MongoDB Atlas |
| Version Control | GitHub |
| Authentication | GitHub OAuth |

**Production URL:** https://incolab.onrender.com

## Security Considerations

- Environment variables separate sensitive configuration from application source code.
- MongoDB-backed sessions support persistent session management.
- Password hashing protects stored user credentials.
- Rate limiting helps reduce excessive API requests.
- Token encryption protects supported stored authentication tokens.
- Private configuration files are excluded from version control.

## Screenshots

Visual previews of the application will be added here.

> Add genuine screenshots of your deployed application to showcase its interface and functionality.

| Login | Main Dashboard |
|---|---|
| Add login screenshot | Add dashboard screenshot |

| ProjectsX Community | Collaborative Workspace |
|---|---|
| Add community screenshot | Add workspace screenshot |

## What I Built and Learned

Developing InColab provided practical experience in:

- Building a full-stack application using Node.js and Express.
- Designing and integrating REST API functionality.
- Managing application data with MongoDB and Mongoose.
- Implementing GitHub OAuth authentication.
- Working with sessions and backend security.
- Organizing application code into modular components.
- Deploying a full-stack application to a cloud platform.
- Using Git and GitHub for version control.

## Developer

**Ram Vogalaboina**

B.Tech, Computer Science and Engineering  
Artificial Intelligence & Machine Learning  
SR University

<p>
  <a href="https://github.com/ram-vogalaboina">GitHub</a>
  &nbsp; · &nbsp;
  <a href="https://www.linkedin.com/in/ram-vogalaboina-b51a45387/">LinkedIn</a>
</p>

---

<p align="center">
  <strong>InColab — Where Developers Build Together.</strong>
  <br />
  <sub>Designed and developed with a focus on collaboration and engineering.</sub>
</p>