# Docker Setup & Troubleshooting

## 🐳 Running with Docker

### Quick Start

```bash
docker compose up -d
```

### What Happens

The first build takes **2-3 minutes** because it:

1. **Installs dependencies** (npm install) - 60-90 seconds
2. **Generates Prisma client** - 10 seconds
3. **Builds Next.js app** - 30-60 seconds
4. **Starts containers** - 10 seconds

Subsequent builds are **much faster** due to Docker caching.

---

## ✅ Successful Startup Signs

Watch the logs:

```bash
docker compose logs -f app
```

**Look for these messages:**

```
> next start
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

Then visit: **http://localhost:3000**

---

## 🐛 Common Issues & Solutions

### Issue 1: Build Takes Too Long

**Symptom**: Build seems stuck for 5+ minutes on `npm install`

**Solution**: This is normal on first build. Don't stop it.

- Wait for it to complete (usually 2-3 minutes)
- Check logs: `docker compose logs -f app`
- Verify Docker has enough disk space: `docker system df`

### Issue 2: Port 3000 Already in Use

**Symptom**:

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution**: Either change the port or free it up

```bash
# Option A: Kill the process using port 3000
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Option B: Use a different port in docker-compose.yml
# Change "3000:3000" to "3001:3000"
```

### Issue 3: Database Connection Error

**Symptom**:

```
error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution**: PostgreSQL container hasn't started yet

```bash
# Check PostgreSQL status
docker compose logs postgres

# Restart just PostgreSQL
docker compose restart postgres

# Then restart app
docker compose restart app
```

### Issue 4: Out of Disk Space

**Symptom**:

```
no space left on device
```

**Solution**:

```bash
# Remove old build cache
docker system prune -a

# Check available space
df -h

# Remove old images
docker image prune -a
```

### Issue 5: Build Fails with Webpack Errors

**This has been fixed!** The Dockerfile now:

1. Installs dependencies ✅
2. Generates Prisma client ✅
3. Copies source code ✅
4. Builds Next.js ✅

**If you still see webpack errors:**

```bash
# Clean and rebuild
docker compose down -v
docker system prune -f
docker compose up -d
```

---

## 📊 Checking Container Status

### View Running Containers

```bash
docker compose ps
```

Output should show:

```
NAME                    STATUS
bookingroom-postgres-1  Up (healthy)
bookingroom-app-1       Up (healthy)
```

### View Container Logs

```bash
# All containers
docker compose logs

# Just the app
docker compose logs app

# Just database
docker compose logs postgres

# Follow in real-time
docker compose logs -f app
```

### Run Commands in Container

```bash
# Database client
docker compose exec postgres psql -U bookingroom -d bookingroom_db

# App shell
docker compose exec app /bin/sh

# Run npm commands
docker compose exec app npm run db:push
docker compose exec app npm run db:seed
```

---

## 🔧 Manual Database Setup (if needed)

If the database doesn't initialize automatically:

```bash
# Connect to database
docker compose exec postgres psql -U bookingroom -d bookingroom_db

# Inside psql, check tables
\dt

# Exit
\q
```

---

## 🚀 Local Development Alternative

**If Docker is problematic, use local development:**

```bash
# Install dependencies locally
npm install

# Set up PostgreSQL locally
createdb bookingroom_db

# Configure .env.local
DATABASE_URL="postgresql://user:password@localhost:5432/bookingroom_db"

# Initialize database
npm run db:push
npm run db:seed

# Start dev server
npm run dev
```

---

## 🛑 Stopping & Cleaning Up

### Stop Containers

```bash
docker compose down
```

### Stop & Remove Volumes

```bash
docker compose down -v
```

### Complete Cleanup

```bash
docker compose down -v
docker system prune -a
```

---

## 🔍 Verification Checklist

After `docker compose up -d`:

- [ ] `docker compose ps` shows both containers as `Up`
- [ ] `docker compose logs app` shows "ready - started server"
- [ ] PostgreSQL is healthy: `docker compose logs postgres` shows healthy
- [ ] Can access http://localhost:3000
- [ ] Can login with test credentials

---

## 📝 Performance Tips

### Faster Builds

1. **Use .dockerignore** - Exclude node_modules, .next, .git
2. **Layer caching** - Change frequently-modified files last
3. **Smaller images** - Using alpine base image (6 MB vs 1 GB)

### Smaller Images

```bash
# View image size
docker images | grep bookingroom

# Should be around 500-700 MB
```

---

## 🔐 Environment Variables for Docker

Create a `.env.docker` file for Docker-specific settings:

```env
# Database
DB_USER=bookingroom
DB_PASSWORD=secure_password
DB_NAME=bookingroom_db

# Next.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-random-secret
```

Then run:

```bash
docker compose --env-file .env.docker up -d
```

---

## 📱 Port Mapping

Default ports:

- **Next.js App**: http://localhost:3000
- **PostgreSQL**: localhost:5432

To use different ports, edit `docker-compose.yml`:

```yaml
ports:
  - "3001:3000" # Access on port 3001
  - "5433:5432" # Access database on 5433
```

---

## ✨ Successful Setup

When everything works:

1. ✅ Both containers running
2. ✅ App accessible at http://localhost:3000
3. ✅ Can login with test credentials
4. ✅ Database is connected
5. ✅ Can create bookings

---

**Questions?** Check the main [README.md](README.md) or [SETUP.md](SETUP.md).

---

**Status**: Docker setup fixed and optimized ✅
