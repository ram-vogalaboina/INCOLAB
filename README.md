<<<<<<< HEAD
# Incolab — Developer Collaboration

ProjectsX community updates, shared project workspaces, task boards, developer discovery, invitations, messaging, activity, and GitHub OAuth sync.

## ProjectsX
ProjectsX is a community feed for signed-in Incolab developers to share project achievements and list the roles and skills they need. A post is linked to one of the author's saved projects; only its public-facing name, description, and skills are shown. Workspace tasks and other private project data are not exposed in the feed. Developers can request to collaborate, and the project owner can accept or decline. Acceptance adds the developer to the shared workspace and project conversation.

## Final structure
```
Incolab/
├── index.html                  # Frontend (served at /)
├── package.json
├── .env.example                # Copy to .env and configure
├── .env                        # Local configuration (ignored by Git)
├── .gitignore
├── README.md
├── login.html / login.css / login.js  # Sign-in and account creation
├── profile-photo.js            # Resize and preview profile photos
├── auth-client.js              # Signed-in profile and sign-out
├── collaboration-client.js     # Shared workspace, developer discovery, invites, and messages
├── notifications-client.js     # Persistent collaboration notifications
├── projectsx-client.js         # ProjectsX community feed and collaboration requests
├── projectsx.css               # ProjectsX feed, composer, and responsive styles
├── Dockerfile                  # Node.js image and health check
├── docker-compose.yml          # Local container rehearsal with MongoDB
├── atom-logo.png               # User-provided atom logo
├── scripts/keygen.mjs          # Generate session and encryption keys
└── backend/
    ├── server.mjs              # Express + Mongo + GitHub OAuth + static serving
    ├── auth/password.js        # Scrypt password hashing and validation
    ├── auth/profile-photo.js   # Validate profile photo data
    ├── models/User.js          # Email/password accounts and profile photos
    ├── models/Collaboration.js # Invitations, conversations, and messages
    ├── routes/auth.js          # Register, login, profile, current user, logout
    ├── middleware/auth.js     # Require an authenticated session
    ├── models/Workspace.js     # Project / Task / Activity schemas
    ├── models/ProjectPost.js   # Community project posts and collaboration requests
    ├── models/Notification.js  # Persistent per-account notifications
    ├── models/RateLimit.js     # Mongo-backed authentication rate-limit buckets
    ├── controllers/workspace.js # Projects / Tasks / Activities CRUD
    ├── controllers/collaboration.js # Developer directory, invitations, and messages
    ├── controllers/project-posts.js # ProjectsX feed and collaboration requests
    ├── controllers/notifications.js # Read and acknowledge notifications
    ├── routes/workspace.js     # Authenticated project and collaboration APIs
    ├── middleware/workspace.js # ownerId (session), requireCsrf, errors
    ├── middleware/rate-limit.js # Mongo-backed login and registration limits
    ├── validators/workspace.js # projectInput / taskInput
    └── validators/developer-profile.js # Public developer profile validation
```

## Run
```powershell
npm.cmd install
# Only copy the template if .env does not already exist.
if (!(Test-Path .env)) { Copy-Item .env.example .env }
# Configure MONGODB_URI. For a fresh setup, generate unique secrets and add them to .env.
# Do not rotate secrets on an existing installation.
npm.cmd run keygen
npm.cmd start
# Open http://localhost:3000
# Create an account on your first visit, optionally add a profile photo, then sign in.
```

## GitHub OAuth setup
To use GitHub sync, configure a GitHub OAuth App with the homepage URL matching `APP_URL` and this authorization callback URL:

```text
http://localhost:3000/auth/github/callback
```

