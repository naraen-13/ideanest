# IdeaNest – Collaborative Idea Management & Validation Platform

A production-ready full-stack web application for submitting, validating, and collaborating on startup ideas. Built for creators, collaborators, investors, and administrators.

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Tech Stack](#tech-stack)
3. [Database Design](#database-design)
4. [API Reference](#api-reference)
5. [Validation Algorithm](#validation-algorithm)
6. [Frontend Structure](#frontend-structure)
7. [Security](#security)
8. [Getting Started](#getting-started)
9. [Deployment](#deployment)
10. [Seed Data](#seed-data)
11. [Future Enhancements](#future-enhancements)

---

## System Architecture

```
┌─────────────┐       HTTPS        ┌──────────────────┐       TCP        ┌───────────┐
│   React SPA │ ◄──────────────────► │  Express API     │ ◄──────────────► │  MongoDB  │
│  (Port 3000)│   JSON + JWT        │  (Port 5000)     │   Mongoose ODM   │  Atlas /  │
│  Tailwind   │                     │  REST + Helmet    │                  │  Local    │
└─────────────┘                     │  CORS + Rate-Limit│                  └───────────┘
                                    └──────────────────┘
```

**Key design decisions:**

- **Stateless JWT auth** — Access tokens (15 min) + refresh tokens (7 days) enable secure, scalable session management.
- **Role-based access** — Four roles (user, investor, admin + collaborator as a relation) with middleware-enforced authorization.
- **Composite validation scoring** — A multi-pillar algorithm that auto-validates ideas reaching threshold.
- **Denormalized engagement counters** — `voteCount`, `commentCount`, `bookmarkCount`, `viewCount` on the Idea document for fast reads with periodic consistency checks.

---

## Tech Stack

| Layer      | Technology                                                       |
| ---------- | ---------------------------------------------------------------- |
| Frontend   | React 18, React Router v6, Tailwind CSS 3, Axios, Chart.js      |
| Backend    | Node.js, Express 4, Mongoose 8, express-validator                |
| Database   | MongoDB 7+ (Atlas or local)                                      |
| Auth       | JWT (jsonwebtoken), bcryptjs                                     |
| Security   | Helmet, CORS, express-rate-limit                                 |
| UI         | @heroicons/react, react-hot-toast, react-chartjs-2              |

---

## Database Design

### Collections (7 Mongoose models)

#### User
| Field | Type | Notes |
|-------|------|-------|
| name | String | Required, 2-50 chars |
| email | String | Unique, indexed |
| password | String | Bcrypt hashed |
| role | Enum | `user` / `investor` / `admin` |
| bio | String | Max 500 chars |
| avatar | String | URL |
| skills | [String] | Max 20 |
| investorProfile | Object | `firm`, `sectors[]`, `minInvestment`, `maxInvestment` |
| bookmarkedIdeas | [ObjectId → Idea] | |
| isActive | Boolean | Default true |
| refreshToken | String | For token rotation |

#### Idea
| Field | Type | Notes |
|-------|------|-------|
| title | String | Required, unique, 5-200 chars |
| slug | String | Auto-generated from title |
| description | String | 50-10000 chars (problem statement) |
| solution | String | 50-10000 chars |
| category | Enum | 10 categories (tech, health, education, etc.) |
| tags | [String] | Max 10 |
| status | Enum | draft → submitted → under-review → validated → in-progress → archived / rejected |
| visibility | Enum | public / private / collaborators-only / investors-only |
| creator | ObjectId → User | Indexed |
| collaborators | [{user, role, joinedAt}] | |
| marketAnalysis | Object | targetMarket, competitors, uniqueValue |
| monetization | Object | model, projectedRevenue, pricingStrategy |
| engagement | Object | voteCount, upvotes, downvotes, commentCount, viewCount, bookmarkCount |
| voters | [{user, vote}] | |
| validationScore | Number | 0-100, computed |
| validationDetails | Object | engagement, feedback, traction, investorInterest scores |
| milestones | [{title, completed, completedAt}] | |
| activity | [{action, actor, details, timestamp}] | Timeline |

#### Feedback
| Field | Type | Notes |
|-------|------|-------|
| idea | ObjectId → Idea | |
| reviewer | ObjectId → User | |
| ratings | Object | innovation, feasibility, marketPotential, scalability, clarity, teamReadiness (1-10) |
| overallScore | Number | Auto-computed average |
| strengths | String | |
| weaknesses | String | |
| suggestions | String | |
| helpfulness | Enum | not-rated / helpful / not-helpful |

#### Comment
| Field | Type | Notes |
|-------|------|-------|
| idea | ObjectId → Idea | |
| author | ObjectId → User | |
| body | String | 1-5000 chars |
| parentComment | ObjectId → Comment | For threading |
| voters/voteCount | Array/Number | Up/down voting |

#### Collaboration
| Field | Type | Notes |
|-------|------|-------|
| idea | ObjectId → Idea | |
| user | ObjectId → User | |
| invitedBy | ObjectId → User | |
| status | Enum | pending / accepted / declined / removed |
| role | String | developer, designer, marketing, etc. |
| permissions | Object | canEdit, canInvite, canDelete, canManageMilestones |

#### InvestmentInterest
| Field | Type | Notes |
|-------|------|-------|
| idea | ObjectId → Idea | |
| investor | ObjectId → User | |
| type | Enum | bookmark / inquiry / meeting-request / offer |
| status | Enum | pending / viewed / responded / accepted / declined / withdrawn |
| message | String | Required, 10-2000 chars |
| investmentAmount | Object | min, max, currency |
| response | Object | message, respondedAt |

#### Message
| Field | Type | Notes |
|-------|------|-------|
| sender | ObjectId → User | |
| receiver | ObjectId → User | |
| subject / body | String | |
| parentMessage | ObjectId → Message | Thread support |
| read | Boolean | |

#### Notification
| Field | Type | Notes |
|-------|------|-------|
| recipient | ObjectId → User | |
| type | Enum | 14 types covering all system events |
| title / message | String | |
| relatedModel / relatedId | String / ObjectId | Polymorphic reference |
| read | Boolean | |
| TTL | Index | Auto-expires after 90 days |

---

## API Reference

Base URL: `http://localhost:5000/api`

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | — | Register new user |
| POST | `/auth/login` | — | Login, receive tokens |
| POST | `/auth/refresh-token` | — | Refresh access token |
| POST | `/auth/logout` | ✅ | Invalidate refresh token |
| GET | `/auth/me` | ✅ | Get current user |
| PUT | `/auth/profile` | ✅ | Update profile |
| PUT | `/auth/change-password` | ✅ | Change password |

### Ideas
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/ideas` | Optional | List ideas (search, filter, sort, paginate) |
| GET | `/ideas/my` | ✅ | List my ideas |
| GET | `/ideas/:id` | Optional | Get single idea |
| POST | `/ideas` | ✅ | Create idea |
| PUT | `/ideas/:id` | ✅ | Update idea (owner/collaborator) |
| DELETE | `/ideas/:id` | ✅ | Delete idea (owner/admin) |
| POST | `/ideas/:id/vote` | ✅ | Upvote/downvote |
| POST | `/ideas/:id/bookmark` | ✅ | Toggle bookmark |
| POST | `/ideas/:id/milestones` | ✅ | Add milestone |
| PUT | `/ideas/:id/milestones/:mid/toggle` | ✅ | Toggle milestone completion |

### Feedback
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/feedback/:ideaId` | ✅ | Get idea's feedback |
| POST | `/feedback/:ideaId` | ✅ | Submit feedback (one per user per idea) |
| PUT | `/feedback/:feedbackId/helpfulness` | ✅ | Rate helpfulness |

### Comments
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/comments/:ideaId` | Optional | List comments |
| POST | `/comments/:ideaId` | ✅ | Create comment (supports threading) |
| PUT | `/comments/:commentId` | ✅ | Edit comment (author only) |
| DELETE | `/comments/:commentId` | ✅ | Soft-delete comment |
| POST | `/comments/:commentId/vote` | ✅ | Vote on comment |

### Collaborations
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/collaborations/idea/:ideaId` | ✅ | Get idea's collaborators |
| GET | `/collaborations/my-invitations` | ✅ | Get my pending invitations |
| POST | `/collaborations/idea/:ideaId/invite` | ✅ | Invite collaborator |
| PUT | `/collaborations/:collabId/respond` | ✅ | Accept/decline invitation |
| DELETE | `/collaborations/:collabId` | ✅ | Remove collaborator |

### Investment Interests
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/investments/opportunities` | ✅ | Browse investable ideas |
| GET | `/investments/my-investments` | ✅ Investor | Get my interests |
| GET | `/investments/idea/:ideaId` | ✅ Owner/Admin | Get idea's interests |
| POST | `/investments/idea/:ideaId` | ✅ Investor | Express interest |
| PUT | `/investments/:interestId/respond` | ✅ Owner | Respond to interest |

### Messages
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/messages` | ✅ | Send message |
| GET | `/messages/inbox` | ✅ | Get inbox |
| GET | `/messages/sent` | ✅ | Get sent messages |
| GET | `/messages/thread/:userId` | ✅ | Get thread with user |
| PUT | `/messages/:id/read` | ✅ | Mark as read |
| GET | `/messages/unread-count` | ✅ | Get unread count |

### Notifications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/notifications` | ✅ | Get my notifications |
| PUT | `/notifications/:id/read` | ✅ | Mark as read |
| PUT | `/notifications/read-all` | ✅ | Mark all as read |
| GET | `/notifications/unread-count` | ✅ | Get unread count |
| DELETE | `/notifications/:id` | ✅ | Delete notification |

### Admin
| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| GET | `/admin/dashboard` | ✅ | Admin |
| GET | `/admin/users` | ✅ | Admin |
| PUT | `/admin/users/:id/toggle-active` | ✅ | Admin |
| PUT | `/admin/users/:id/role` | ✅ | Admin |
| DELETE | `/admin/users/:id` | ✅ | Admin |
| PUT | `/admin/ideas/:id/moderate` | ✅ | Admin |
| GET | `/admin/analytics/growth` | ✅ | Admin |

---

## Validation Algorithm

The validation score (0-100) is a weighted composite of four pillars recomputed on every qualifying action:

| Pillar | Weight | Inputs |
|--------|--------|--------|
| **Engagement** | 30% | Log-scaled votes, views, comments, bookmarks |
| **Feedback Quality** | 30% | Average ratings, feedback volume, helpfulness ratio |
| **Traction** | 20% | Milestone completion percentage |
| **Investor Interest** | 20% | Weighted by type: bookmark (5), inquiry (15), meeting-request (30), offer (50) |

### Auto-Validation
When `validationScore ≥ 70`, the idea status is automatically upgraded to `validated`.

Score implementation: [`server/utils/validationScore.js`](server/utils/validationScore.js)

---

## Frontend Structure

```
client/src/
├── components/
│   ├── Navbar.js              # Responsive nav, role-aware links
│   ├── Footer.js              # 4-column footer
│   ├── ProtectedRoute.js      # Auth + role guard HOC
│   ├── IdeaCard.js            # Idea grid card
│   ├── ValidationScoreRing.js # SVG ring chart
│   └── LoadingSpinner.js
├── context/
│   └── AuthContext.js         # Auth state (login, register, logout)
├── hooks/
│   └── useAuth.js
├── pages/
│   ├── Home.js                # Landing hero + features
│   ├── Login.js / Register.js
│   ├── IdeaList.js            # Filterable idea grid
│   ├── IdeaDetail.js          # Tabbed detail (overview, comments, feedback, milestones, activity)
│   ├── CreateIdea.js / EditIdea.js
│   ├── Dashboard.js           # Personal dashboard + invitations
│   ├── Profile.js             # Profile & password management
│   ├── InvestorMarketplace.js # Investor-specific browsing
│   ├── Messages.js            # Inbox / Sent messaging
│   ├── Notifications.js       # Notification center
│   ├── AdminDashboard.js      # Admin stats, user mgmt, moderation, analytics charts
│   └── NotFound.js            # 404 page
├── services/
│   ├── api.js                 # Axios instance with token interceptor
│   └── index.js               # All API service modules
└── utils/
    └── constants.js           # Colors, labels, formatters
```

---

## Security

| Feature | Implementation |
|---------|----------------|
| Password hashing | bcryptjs (12 rounds) |
| JWT tokens | Short-lived access (15m) + long-lived refresh (7d) |
| Token refresh | Auto-refresh via Axios interceptor on 401 |
| Rate limiting | 100 requests per 15 min window (express-rate-limit) |
| Input validation | express-validator on all mutating endpoints |
| HTTP headers | Helmet.js for CSP, HSTS, X-Frame-Options, etc. |
| CORS | Configured for frontend origin |
| Role-based access | Middleware-enforced `authorize(...roles)` |
| XSS protection | Mongoose schema types + Helmet |
| NoSQL injection | Mongoose parameterized queries |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **MongoDB** ≥ 6.x (local) or MongoDB Atlas account
- **npm** ≥ 9.x

### 1. Clone & configure

```bash
cd IdeaNest

# Backend environment
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secrets
```

### 2. Install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 3. Seed the database (optional)

```bash
cd server
node utils/seed.js
```

This creates sample users, ideas, feedbacks, and comments. Default credentials are logged to console.

### 4. Run in development

```bash
# Terminal 1 – Backend
cd server
npm run dev

# Terminal 2 – Frontend
cd client
npm start
```

The React dev server proxies API calls to `http://localhost:5000`.

### 5. Default accounts after seeding

| Email | Password | Role |
|-------|----------|------|
| admin@ideanest.io | password123 | admin |
| alice@example.com | password123 | user (creator) |
| bob@example.com | password123 | investor |
| carol@example.com | password123 | user |
| dave@example.com | password123 | user |

---

## Deployment

### Docker (recommended)

```dockerfile
# server/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

```dockerfile
# client/Dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  mongo:
    image: mongo:7
    volumes:
      - mongo-data:/data/db
    ports:
      - '27017:27017'

  server:
    build: ./server
    ports:
      - '5000:5000'
    environment:
      - MONGO_URI=mongodb://mongo:27017/ideanest
      - JWT_SECRET=your-secret-here
      - JWT_REFRESH_SECRET=your-refresh-secret-here
      - NODE_ENV=production
    depends_on:
      - mongo

  client:
    build: ./client
    ports:
      - '80:80'
    depends_on:
      - server

volumes:
  mongo-data:
```

### Manual deployment

1. **MongoDB Atlas**: Create a free-tier cluster, whitelist your server IP, get connection string.
2. **Backend**: Deploy to Railway, Render, or AWS EC2. Set environment variables.
3. **Frontend**: Run `npm run build`, serve with Nginx or deploy to Vercel/Netlify.

### Environment variables (production)

```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/ideanest
JWT_SECRET=<random-256-bit-hex>
JWT_REFRESH_SECRET=<random-256-bit-hex>
CLIENT_URL=https://your-domain.com
```

---

## Seed Data

Run `node server/utils/seed.js` to populate the database with:

- 5 users (1 admin, 1 investor, 3 regular users)
- 3 ideas across different categories with milestones
- Structured feedback with 6-dimension ratings
- Threaded comments with votes

---

## Future Enhancements

1. **Real-time notifications** — WebSocket (Socket.IO) for live updates, typing indicators, and presence.
2. **File uploads** — AWS S3 / Cloudinary integration for pitch decks, images, and documents.
3. **AI-powered insights** — OpenAI integration for idea analysis, market sizing, competitor detection.
4. **Advanced analytics** — Creator analytics dashboard with engagement funnels, feedback sentiment analysis.
5. **Email notifications** — Nodemailer + SendGrid for transactional emails (verification, digest, alerts).
6. **OAuth 2.0** — Google / GitHub / LinkedIn login via Passport.js.
7. **Video pitches** — Embedded video recording and playback for idea presentations.
8. **Export & reports** — PDF generation for idea reports, investor pitch decks.
9. **Gamification** — Achievement badges, reputation points, leaderboards for top contributors.
10. **Mobile app** — React Native companion app for on-the-go idea management.
11. **Internationalization** — i18n support with react-intl for multi-language support.
12. **Advanced search** — Elasticsearch integration for fuzzy matching and relevance ranking.

---

## License

This project is developed as a full-stack engineering capstone / startup MVP. Use freely for educational and commercial purposes.
