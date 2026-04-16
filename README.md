
## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+
- **MongoDB** installed locally (MongoDB Compass) or MongoDB Atlas
- **npm** or **yarn**

### Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd assignment1

# 2. Install backend dependencies
cd backend
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# 4. Start the server
npm run dev
```

### Access

- **Frontend**: http://localhost:3000
- **API Docs (Swagger)**: http://localhost:3000/api-docs
## ⚙️ Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/scalable-rest-api (FOR MONGODB COMPASS)` |
| `JWT_SECRET` | Secret key for JWT signing | (set your own) |
| `JWT_EXPIRE` | Token expiration time | `7d` |
| `NODE_ENV` | Environment mode | `development` |

