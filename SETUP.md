# Room Booking SaaS - Setup Guide

## Quick Start

### 1. Prerequisites

- Node.js 18+
- PostgreSQL 12+
- Git

### 2. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd bookingroom

# Install dependencies
npm install
```

### 3. Database Setup

```bash
# Create PostgreSQL database
createdb bookingroom_db

# Update .env.local with your database credentials
# DATABASE_URL="postgresql://user:password@localhost:5432/bookingroom_db"

# Push schema to database
npm run db:push

# Seed sample data (optional)
npm run db:seed
```

### 4. Environment Variables

Create `.env.local`:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/bookingroom_db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-secret-key"
```

Generate a secure NEXTAUTH_SECRET:

```bash
openssl rand -base64 32
```

### 5. Development

```bash
npm run dev
```

Visit http://localhost:3000

### Test Credentials (if seeded)

- **Admin**: admin@acme.com / admin123 / acme-corp
- **User**: user@acme.com / user123 / acme-corp

## Using Docker

```bash
# Build and start the full stack (includes PostgreSQL)
docker compose up -d

# View logs to monitor the build
docker compose logs -f app

# Stop containers
docker compose down

# Clean up volumes
docker compose down -v
```

**What happens:**

- Starts PostgreSQL container
- Builds the Next.js app (this may take 2-3 minutes on first run)
- Starts the app on port 3000
- Database available on port 5432

**Note**: The first build takes time because it:

1. Installs all dependencies (npm install)
2. Generates Prisma client
3. Builds the Next.js application

Subsequent builds will be faster due to Docker caching.

## Project Structure

```
bookingroom/
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   ├── auth/             # Auth pages
│   │   ├── dashboard/        # Protected pages
│   │   └── layout.tsx
│   ├── components/           # React components
│   │   └── ui/              # Shadcn UI components
│   ├── lib/                 # Utilities
│   └── middleware.ts        # NextAuth middleware
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── seed.ts             # Seed data
└── public/                 # Static files
```

## Key Features

### 1. Multi-Tenant Support

Each organization (tenant) has:

- Independent room management
- Separate user accounts
- Isolated booking data
- Custom settings

### 2. Booking Configuration

Admin settings for:

- **Slot Duration**: 15, 30, 45, or 60 minutes
- **Rest Time**: Buffer before/after bookings
- **Business Hours**: When bookings are allowed
- **Enabled Days**: Which weekdays to allow bookings
- **Advance Booking**: How many days ahead to allow

### 3. Room Management

- Create/edit/delete rooms
- Set weekly availability windows
- View all bookings per room

### 4. User Bookings

- Browse available time slots
- Book multiple slots
- Cancel bookings
- View booking history

## API Endpoints

### Authentication

```
POST   /api/auth/register        # Register new user
POST   /api/auth/[...nextauth]   # NextAuth endpoints
```

### Bookings

```
GET    /api/bookings             # List user's bookings
POST   /api/bookings             # Create booking
GET    /api/bookings/:id         # Get booking details
PUT    /api/bookings/:id         # Update booking
DELETE /api/bookings/:id         # Cancel booking
```

### Rooms

```
GET    /api/rooms                # List all rooms
POST   /api/rooms                # Create room
GET    /api/rooms/:id            # Get room details
PUT    /api/rooms/:id            # Update room
DELETE /api/rooms/:id            # Delete room
```

### Settings

```
GET    /api/settings             # Get tenant settings
PUT    /api/settings             # Update settings
```

## Database Schema

### Users & Tenants

- `Tenant` - Organizations
- `User` - Users with role-based access
- `Settings` - Tenant configurations

### Rooms & Bookings

- `Room` - Meeting rooms/resources
- `Booking` - Room reservations
- `RoomAvailability` - Weekly availability

## Troubleshooting

### Port 3000 already in use

```bash
npx kill-port 3000
npm run dev
```

### Database connection error

- Check PostgreSQL is running
- Verify DATABASE_URL in .env.local
- Ensure database exists: `createdb bookingroom_db`

### NextAuth errors

- Regenerate NEXTAUTH_SECRET
- Clear browser cookies
- Check NEXTAUTH_URL matches your domain

### Prisma errors

```bash
npx prisma db push      # Sync schema
npx prisma generate     # Regenerate client
npx prisma db seed      # Re-seed data
```

## Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Environment Variables on Vercel

- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Secure random key
- `NEXTAUTH_URL` - Your production domain

### Building for Production

```bash
npm run build
npm start
```

## Development Tips

### View database

```bash
npx prisma studio
```

### Generate new migration

```bash
npx prisma migrate dev --name migration_name
```

### Check for type errors

```bash
npm run type-check
```

### Format code

```bash
npm run format
```

## Support

For issues or questions:

1. Check the [README.md](README.md)
2. Review the API documentation
3. Open a GitHub issue

## License

MIT
