# AIO DevOps Toolkit

> **Production-ready, web-based All-In-One DevOps Toolkit** for System Engineers — generate Bash scripts, Ansible playbooks, Dockerfiles, GitHub Actions workflows and NGINX configs instantly.

---

## ✨ Features

| Module | Description |
|--------|-------------|
| 🚀 **Auto Deploy** | Bash/Ansible deploy scripts + NGINX config + PM2/Systemd |
| ⚙️ **Server Setup** | Docker, NGINX, UFW, Fail2Ban, SSL, SSH hardening checklist |
| 🔄 **CI/CD** | GitHub Actions workflows (SSH or Docker), optional rollback |
| 🐳 **Docker** | Dockerfile + docker-compose with Redis, PostgreSQL, Prometheus stacks |
| 📊 **Monitoring** | Prometheus + Grafana + Node Exporter auto-config |
| 🔐 **Security** | SSH hardening, Fail2Ban rules, kernel tuning, audit script |
| ☁️ **VPS Setup** | Bootstrap scripts for DigitalOcean, AWS EC2, Hetzner, Vultr, Linode |

---

## 🏗 Project Structure

```
aio-devops-tools/
├── apps/
│   ├── client/          ← Next.js 14 + TailwindCSS + Monaco Editor
│   └── server/          ← Express API (template rendering engine)
├── templates/
│   ├── bash/            ← Bash script Handlebars templates
│   ├── ansible/         ← Ansible playbook templates
│   ├── docker/          ← Dockerfile + docker-compose templates
│   ├── nginx/           ← NGINX config templates
│   └── github-actions/  ← CI/CD workflow templates
└── package.json         ← npm workspaces root
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 8+

### 1. Install dependencies
```bash
# Install all workspace dependencies
npm install

# Or install individually
cd apps/client && npm install
cd apps/server && npm install
```

### 2. Configure environment (optional)
```bash
cp .env.example apps/client/.env.local
cp .env.example apps/server/.env
# Edit values as needed
```

### 3. Start development servers
```bash
# Start both frontend and backend together
npm run dev

# Or separately:
cd apps/server && npm run dev   # API → http://localhost:3001
cd apps/client && npm run dev   # UI  → http://localhost:3000
```

### 4. Open in browser
```
http://localhost:3000
```

---

## ⚙️ API Reference

The backend exposes a simple REST API:

### Generate Scripts
```
POST /api/generate/:module
Content-Type: application/json

Modules: deploy | server-setup | cicd | docker | monitoring | security | vps
```

**Example — Deploy Generator:**
```bash
curl -s -X POST http://localhost:3001/api/generate/deploy \
  -H 'Content-Type: application/json' \
  -d '{"appType":"node","domain":"example.com","port":3000,"repoUrl":"https://github.com/user/repo.git","outputFormat":"bash"}' \
  | jq '.files'
```

### Presets
```
GET    /api/presets         # List all presets
POST   /api/presets         # Save a preset
DELETE /api/presets/:name   # Delete a preset
```

---

## 🐳 Deploy with Docker

```bash
# Build images
docker compose build

# Start
docker compose up -d

# Access → http://localhost:3000
```

---

## 📁 Template System

All outputs use **Handlebars** (`.hbs`) templates stored in `/templates/`. To add a new template:

1. Create `templates/<category>/my-template.hbs`
2. Add a module generator in `apps/server/src/modules/`
3. Register it in `apps/server/src/routes/generate.ts`

Templates support full Handlebars syntax — `{{variable}}`, `{{#if}}`, `{{#each}}`, custom helpers.

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TailwindCSS v3, Monaco Editor |
| Backend | Node.js, Express, Handlebars |
| Validation | Zod |
| ZIP Export | JSZip |
| Icons | Lucide React |

---

## 📄 License

MIT — free to use, modify, and deploy.