Set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` in the local `.env`, then restart the Incolab server. The OAuth flow uses state and PKCE; access tokens are encrypted at rest. Repository sync also loads current-year contribution totals from GitHub GraphQL. Do not share or commit those credentials.

## Collaboration features
- Notifications are stored in MongoDB and refresh while the app is visible. Invitations, messages, task assignments, and ProjectsX collaboration requests create notifications; users can mark one or all as read.
- Assign tasks to a member of the selected project. The server verifies project membership before saving an assignee and notifying them.
- Public developer cards show role, skills, availability, secure GitHub/portfolio links, and up to three achievements shared through ProjectsX. Only public ProjectsX posts are used as portfolio work.
- Filter the ProjectsX feed by search text, required skill, project tech stack, project status, and team role.
- Login attempts are limited to 10 per IP per 15 minutes; account registration is limited to 5 per IP per hour. Buckets are stored in MongoDB and expire automatically.

## API endpoints
| Method | Path | Used by |
|---|---|---|
| GET | /api/session | frontend CSRF bootstrap |
| POST | /api/auth/register, /api/auth/login, /api/auth/logout | Account access |
| GET | /api/auth/me | Current signed-in account and developer profile |
| PATCH | /api/auth/profile | Update profile photo, role, bio, skills, availability, GitHub, and portfolio URLs |
| GET/POST/PATCH/PUT/DELETE | /api/projects, /api/projects/:id | Projects |
| GET | /api/projects/:id/workspace | Project tasks, team, and activity (owner or member) |
| GET/POST/PATCH/PUT/DELETE | /api/tasks, /api/tasks/:id | Tasks Kanban |
| GET/POST | /api/activities, /api/activities/project/:id | Activity feed |
| GET/POST | /api/project-posts | Read the signed-in developer feed and publish an achievement |
| DELETE | /api/project-posts/:id | Delete an update you authored |
| POST | /api/project-posts/:id/interests | Request to collaborate on a posted project |
| PATCH | /api/project-posts/:postId/interests/:interestId | Accept or decline a collaboration request |
| GET | /api/developers | Registered developer profiles (no email addresses) |
| GET/POST/PATCH | /api/invitations, /api/invitations/:id | Send, accept, and decline project invitations |
| GET/POST | /api/messages, /api/messages/conversations | Project collaborator conversations |
| GET/POST | /api/messages/conversations/:id | Read and send shared messages |
| GET/PATCH | /api/notifications, /api/notifications/:id | Read and acknowledge notifications; use `read-all` to mark all read |
| GET | /healthz | Liveness/readiness check; returns 503 when MongoDB is unavailable |
| GET | /auth/github, /auth/github/callback | Connect GitHub |
| GET | /api/github/status, /profile, /repos, /repos/:id/commits | GitHub panel |
| POST | /api/github/sync, /repos/:id/project, /projects/rename, /disconnect | GitHub actions |

## Notes
- Profile photos are optional on sign-up. JPG, PNG, and WebP files up to 5 MB are resized in the browser before storage.
- Developer discovery, project invitations, project membership, messages, and notifications are stored in MongoDB and scoped to authenticated accounts or collaborators. Messages refresh across accounts when opened and periodically while visible; live typing/push delivery and email notifications are not configured.
- ProjectsX posts and collaboration requests are stored in MongoDB and are available only to authenticated accounts. Project workspaces remain private unless their owner accepts a collaboration request.
- The developer directory exposes profile fields only, never email addresses.
- Email/password accounts use scrypt password hashes and Mongo-backed sessions. GitHub OAuth configuration is optional unless you use GitHub sync.
- server.mjs serves index.html from project ROOT (rootDir = parent of backend/). Do NOT move index.html into backend/ or frontend/ alone.
- Node >= 18 required (global fetch, crypto.randomUUID, --watch).

## Container deployment and operations
The Docker image and Compose file let you rehearse the production build locally:

```powershell
npm.cmd run keygen
# Put the generated unique SESSION_SECRET and TOKEN_ENCRYPTION_KEY values in .env.
docker compose up --build
```

For a public deployment, deploy the Docker image to a host that supports persistent environment variables and HTTPS. Configure `APP_URL` to the final HTTPS origin, `MONGODB_URI` to a managed MongoDB deployment, a unique `SESSION_SECRET` (at least 32 characters), a unique 64-character hexadecimal `TOKEN_ENCRYPTION_KEY`, and optional GitHub OAuth credentials. Update the GitHub OAuth callback to `https://YOUR_DOMAIN/auth/github/callback`. Do not use the local Compose MongoDB volume as the only production backup.

The container health check calls `/healthz`; use the same endpoint for hosting-provider monitoring. Configure scheduled backups and point-in-time recovery with the managed MongoDB provider, restrict database network access to the application, and test restoring a backup before launch. The app repository includes deployment configuration, but publishing it requires a hosting account, domain, and secrets; no service is deployed automatically.
=======
# INCOLAB
A full-stack developer collaboration platform built to connect developers and collaborate on projects
>>>>>>> ea1245485d6bbadb5a64a2e3553aa94b6250edf0


Yes — deployment is complete.

App: https://incolab.onrender.com
Render deploy status: Live
MongoDB Atlas database: connected
Health check: {"status":"ok"}
Core features tested successfully
GitHub OAuth credentials configured
The app is now hosted in the cloud and accessible online.
Yes — INCOLAB is a cloud application.

Frontend + backend: hosted on Render
Database: hosted on MongoDB Atlas
App URL: https://incolab.onrender.com
Data storage: MongoDB Atlas cloud database
GitHub OAuth: configured through GitHub