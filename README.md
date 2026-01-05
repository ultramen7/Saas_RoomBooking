# Room Booking SaaS

A modern, scalable SaaS application for managing room bookings with configurable slots, rest times, and availability settings.

## Features

✨ **Multi-tenant Architecture** - Support multiple organizations/companies  
📅 **Flexible Booking Slots** - Configure 15, 30, 45, or 60-minute slots  
⏱️ **Rest Time Management** - Block time before/after bookings  
🕒 **Business Hours** - Set availability windows and enabled days  
👥 **User Authentication** - Secure login with role-based access  
📊 **Admin Dashboard** - Manage settings and view all bookings  
🎨 **Modern UI** - Built with shadcn/ui components and Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, React
- **UI**: shadcn/ui, TailwindCSS, Lucide Icons
- **Backend**: Next.js API Routes, Node.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **Forms**: React Hook Form, Zod validation
- **Notifications**: React Hot Toast

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 12+
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd bookingroom
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.local.example .env.local
   ```

   Update the `.env.local` file with your configuration:

   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/bookingroom_db"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-change-in-production"
   ```

4. **Set up the database**

   ```bash
   npx prisma db push
   npx prisma db seed  # Optional: seed with sample data
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── bookings/      # Booking management
│   │   ├── rooms/         # Room management
│   │   └── settings/      # Settings management
│   ├── auth/              # Auth pages (login, register)
│   ├── dashboard/         # Protected dashboard pages
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   └── ui/               # Reusable UI components
├── lib/                  # Utility functions
│   ├── auth.ts          # NextAuth configuration
│   ├── prisma.ts        # Prisma client
│   ├── session.ts       # Session utilities
│   └── utils.ts         # Helper functions
└── prisma/              # Database schema
    └── schema.prisma
```

## API Documentation

### Authentication

- `POST /api/auth/[...nextauth]` - NextAuth.js authentication
- `POST /api/auth/register` - User registration

### Bookings

- `GET /api/bookings` - Get user's bookings
- `POST /api/bookings` - Create a new booking
- `GET /api/bookings/[id]` - Get booking details
- `PUT /api/bookings/[id]` - Update booking status
- `DELETE /api/bookings/[id]` - Cancel a booking

### Rooms

- `GET /api/rooms` - List all rooms
- `POST /api/rooms` - Create a new room
- `GET /api/rooms/[id]` - Get room details
- `PUT /api/rooms/[id]` - Update room
- `DELETE /api/rooms/[id]` - Delete room

### Settings

- `GET /api/settings` - Get tenant settings
- `PUT /api/settings` - Update tenant settings

## Database Schema

### Core Models

- **User** - Users with multi-tenant support
- **Tenant** - Organizations/companies
- **Room** - Meeting rooms or resources
- **Booking** - Room reservations
- **RoomAvailability** - Weekly availability per room
- **Settings** - Tenant-specific configuration

## Configuration Options

### Booking Settings

- **Slot Duration**: 15, 30, 45, or 60 minutes
- **Rest Time**: Buffer time before/after bookings (0-60 minutes)
- **Business Hours**: Start and end times for bookings
- **Enabled Days**: Which days bookings are allowed
- **Advance Booking**: How far in advance users can book

## Usage Examples

### Create a Booking

```typescript
const response = await fetch("/api/bookings", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    roomId: "room-123",
    startTime: new Date("2024-01-20T10:00:00").toISOString(),
    endTime: new Date("2024-01-20T10:30:00").toISOString(),
  }),
});
```

### Update Settings

```typescript
const response = await fetch("/api/settings", {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    slotDuration: 30,
    restTimeBefore: 5,
    restTimeAfter: 10,
    businessHoursStart: "09:00",
    businessHoursEnd: "18:00",
    enabledDays: [1, 2, 3, 4, 5], // Mon-Fri
  }),
});
```

## Deployment

### Using Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Using Docker

```bash
docker build -t room-booking-saas .
docker run -p 3000:3000 room-booking-saas
```

## Development

### Database Migrations

```bash
npx prisma migrate dev --name migration_name
```

### View Database

```bash
npx prisma studio
```

### Build for Production

```bash
npm run build
npm start
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Submit a pull request

## License

MIT

## Support

For support, email support@roombooking.com or open an issue on GitHub.
