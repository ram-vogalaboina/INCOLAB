<div align="center">

InColab
Connect. Collaborate. Build Together.
The all-in-one developer collaboration platform — discover developers, showcase projects, build teams, manage tasks, and ship products together.

[Live Demo](https://incolab.onrender.com)
[GitHub](https://github.com/ram-vogalaboina/INCOLAB)
[Stars](https://github.com/ram-vogalaboina/INCOLAB/stargazers)
[License: MIT](LICENSE)

[Node.js](https://nodejs.org)
[Express](https://expressjs.com)
[MongoDB](https://www.mongodb.com/atlas)
[Docker](https://www.docker.com)
[Render](https://incolab.onrender.com)

🌐 Live Application • 📂 Source Code • 🐛 Report Bug • ✨ Request Feature

</div>

📑 Table of Contents
Overview • Features • Screenshots • Tech Stack • Architecture • Quick Start • API Reference • Deployment • Security • Roadmap • Author
📌 Overview
InColab is a production-ready, full-stack developer collaboration platform that eliminates the friction of finding teammates and building software together.

Discover → Connect → Collaborate → Build → Ship

Whether you are a student looking for a hackathon team, a founder looking for a co-builder, or an open-source maintainer looking for contributors — InColab is where collaboration starts.

Audience	Use Case
Students	Find teammates for hackathons, mini & major projects
Developers	Showcase skills, find projects to contribute to
Founders	Find co-founders & early builders
Open Source	Attract contributors, manage tasks & community
✨ Features
Category	Features
👤 Developer Profiles	Skills, stack, bio, experience, profile photo, portfolio links
🔍 Developer Discovery	Search & filter by skill, interest, availability — Team Finder
📢 ProjectsX Community	Share updates, achievements & collaboration calls
📁 Project Discovery	Explore live projects, filter by skills & status
🤝 Workspaces	Private project workspaces, team collaboration hub
✅ Task Management	Create, assign, track tasks — Todo / In Progress / Done
✉️ Team Invitations	Invite developers with role-based collaboration
💬 Messaging	1:1 messaging with collaborators
🔔 Notifications	Invites, tasks, mentions & activity updates
🔐 GitHub OAuth	Secure one-click login + GitHub integration
📸 Screenshots
Real UI from the live application — https://incolab.onrender.com

1. Main Dashboard — Developer Profile + ProjectsX
InColab Dashboard

What you see: Personal developer profile on the left, Workspace overview, ProjectsX community feed, and quick actions — View ProjectsX and Create Project. Navigation includes Overview, ProjectsX, Team Finder, Contributions, Community, Tasks, Workspace, Invitations, Messages.

2. Workspace Projects — Manage Your Projects
InColab Workspace

What you see: Workspace Projects view with stats — Active, Archived, With Tasks — plus project cards with skills, status, and task count. Search projects and manage private projects in one place.

3. Start a Project — Create in Seconds
InColab Create Project

What you see: Clean Start a Project modal — Project name, Project idea, and Skills you're looking for (e.g. React, Node.js, UX design). One click creates the project and opens it for collaboration.

4. Production Deployment — Live on Render
InColab Deployment

What you see: Production deploy on Render — Status: Deploy succeeded | Live. Real deployment proof: Dec 9, 2026, 23.1s duration, triggered by environment update.

📸 Still needed for 100% complete: Login page (clean full-screen) + Team Finder / Developer Discovery page. Send those 2 and I will add them as #5 and #6.

🛠️ Tech Stack
Layer	Technologies
Frontend	HTML5, CSS3, JavaScript (ES6+), Responsive UI
Backend	Node.js, Express.js, REST APIs
Database	MongoDB, Mongoose ODM
Auth	GitHub OAuth 2.0, Express Sessions
Session Store	express-session + connect-mongo
Security	bcrypt, Rate Limiting, Token Encryption, Input Validation
DevOps	Docker, Docker Compose, Git, GitHub, npm
Deployment	Render (App) + MongoDB Atlas (DB)
🏗️ Architecture
graph TD
    A[User / Browser] -->|GitHub OAuth| B[GitHub API]
    A -->|REST API| C[Express Server - Node.js]
    C -->|Mongoose ODM| D[(MongoDB Atlas)]
    C -->|Session Store| E[connect-mongo]
    C --> F[Routes]
    F --> G[Controllers]
    G --> H[Services]
    H --> I[Validators]
    C --> J[Middleware - Auth + Rate Limit]
Request Flow:

Client (HTML/CSS/JS) → Express Router → Middleware (Auth + Rate Limit + Validation)
→ Controller → Service → Model (Mongoose) → MongoDB Atlas → JSON Response
Project Structure:

InColab/
├── index.html, login.html, login.css, login.js
├── auth-client.js, collaboration-client.js
├── notifications-client.js, projectsx-client.js
├── backend/
│   ├── server.mjs
│   ├── controllers/  middleware/  models/
│   ├── routes/  services/  validators/  tests/
├── Dockerfile, docker-compose.yml, package.json
└── README.md
🚀 Quick Start
Prerequisites
Node.js 18+ • npm • Git • MongoDB (Local / Atlas)

1. Clone
git clone https://github.com/ram-vogalaboina/INCOLAB.git
cd INCOLAB
2. Install
npm install
3. Environment Variables
Create .env from .env.example:

APP_URL=http://localhost:3000
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/incolab
SESSION_SECRET=your_strong_session_secret
TOKEN_ENCRYPTION_KEY=your_32_char_encryption_key
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
4. GitHub OAuth
GitHub → Settings → Developer settings → OAuth Apps → New OAuth App

Homepage: http://localhost:3000
Callback: http://localhost:3000/auth/github/callback
5. Run
npm start
# Visit http://localhost:3000
🐳 Docker
docker-compose up --build
🔌 API Reference
Base URL: http://localhost:3000/api

Method	Endpoint	Description
GET	/auth/github	Start GitHub OAuth
GET	/auth/github/callback	OAuth callback
GET	/api/developers?skill=react	Search developers
GET	/api/developers/:id	Get developer profile
GET	/api/projects	List projects
POST	/api/projects	Create project
GET	/api/projectsx	ProjectsX feed
POST	/api/workspaces	Create workspace
GET	/api/workspaces/:id/tasks	List tasks
POST	/api/workspaces/:id/tasks	Create task
POST	/api/invites	Invite developer
GET	/api/notifications	Get notifications
Auth Flow: User → GitHub OAuth → Callback → Token encrypted & stored → Session in connect-mongo → Dashboard

☁️ Deployment
Component	Service	Status
App Hosting	Render	✅ Live
Database	MongoDB Atlas	✅ Live
Auth	GitHub OAuth	✅ Live
Production: https://incolab.onrender.com

Render Setup: Build npm install • Start npm start • Add env vars from .env.example

🔒 Security
✅ Env vars separate secrets from code
✅ bcrypt password hashing — never plain text
✅ express-session + connect-mongo, HTTP-only cookies
✅ GitHub tokens encrypted at rest
✅ Rate limiting + Input validation on all routes
✅ .env excluded via .gitignore
🗺️ Roadmap
✅ Completed (v1.0): GitHub OAuth, Developer Profiles & Discovery, ProjectsX Feed, Workspaces, Task Management, Team Invitations, Messaging & Notifications, Docker, Render Deployment

🚧 Upcoming (v2.0): Real-time chat (Socket.io), AI teammate recommendations, Hackathon discovery, Skill endorsements, Email notifications, Dark mode, Swagger + Postman Docs, GitHub Actions CI/CD

🎓 Skills Demonstrated
Full-Stack Development • REST API Design • MongoDB + Mongoose • OAuth 2.0 + Sessions • Backend Security • Docker + Render Deployment • UI/UX • Product Thinking

🤝 Contributing
Fork → 2. Branch feature/amazing-feature → 3. Commit → 4. Push → 5. Open PR
Browse Issues for good first issues.
📄 License
MIT License — see LICENSE

👨‍💻 Author
<div align="center">

Ram Vogalaboina
B.Tech — Computer Science & Engineering | AI & ML | SR University

[GitHub](https://github.com/ram-vogalaboina)
[LinkedIn](https://www.linkedin.com/in/ram-vogalaboina)
[Live App](https://incolab.onrender.com)

“I built InColab to help developers find their people — because great products are never built alone.”

⭐ If you like InColab, give it a star on GitHub!
Connect. Collaborate. Build Together.

</div>

