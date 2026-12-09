# InColab — Developer Collaboration Platform

<p align="center">
  <img src="atom-logo.png" alt="InColab Logo" width="100" />
</p>

<h3 align="center">Connect. Collaborate. Create.</h3>

<p align="center">
  A full-stack collaboration ecosystem built to help developers discover teammates, share projects, coordinate work, and turn ideas into real-world applications.
</p>

<p align="center">
  <a href="https://incolab.onrender.com"><strong>EXPLORE LIVE APPLICATION ↗</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/ram-vogalaboina/INCOLAB"><strong>VIEW SOURCE CODE</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-Backend-000000?style=flat-square&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=flat-square&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/GitHub-OAuth-181717?style=flat-square&logo=github&logoColor=white" />
  <img src="https://img.shields.io/badge/Hosted_on-Render-46E3B7?style=flat-square&logo=render&logoColor=black" />
</p>

---

## 01. Project Overview

**InColab** is a full-stack developer collaboration platform designed to bring the essential parts of collaborative software development into one environment.

Finding developers with complementary skills, discovering interesting projects, coordinating tasks, and maintaining communication often requires switching between multiple platforms. InColab aims to bring these workflows closer together.

The platform combines a developer community with practical project collaboration tools, allowing registered developers to build profiles, discover opportunities, share achievements, form teams, and coordinate their work.

Rather than functioning as just another developer directory, InColab connects the process of discovering collaborators with the actual work of building projects together.

## 02. Platform Capabilities

### Developer Network

A space for developers to establish their professional presence and discover potential teammates.

- **Developer Profiles:** Present technical skills, professional interests, biographies, and portfolio links.
- **Developer Discovery:** Explore registered developers and identify potential collaborators.
- **Skill-Based Exploration:** Find developers based on relevant technical skills and interests.
- **GitHub Connectivity:** Connect GitHub accounts and access supported development information.

### ProjectsX — Developer Community

ProjectsX is the community layer of InColab, designed around sharing actual project progress and collaboration opportunities.

- Publish project achievements and development updates.
- Link community posts to saved projects.
- Share the roles and technical skills required for a project.
- Explore community updates and discover projects.
- Submit collaboration requests to project owners.
- Accept or decline incoming requests.

### Collaborative Workspaces

A shared environment for coordinating project development after developers connect.

- Create and manage projects.
- Organize development tasks using a task-board workflow.
- Assign tasks to project members.
- Track project activities.
- Invite developers into shared projects.
- Communicate through project conversations.
- Receive notifications for relevant collaboration activities.

### Account & Notification Management

- Email/password account registration and login.
- GitHub OAuth authentication.
- Session-based authentication.
- Persistent notifications stored in MongoDB.
- Profile management and optional profile photos.
- Read and acknowledge notifications.

## 03. Technology & Engineering

| Layer | Technologies |
|---|---|
| Client | HTML5, CSS3, JavaScript (ES6+) |
| Server | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | GitHub OAuth, Express Sessions |
| Session Persistence | express-session, connect-mongo |
| Security | Scrypt Password Hashing, Rate Limiting, Token Encryption |
| API Architecture | RESTful APIs |
| Version Control | Git, GitHub |
| Containerization | Docker, Docker Compose |
| Cloud Deployment | Render, MongoDB Atlas |

## 04. System Architecture

InColab uses a modular client-server architecture.

The frontend handles the user interface and communicates with the backend through API requests. The Express server manages authentication, application logic, validation, collaboration workflows, and database operations. MongoDB stores application data, including user accounts, projects, workspace information, notifications, and collaboration records.

```text
                    INColab Platform
                           |
             +-------------+-------------+
             |                           |
        Frontend                     Backend
     HTML / CSS / JS              Node.js / Express
             |                           |
             |                     +-----+------+
             |                     |            |
             |                 REST APIs    Authentication
             |                     |        GitHub OAuth
             |                     |            |
             +---------------------+------------+
                                   |
                              Mongoose ODM
                                   |
                              MongoDB Atlas
```

### Project Structure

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

## 05. Key Technical Implementations

### Authentication & Security

- Implemented email/password authentication with scrypt password hashing.
- Integrated GitHub OAuth for external account authentication.
- Used Express sessions with MongoDB-backed session persistence.
- Applied CSRF protection to supported state-changing requests.
- Added MongoDB-backed rate limiting for authentication endpoints.
- Used environment variables to separate application configuration from source code.
- Encrypted supported GitHub authentication tokens before storing them.

### Collaboration & Data Management

- Designed MongoDB models for users, projects, workspaces, tasks, notifications, and collaboration records.
- Implemented authenticated APIs for project and workspace operations.
- Scoped collaboration data to authenticated accounts and project members.
- Added invitation and collaboration-request workflows.
- Implemented persistent notifications for relevant platform activities.
- Connected community posts with saved projects while keeping private workspace information separate.

