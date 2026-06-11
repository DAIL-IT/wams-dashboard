# WAMS Dashboard (Warehouse Automated Management System)

A comprehensive full-stack dashboard for managing warehouse operations, featuring real-time inventory tracking, drone flight monitoring, camera feeds, and warehouse layout management.

## 🚀 Overview

The **WAMS Dashboard** provides a centralized interface for warehouse administrators to monitor and manage logistics operations efficiently. It integrates drone technology for automated scanning and inventory management, providing real-time data visualization and interactive controls.

## 🛠️ Tech Stack

### Frontend

- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, Lucide React
- **State Management**: Redux Toolkit & Zustand
- **Visualization**: Recharts, React Flow (@xyflow/react)
- **3D Rendering**: Three.js (React Three Fiber/Drei)
- **Routing**: React Router

### Backend

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express
- **Database**: MongoDB (Mongoose)
- **Caching & Queues**: Redis (BullMQ, ioredis)
- **Real-time Communication**: WebSockets (`ws`)
- **Authentication**: JWT & HTTP-only Cookies
- **Development Utility**: Nodemon

### Infrastructure

- **Containerization**: Docker & Docker Compose
- **Database**: MongoDB & Redis Stack

## ⚙️ Project Structure

```text
├── client/          # Vite-based React frontend
├── server/          # Node.js/Express backend
├── docker-compose.yml # Infrastructure configuration
├── redis-stack.conf  # Redis configuration
└── init-mongo.sh     # MongoDB initialization script
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v18+)
- npm or yarn
- Docker Desktop

### 1. Infrastructure Setup

The project requires MongoDB and Redis. You can spin them up easily using Docker:

```bash
docker-compose up -d
```

### 2. Backend Setup

1. Navigate to the server directory:
    ```bash
    cd server
    ```
2. Install dependencies:
    ```bash
    npm install
    ```
3. Create a `.env` file (refer to `.env.development` for required variables):
    ```bash
    cp .env.development .env
    ```
4. Start the development server:
    ```bash
    npm run dev
    ```

### 3. Frontend Setup

1. Navigate to the client directory:
    ```bash
    cd client
    ```
2. Install dependencies:
    ```bash
    npm install
    ```
3. Start the Vite development server:
    ```bash
    npm run dev
    ```

## 🔑 Environment Variables

The backend requires the following environment variables in a `.env.development` file within the `server` directory:

```env
PORT=8000
ORIGIN="*"
NODE_ENV="development"

# MongoDB
MONGODB_URL="mongodb://localhost:27017/wams?authSource=admin"
DB_NAME="wams"

# Redis
REDIS_URL="redis://:password@localhost:6379"
REDIS_LIMIT=10
REDIS_WINDOW=60

# Auth Secrets
JWT_SECRET="your_jwt_secret"
JWT_REFRESH_SECRET="your_refresh_secret"
JWT_EXPIRATION="24h"
JWT_REFRESH_EXPIRATION="30d"
COOKIE_SECRET="your_cookie_secret"

# OAuth (Optional)
GOOGLE_CLIENT_ID="your_google_client_id"
GOOGLE_CLIENT_SECRET="your_google_client_secret"
APPLE_CLIENT_ID="your_apple_client_id"

# Storage (AWS S3)
AWS_ACCESS_KEY_ID="your_access_key"
AWS_SECRET_ACCESS_KEY="your_secret"
AWS_BUCKET_NAME="your_bucket"
AWS_REGION="us-east-1"

# Email (Resend)
RESEND_API_KEY="your_resend_api_key"
```

## ✨ Key Features

- **Interactive Dashboard**: Real-time overview of warehouse stats.
- **Drone Monitoring**: Live tracking of drone flights and status.
- **Inventory Management**: Detailed view and management of warehouse stock.
- **Layout Builder**: Interactive tools for designing and visualizing warehouse layouts.
- **Live Camera Feeds**: Integration with warehouse camera systems.
- **Analytics**: Data-driven insights into warehouse performance.

## 📄 License

ISC License
