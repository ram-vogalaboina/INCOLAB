<div align="center">

InColab
Connect. Collaborate. Build Together.
A developer collaboration platform to discover talent, showcase projects, build teams, and manage collaboration in one place.

[Live Demo](https://incolab.onrender.com)
[GitHub](https://github.com/ram-vogalaboina/INCOLAB)
[GitHub Stars](https://github.com/ram-vogalaboina/INCOLAB/stargazers)
[License: MIT](LICENSE)

[Node.js](https://nodejs.org/)
[Express.js](https://expressjs.com/)
[MongoDB](https://www.mongodb.com/)
[Docker](https://www.docker.com/)
[Render](https://render.com/)

🌐 Live Application · 📂 Source Code · 🐛 Report an Issue

</div>

📑 Table of Contents
Overview
Features
Screenshots
Tech Stack
Architecture
Project Structure
Quick Start
Docker
API Reference
Authentication Flow
Deployment
Security
Roadmap
Skills Demonstrated
Contributing
License
Author
📌 Overview
InColab is a full-stack developer collaboration platform designed to make it easier for developers to connect, discover opportunities, showcase projects, and work together.

Instead of managing collaboration across disconnected platforms, InColab brings developer networking and project collaboration into one unified environment.

Discover → Connect → Collaborate → Build → Ship

Whether you're a student searching for hackathon teammates, a developer looking for collaboration opportunities, or a project creator building a team, InColab provides a shared space to turn ideas into collaborative projects.

Audience	Use Case
Students	Find teammates for hackathons and academic projects
Developers	Showcase skills and discover collaboration opportunities
Project Creators	Share ideas and find contributors
Open-Source Contributors	Discover projects and collaborate with developers
✨ Features
Category	Capabilities
👤 Developer Profiles	Profiles with skills, bio, experience, profile photos, and portfolio links
🔍 Developer Discovery	Explore developers and find potential collaborators through Team Finder
📢 ProjectsX Community	Share project updates, achievements, and collaboration opportunities
📁 Project Discovery	Explore projects and discover opportunities to contribute
🤝 Collaborative Workspaces	Organize project collaboration in dedicated workspaces
✅ Task Management	Create, assign, and track tasks across project workflows
✉️ Team Invitations	Invite developers to collaborate on projects
💬 Messaging	Communicate directly with collaborators
🔔 Notifications	Stay informed about invitations, tasks, messages, and activity
🔐 GitHub Integration	Sign in using GitHub OAuth and connect your developer account
📸 Screenshots
Explore the InColab interface — live at incolab.onrender.com

1. Main Dashboard
Main Dashboard

Developer overview, profile information, workspace summary, ProjectsX feed, and navigation.

2. Workspace Projects
Workspace Projects

View and organize projects, monitor project status, and access collaboration features.

3. Create a Project
Create a Project

Create a project by providing its name, description, and required skills.

4. Team Finder
Team Finder

Discover developers and explore potential collaborators.

5. Login Page
Login Page

Authentication interface with GitHub sign-in.

6. Live Deployment
Live Deployment

Production application hosted on Render with MongoDB Atlas as its database.

How to add your screenshots later (2 minutes):

In your GitHub repo, create folder assets/screenshots/
Upload your images with these exact names: dashboard.png, workspace.png, create-project.png, team-finder.png, login.png, deploy.png
Done — they will appear automatically. No README edit needed.
🛠 Tech Stack
Layer	Technologies
Frontend	HTML5, CSS3, JavaScript (ES6+)
Backend	Node.js, Express.js
Database	MongoDB, Mongoose ODM
Authentication	GitHub OAuth 2.0, Express Sessions
Session Storage	express-session, connect-mongo
Security	Environment-based secrets, session protection, token encryption, rate limiting
DevOps	Docker, Docker Compose
Development Tools	Git, GitHub, npm, Visual Studio Code
Deployment	Render, MongoDB Atlas
🏗 Architecture
High-Level Architecture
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
Request Flow
User / Browser
      ↓
Frontend (HTML, CSS, JavaScript)
      ↓
Express Routes
      ↓
Middleware (Auth + Rate Limit + Validation)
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
Design Approach
Modular Architecture: Separates routes, controllers, middleware, services, and models
Separation of Concerns: Keeps application responsibilities organized
Reusable Components: Supports easier maintenance and feature development
Database Integration: Uses MongoDB with Mongoose for data modeling
Secure Authentication: Integrates GitHub OAuth and session-based authentication
📁 Project Structure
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
│
├── assets/
│   └── screenshots/
│       ├── dashboard.png
│       ├── workspace.png
│       ├── create-project.png
│       ├── team-finder.png
│       ├── login.png
│       └── deploy.png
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
🚀 Quick Start
Prerequisites
Node.js 18 or later
npm
Git
MongoDB local installation or MongoDB Atlas account
GitHub OAuth application
1. Clone the Repository
git clone https://github.com/ram-vogalaboina/INCOLAB.git
cd INCOLAB
2. Install Dependencies
npm install
3. Configure Environment Variables
Create a .env file in the project root using .env.example as a reference.

APP_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017/incolab

SESSION_SECRET=your_session_secret
TOKEN_ENCRYPTION_KEY=your_encryption_key

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
Use your own credentials and generate strong random secrets. Never commit .env or expose credentials publicly.

4. Configure GitHub OAuth
Open GitHub Settings → Developer settings → OAuth Apps
Create a new OAuth application
Configure:
Setting	Value
Homepage URL	http://localhost:3000
Authorization Callback URL	http://localhost:3000/auth/github/callback
Add Client ID and Client Secret to your .env file
5. Start the Application
npm start
Open:

http://localhost:3000
🐳 Docker
docker-compose up --build
Run in background:

docker-compose up -d
Stop:

docker-compose down
Docker requires the appropriate environment variables and database configuration.

🔌 API Reference
Base URL (local): http://localhost:3000

Area	Endpoints	Purpose
Auth	GET /auth/github • GET /auth/github/callback • POST /auth/logout	GitHub OAuth login, callback & logout
Developers	GET /api/developers • GET /api/developers/:id • PUT /api/developers/me	Discover developers, view & update profile
Projects	GET /api/projects • POST /api/projects • GET /api/projects/:id	List, create & view projects
ProjectsX	GET /api/projectsx • POST /api/projectsx	Community feed posts
Workspaces	POST /api/workspaces • GET /api/workspaces/:id	Create & access workspaces
Tasks	GET /api/workspaces/:id/tasks • POST /api/workspaces/:id/tasks • PATCH /api/tasks/:id	Create & track tasks
Invitations	POST /api/invites • GET /api/invites	Invite & manage collaborators
Messages	POST /api/messages • GET /api/messages/:userId	1:1 messaging
Notifications	GET /api/notifications	Activity notifications
GitHub	GET /api/github/repos	Connected GitHub account data
🔐 Authentication Flow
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
☁ Deployment
Component	Service	Status
Application Hosting	Render	✅ Live
Database	MongoDB Atlas	✅ Connected
Source Control	GitHub	✅ Active
Authentication	GitHub OAuth	✅ Configured
Production: https://incolab.onrender.com

Deploy Your Own
Push project to GitHub
Create Web Service on Render → Connect repo
Build: npm install • Start: npm start
Add production environment variables
Configure MongoDB Atlas as production database
Set production callback:
https://incolab.onrender.com/auth/github/callback
Deploy and verify
🔒 Security
Environment Variables: Sensitive config kept outside committed source code
Session Management: Express sessions with MongoDB-backed storage
GitHub OAuth: Secure OAuth authorization flow
Token Protection: GitHub tokens encrypted where configured
Rate Limiting: Protects endpoints against excessive requests
Input Validation: Validates incoming data through validation logic
Git Hygiene: .env and secrets excluded from version control
Never publish production credentials, tokens, or encryption keys.

🗺 Roadmap
✅ Completed — Version 1.0
 GitHub OAuth authentication
 Developer profiles
 Developer discovery
 ProjectsX community feed
 Project discovery and showcase
 Collaborative workspaces
 Task management
 Team invitations
 Messaging and notifications
 Docker configuration
 Production deployment
🚧 Planned — Future Improvements
 Real-time messaging using WebSockets / Socket.IO
 AI-powered teammate recommendations
 Hackathon and event discovery
 Skill endorsements and ratings
 Email notifications
 Dark mode and enhanced mobile experience
 Swagger / OpenAPI documentation
 Postman collection
 GitHub Actions CI/CD
🎓 Skills Demonstrated
Skill	Implementation
Full-Stack Development	Frontend + backend features
Backend Development	Node.js, Express.js, modular structure
REST API Design	Endpoints & client-server communication
Database Management	MongoDB, Mongoose schemas, persistence
Authentication	GitHub OAuth 2.0 & session management
Security	Env config, session protection, token handling
DevOps	Docker, Docker Compose, deployment
Version Control	Git & GitHub workflows
UI/UX Development	User-focused application interface
Product Development	Solving a real collaboration problem
🤝 Contributing
Fork the repository
Create branch: git checkout -b feature/your-feature
Commit: git commit -m "feat: describe your changes"
Push: git push origin feature/your-feature
Open a Pull Request
Keep contributions focused and follow existing project structure.

📄 License
This project is licensed under the MIT License.

See LICENSE for details.

👨‍💻 Author
<div align="center">

Ram Vogalaboina
B.Tech — Computer Science and Engineering
Specialization: Artificial Intelligence & Machine Learning
SR University

[GitHub](https://github.com/ram-vogalaboina)
[LinkedIn](https://www.linkedin.com/in/ram-vogalaboina-b51a45387/)
[Live App](https://incolab.onrender.com)

"I built InColab to help developers find their people — because great products are never built alone."

⭐ If you find InColab interesting, consider giving the repository a star!

Connect. Collaborate. Build Together.

</div>

