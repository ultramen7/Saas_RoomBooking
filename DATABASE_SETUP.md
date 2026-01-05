# Database Setup Complete ✅

## What Was Fixed

1. **PostgreSQL Started**: Running in Docker container
2. **Database Credentials Updated**: Changed from `user:password` to `bookingroom:password`
3. **Schema Created**: All tables created with `prisma db push`
4. **Test Data Seeded**: Demo users, rooms, and settings added

## Current Setup

### PostgreSQL Container
- **Container**: Running via docker-compose
- **Port**: 5432 (accessible at localhost:5432)
- **Database**: bookingroom_db
- **User**: bookingroom
- **Password**: password

### Connection String
```
DATABASE_URL="postgresql://bookingroom:password@localhost:5432/bookingroom_db"
```

## Test Accounts

### Admin Account
- **Email**: admin@acme.com
- **Password**: admin123
- **Tenant ID**: acme-corp
- **Role**: ADMIN
- **Access**: Full settings management

### User Account
- **Email**: user@acme.com
- **Password**: user123
- **Tenant ID**: acme-corp
- **Role**: USER
- **Access**: Make bookings only

## Test Data Included

### Rooms
1. **Conference Room A** - Large conference room with video conferencing
2. **Meeting Room B** - Small meeting room for 4-6 people

### Settings (Default Configuration)
- **Slot Duration**: 30 minutes
- **Rest Time Before**: 0 minutes
- **Rest Time After**: 15 minutes
- **Business Hours**: 09:00 - 17:00
- **Enabled Days**: Monday - Friday (1-5)
- **Max Advance Booking**: 30 days
- **Min Advance Booking**: 1 day

## Quick Commands

### Start PostgreSQL Container
```bash
docker compose up -d postgres
```

### Stop PostgreSQL Container
```bash
docker compose down
```

### Check PostgreSQL Status
```bash
docker compose ps
```

### View PostgreSQL Logs
```bash
docker compose logs postgres
```

### Access Database with Prisma Studio
```bash
npx prisma studio
# Opens at http://localhost:5555
```

### Reset Database (WARNING: Deletes all data)
```bash
export DATABASE_URL="postgresql://bookingroom:password@localhost:5432/bookingroom_db"
npx prisma db push --force
npx ts-node --transpile-only prisma/seed-simple.ts
```

### Re-seed Database
```bash
export DATABASE_URL="postgresql://bookingroom:password@localhost:5432/bookingroom_db"
npx ts-node --transpile-only prisma/seed-simple.ts
```

## Application Access

- **Frontend**: http://localhost:3000
- **API**: http://localhost:3000/api
- **Database**: localhost:5432

## Login Process

1. Go to http://localhost:3000
2. Click "Login"
3. Enter credentials:
   - Tenant ID: `acme-corp`
   - Email: `user@acme.com` or `admin@acme.com`
   - Password: `user123` or `admin123`
4. Access dashboard

## Troubleshooting

### Database Connection Errors
```bash
# Check if PostgreSQL is running
docker compose ps

# Restart PostgreSQL
docker compose restart postgres

# Check logs
docker compose logs postgres
```

### Can't Connect After Restart
```bash
# Make sure .env.local has correct credentials
cat .env.local | grep DATABASE_URL

# Should show:
# DATABASE_URL="postgresql://bookingroom:password@localhost:5432/bookingroom_db"
```

### Reset Everything
```bash
# Stop all services
docker compose down -v

# Start PostgreSQL only
docker compose up -d postgres

# Wait for it to be ready
sleep 5

# Push schema
export DATABASE_URL="postgresql://bookingroom:password@localhost:5432/bookingroom_db"
npx prisma db push

# Seed data
npx ts-node --transpile-only prisma/seed-simple.ts

# Start dev server
npm run dev
```

## Notes

- PostgreSQL data persists in Docker volume `bookingroom_postgres_data`
- To completely wipe data, use `docker compose down -v` (removes volumes)
- The seed script is idempotent - you can run it multiple times safely
- For production, change the database password and NEXTAUTH_SECRET

## Next Steps

1. ✅ Test login with the provided credentials
2. ✅ Try making a booking
3. ✅ Test admin settings (login as admin)
4. 📝 Customize branding and styling
5. 🚀 Deploy to production when ready

---

**Status**: ✅ Database is fully operational and ready to use!
