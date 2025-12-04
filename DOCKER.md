# Docker Setup Guide

This guide explains how to run the Library Management System using Docker.

## Prerequisites

- Docker Desktop installed ([Download](https://www.docker.com/products/docker-desktop))
- Docker Compose (included with Docker Desktop)

## Quick Start

### Production Mode

1. **Create environment file** (if not exists):
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set your configuration, especially:
   - `JWT_SECRET` - A secure random string
   - `MONGODB_URI` - Will be set automatically in docker-compose

2. **Build and start all services**:
   ```bash
   docker-compose up -d
   ```

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - MongoDB: localhost:27017

4. **View logs**:
   ```bash
   docker-compose logs -f
   ```

5. **Stop all services**:
   ```bash
   docker-compose down
   ```

### Development Mode

1. **Start development environment**:
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

2. **View logs**:
   ```bash
   docker-compose -f docker-compose.dev.yml logs -f
   ```

3. **Stop development services**:
   ```bash
   docker-compose -f docker-compose.dev.yml down
   ```

## Individual Service Commands

### Build Individual Services

```bash
# Build backend only
docker-compose build backend

# Build frontend only
docker-compose build frontend

# Build all services
docker-compose build
```

### Run Individual Services

```bash
# Start only MongoDB
docker-compose up -d mongodb

# Start backend and MongoDB
docker-compose up -d mongodb backend

# Start all services
docker-compose up -d
```

### View Service Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Execute Commands in Containers

```bash
# Access backend container
docker-compose exec backend sh

# Access frontend container
docker-compose exec frontend sh

# Access MongoDB container
docker-compose exec mongodb mongosh
```

## Docker Commands Reference

### Backend Only

```bash
# Build backend image
cd backend
docker build -t library-backend .

# Run backend container
docker run -d \
  --name library-backend \
  -p 5000:5000 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/library-management \
  -e JWT_SECRET=your-secret-key \
  library-backend
```

### Frontend Only

```bash
# Build frontend image
cd frontend
docker build -t library-frontend .

# Run frontend container
docker run -d \
  --name library-frontend \
  -p 3000:80 \
  library-frontend
```

## Environment Variables

Create a `.env` file in the root directory:

```env
# JWT Secret (REQUIRED)
JWT_SECRET=your-super-secret-jwt-key-change-this

# OpenAI API Key (Optional)
OPENAI_API_KEY=your-openai-api-key

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password

# Library Settings
LIBRARY_NAME=Library Management System
```

## Volumes and Data Persistence

Docker Compose creates named volumes for data persistence:

- `mongodb_data`: MongoDB database files
- `mongodb_config`: MongoDB configuration
- `backend_logs`: Backend application logs

To remove all data (including database):

```bash
docker-compose down -v
```

## Health Checks

All services include health checks:

- **MongoDB**: Checks database connectivity
- **Backend**: Checks API endpoint availability
- **Frontend**: Checks web server health

View health status:

```bash
docker-compose ps
```

## Troubleshooting

### Port Already in Use

If ports 3000, 5000, or 27017 are already in use:

1. Stop the conflicting service, or
2. Modify ports in `docker-compose.yml`:
   ```yaml
   ports:
     - "3001:80"  # Change frontend port
     - "5001:5000"  # Change backend port
     - "27018:27017"  # Change MongoDB port
   ```

### Container Won't Start

1. Check logs:
   ```bash
   docker-compose logs [service-name]
   ```

2. Rebuild containers:
   ```bash
   docker-compose build --no-cache
   docker-compose up -d
   ```

### MongoDB Connection Issues

1. Ensure MongoDB container is healthy:
   ```bash
   docker-compose ps mongodb
   ```

2. Check MongoDB logs:
   ```bash
   docker-compose logs mongodb
   ```

3. Verify connection string in backend environment variables

### Frontend Can't Connect to Backend

1. Ensure both containers are on the same network
2. Check `REACT_APP_API_URL` in frontend environment
3. Verify backend is accessible: `curl http://localhost:5000/api/books`

### Clear Everything and Start Fresh

```bash
# Stop and remove all containers, networks, and volumes
docker-compose down -v

# Remove all images
docker-compose down --rmi all

# Rebuild and start
docker-compose build --no-cache
docker-compose up -d
```

## Production Deployment

For production deployment:

1. **Update environment variables** in `.env` file
2. **Use production Dockerfiles** (default)
3. **Set secure JWT_SECRET**
4. **Configure proper MongoDB connection** (consider MongoDB Atlas)
5. **Set up reverse proxy** (nginx/traefik) for SSL/TLS
6. **Enable logging and monitoring**

### Example Production Setup

```bash
# Build for production
docker-compose -f docker-compose.yml build

# Start in production mode
docker-compose -f docker-compose.yml up -d

# Monitor logs
docker-compose -f docker-compose.yml logs -f
```

## Development Workflow

1. **Start development environment**:
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

2. **Make code changes** - Files are mounted as volumes, changes reflect immediately

3. **View logs**:
   ```bash
   docker-compose -f docker-compose.dev.yml logs -f backend
   ```

4. **Stop when done**:
   ```bash
   docker-compose -f docker-compose.dev.yml down
   ```

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [MongoDB Docker Image](https://hub.docker.com/_/mongo)
- [Node.js Docker Image](https://hub.docker.com/_/node)
- [Nginx Docker Image](https://hub.docker.com/_/nginx)

