# InColab — Developer Collaboration Platform

<p align="center">
  <img src="atom-logo.png" alt="InColab Logo" width="100" />
</p>

<h3 align="center">Connect. Collaborate. Create.</h3>

<p align="center">
  A unified collaboration platform empowering developers to connect, discover opportunities, and build meaningful projects together.
</p>

<p align="center">
  <a href="https://incolab.onrender.com"><strong>Explore Live Application ↗</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/ram-vogalaboina/INCOLAB"><strong>View Source Code</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-Live-success?style=flat-square" alt="Live Project" />
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-Backend-000000?style=flat-square&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Deployment-Render-46E3B7?style=flat-square&logo=render&logoColor=black" alt="Render" />
</p>

---

## Overview

**InColab** is a full-stack developer collaboration platform designed to bring developers, ideas, and projects into one connected ecosystem.

It provides a centralized environment for discovering developers, showcasing work, exploring collaboration opportunities, managing shared projects, and coordinating development activities.

By combining developer networking with practical project management capabilities, InColab aims to make collaborative software development more accessible, structured, and productive.

## Key Features

| Feature | Description |
|---|---|
| **Developer Profiles** | Build and manage profiles highlighting technical skills and professional interests. |
| **Project Discovery** | Explore projects and identify opportunities to contribute and collaborate. |
| **ProjectsX Community** | Share development achievements, project updates, and collaboration opportunities. |
| **Collaborative Workspaces** | Organize project information and coordinate team activities. |
| **Task Management** | Create, assign, and track tasks throughout project development. |
| **Developer Discovery** | Discover potential collaborators based on technical skills and interests. |
| **Team Invitations** | Invite developers and manage project collaboration. |
| **Messaging** | Communicate with collaborators within the platform. |
| **Notifications** | Stay informed about invitations, updates, and collaboration activities. |
| **GitHub Authentication** | Sign in through GitHub OAuth. |
| **GitHub Integration** | Connect GitHub accounts and synchronize supported development information. |

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | GitHub OAuth, Express Sessions |
| Session Management | express-session, connect-mongo |
| Security | Password Hashing, Rate Limiting, Token Encryption |
| Development Tools | Git, GitHub, npm |
| Containerization | Docker, Docker Compose |
| Deployment | Render |
| Cloud Database | MongoDB Atlas |

## System Architecture

InColab follows a modular full-stack architecture that separates the client interface, server-side application logic, data models, and supporting services.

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
│   └── keygen.mjs
│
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

## Local Development Setup

Follow the instructions below to run InColab in a local development environment.

### Prerequisites

Ensure the following tools are installed:

- Node.js 18 or later
- npm
- Git
- MongoDB local instance or MongoDB Atlas account

### 1. Clone the Repository

```bash
git clone https://github.com/ram-vogalaboina/INCOLAB.git
```

### 2. Navigate to the Project Directory

```bash
cd INCOLAB
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Configure the required environment variables:

```env
APP_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017/incolab
SESSION_SECRET=your_session_secret
TOKEN_ENCRYPTION_KEY=your_encryption_key
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

Use your own credentials and generated security keys. Never commit your actual `.env` file or expose private credentials.

### 5. Configure GitHub OAuth

Create or configure a GitHub OAuth application with the following local callback URL:

```text
http://localhost:3000/auth/github/callback
```

### 6. Start the Application

```bash
npm start
```

Access the application at:

**http://localhost:3000**

## Production Deployment

InColab is deployed on **Render**, with **MongoDB Atlas** providing cloud database services.

<p align="center">
  <a href="https://incolab.onrender.com">
    <img src="https://img.shields.io/badge/OPEN_INCOLAB-Live_Application-16A34A?style=for-the-badge" alt="Open InColab" />
  </a>
</p>

| Component | Deployment |
|---|---|
| Application Hosting | Render |
| Database Hosting | MongoDB Atlas |
| Source Code Management | GitHub |
| Authentication Provider | GitHub OAuth |

**Live Application:** https://incolab.onrender.com

## Security & Reliability

Security is incorporated into the application's backend and configuration practices.

- Environment variables keep sensitive configuration separate from source code.
- MongoDB-backed session storage supports persistent session management.
- Password hashing helps protect user credentials.
- Rate limiting helps mitigate excessive API requests.
- Token encryption protects supported stored authentication tokens.
- Sensitive configuration files are excluded from public version control.

## Application Screenshots

Explore the InColab interface and its core functionality.

> Replace the placeholders below with screenshots of the deployed application.

| Authentication | Main Dashboard |
|---|---|
| Add login screenshot | Add dashboard screenshot |

| ProjectsX Community | Collaborative Workspace |
|---|---|
| Add community screenshot | Add workspace screenshot |

## Project Objectives

InColab is built around a simple idea: developers achieve more when they can find the right people and work together effectively.

The project focuses on:

- Connecting developers with shared technical interests.
- Simplifying team discovery and project collaboration.
- Providing an organized environment for managing development activities.
- Encouraging knowledge sharing and community participation.
- Bringing developer networking and GitHub workflows closer together.

## About the Developer

**Ram Vogalaboina**

B.Tech — Computer Science and Engineering  
Specialization: Artificial Intelligence & Machine Learning  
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
  <sub>Designed and developed with a focus on collaboration, engineering, and innovation.</sub>
</p>