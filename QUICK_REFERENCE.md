# Quick Reference Guide

## Commands

```bash
# Development
npm run dev              # Start dev server (http://localhost:3000)
npm run build            # Build for production
npm start                # Start production server

# Database
npm run db:push          # Sync schema with database
npm run db:studio        # Open Prisma Studio
npm run db:seed          # Seed test data

# Code Quality
npm run lint             # Run ESLint
npm run type-check       # Check TypeScript errors
npm run format           # Format code with Prettier
```

## Environment Setup

```bash
# Create .env.local with:
DATABASE_URL="postgresql://user:password@localhost:5432/bookingroom_db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
```

## File Locations

| Feature         | Location               |
| --------------- | ---------------------- |
| Authentication  | `src/lib/auth.ts`      |
| Database Schema | `prisma/schema.prisma` |
| UI Components   | `src/components/ui/`   |
| API Routes      | `src/app/api/`         |
| Pages           | `src/app/dashboard/`   |
| Utilities       | `src/lib/utils.ts`     |

## Key Endpoints

| Method | Path                 | Purpose         |
| ------ | -------------------- | --------------- |
| POST   | `/api/auth/register` | Register user   |
| GET    | `/api/bookings`      | List bookings   |
| POST   | `/api/bookings`      | Create booking  |
| PUT    | `/api/settings`      | Update settings |
| GET    | `/api/rooms`         | List rooms      |

## Configuration Examples

### Change Slot Duration

```typescript
// In settings page or API
slotDuration: 15; // 15, 30, 45, or 60
```

### Add Rest Time

```typescript
restTimeBefore: 10; // 10 min before each booking
restTimeAfter: 5; // 5 min after each booking
```

### Set Business Hours

```typescript
businessHoursStart: "09:00";
businessHoursEnd: "17:00";
enabledDays: [1, 2, 3, 4, 5]; // Mon-Fri
```

## User Roles

| Role  | Permissions                               |
| ----- | ----------------------------------------- |
| ADMIN | Manage settings, rooms, view all bookings |
| USER  | Create and manage own bookings            |

## Database Models

- **Tenant** - Organization/Company
- **User** - User account with role
- **Room** - Bookable resource
- **Booking** - Room reservation
- **Settings** - Tenant configuration
- **RoomAvailability** - Weekly schedule

## Styling

- **Framework**: TailwindCSS
- **Components**: shadcn/ui
- **Colors**: Use Tailwind utilities
- **Responsive**: Mobile-first design
- **Dark Mode**: Built-in support

## Common Issues

| Issue            | Solution                                    |
| ---------------- | ------------------------------------------- |
| Port 3000 in use | `npx kill-port 3000`                        |
| Database error   | `npm run db:push`                           |
| Auth errors      | Clear cookies, regenerate `NEXTAUTH_SECRET` |
| Type errors      | Run `npm run type-check`                    |

## Deployment Checklist

- [ ] Generate new NEXTAUTH_SECRET
- [ ] Set DATABASE_URL
- [ ] Set NEXTAUTH_URL to production domain
- [ ] Run `npm run build`
- [ ] Test with `npm start`
- [ ] Deploy to Vercel/hosting

## Useful Links

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [NextAuth.js Documentation](https://next-auth.js.org/)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [TailwindCSS Docs](https://tailwindcss.com/docs)

## Git Workflow

```bash
git add .
git commit -m "feat: description of changes"
git push origin main
```

## Testing Login

```
Tenant: acme-corp
Admin: admin@acme.com / admin123
User:  user@acme.com / user123
```

## Project Stats

- **Files**: 40+
- **API Routes**: 9
- **UI Components**: 5+
- **Database Tables**: 6
- **Lines of Code**: 3000+
- **Features**: 20+

---

**Need Help?**

- Check SETUP.md for detailed setup instructions
- See README.md for full documentation
- Review PROJECT_SUMMARY.md for architecture details