### GitHub Integration

- Implemented GitHub OAuth authorization.
- Used OAuth state and PKCE protections.
- Added supported repository and contribution information to the GitHub integration.
- Provided GitHub connection status and synchronization functionality.

## 06. API Overview

The backend exposes REST endpoints for the platform's main modules.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/session` | CSRF session bootstrap |
| POST | `/api/auth/register` | Account registration |
| POST | `/api/auth/login` | User authentication |
| POST | `/api/auth/logout` | End user session |
| GET | `/api/auth/me` | Retrieve current account |
| PATCH | `/api/auth/profile` | Update developer profile |
| GET / POST / PATCH / DELETE | `/api/projects` | Project management |
| GET | `/api/projects/:id/workspace` | Access project workspace |
| GET / POST / PATCH / DELETE | `/api/tasks` | Task management |
| GET / POST | `/api/activities` | Project activity |
| GET / POST | `/api/project-posts` | ProjectsX community feed |
| POST | `/api/project-posts/:id/interests` | Request collaboration |
| PATCH | `/api/project-posts/:postId/interests/:interestId` | Manage collaboration request |
| GET | `/api/developers` | Developer discovery |
| GET / POST / PATCH | `/api/invitations` | Team invitations |
| GET / POST | `/api/messages` | Project conversations |
| GET / PATCH | `/api/notifications` | Notification management |
| GET | `/healthz` | Application health check |
| GET | `/auth/github` | Begin GitHub authorization |
| GET | `/auth/github/callback` | Complete OAuth authorization |

## 07. Local Installation

### Requirements

- Node.js 18 or later
- npm
- Git
- MongoDB local instance or MongoDB Atlas account

### Setup

**1. Clone the repository**

```bash
git clone https://github.com/ram-vogalaboina/INCOLAB.git
```

**2. Navigate to the project**

```bash
cd INCOLAB
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env` file in the project root using `.env.example` as a reference.

```env
APP_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017/incolab
SESSION_SECRET=your_session_secret
TOKEN_ENCRYPTION_KEY=your_encryption_key
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

Generate unique security keys using the project's key-generation script and configure your own credentials.

**5. Configure GitHub OAuth**

Set the authorization callback URL in your GitHub OAuth application:

```text
http://localhost:3000/auth/github/callback
```

**6. Run the application**

```bash
npm start
```

Open:

http://localhost:3000

## 08. Production Deployment

InColab is hosted on Render, with MongoDB Atlas providing managed cloud database services.

<p align="center">
  <a href="https://incolab.onrender.com">
    <img src="https://img.shields.io/badge/OPEN_INCOLAB-LIVE_APPLICATION-16A34A?style=for-the-badge" alt="Open InColab" />
  </a>
</p>

| Infrastructure | Service |
|---|---|
| Application Hosting | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |
| Authentication Provider | GitHub OAuth |

**Live URL:** https://incolab.onrender.com

The production application uses environment-based configuration for database connectivity, authentication, session management, and token encryption.

## 09. Security & Reliability

Security and data integrity are important parts of the application design.

- Passwords are stored as scrypt hashes rather than plaintext.
- Session data is persisted using MongoDB-backed storage.
- CSRF protections are applied to supported requests.
- Authentication endpoints use rate limiting.
- GitHub tokens are encrypted at rest where supported.
- Private workspace data is separated from public community content.
- Sensitive configuration is kept outside the public repository.
- A health endpoint supports deployment monitoring.

## 10. Application Preview

Screenshots of the actual application will be added here.

| Login & Authentication | Main Dashboard |
|---|---|
| Add login screenshot | Add dashboard screenshot |

| ProjectsX Community | Collaborative Workspace |
|---|---|
| Add ProjectsX screenshot | Add workspace screenshot |

## 11. Engineering Experience

Building InColab involved working across the complete application development lifecycle.

Key areas of practical experience:

- Full-stack application development.
- Backend API design and implementation.
- MongoDB schema design and data persistence.
- OAuth authentication and session management.
- Secure handling of environment variables and tokens.
- Multi-user collaboration workflows.
- Frontend and backend integration.
- Git-based version control.
- Cloud deployment and production configuration.
- Debugging and testing application functionality.

## 12. Developer

**Ram Vogalaboina**

B.Tech — Computer Science and Engineering  
Specialization: Artificial Intelligence & Machine Learning  
SR University

[GitHub](https://github.com/ram-vogalaboina) · [LinkedIn](https://www.linkedin.com/in/ram-vogalaboina-b51a45387/)

---

<p align="center">
  <strong>InColab — Where Developers Build Together.</strong>
  <br />
  <sub>Built with a focus on collaboration, practical engineering, and meaningful developer experiences.</sub>
</p>