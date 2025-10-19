# The Gentleman's Cut - Getting Started

## Quick Start with Docker

This project uses Docker Compose to manage the PostgreSQL database dependency.

### Prerequisites

- Node.js 18+ installed
- Docker and Docker Compose installed
- OpenAI API key (get one from https://platform.openai.com/api-keys)

### Step 1: Start the Database

```bash
# Start PostgreSQL in Docker
docker-compose up -d

# Verify the database is running
docker-compose ps
```

The database will be available at `localhost:5432` with the following credentials:
- **Database**: `gentlemans_cut`
- **User**: `gentlemans_cut_user`
- **Password**: `gentlemans_cut_password`

### Step 2: Configure Environment Variables

Add your OpenAI API key to `.env.local`:

```bash
# Edit .env.local and replace with your actual API key
OPENAI_API_KEY="sk-your-actual-api-key-here"
```

The database URL is already configured to work with the Docker container.

### Step 3: Run Database Migrations

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init
```

This will create all the necessary tables (Barber, Booking, ChatSession).

### Step 4: Start the Development Server

```bash
npm run dev
```

The application will be available at http://localhost:3000

## Development Commands

### Database Management

```bash
# Start database
docker-compose up -d

# Stop database
docker-compose down

# Stop database and remove data
docker-compose down -v

# View database logs
docker-compose logs -f postgres

# Access database CLI
docker-compose exec postgres psql -U gentlemans_cut_user -d gentlemans_cut
```

### Prisma Commands

```bash
# Open Prisma Studio (visual database editor)
npx prisma studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Generate Prisma client after schema changes
npx prisma generate

# Create a new migration
npx prisma migrate dev --name your_migration_name
```

### Application Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Type check
npx tsc --noEmit
```

## Project Structure

```
gentlemans-cut/
├── docker-compose.yml          # PostgreSQL database container
├── .env                        # Prisma environment variables
├── .env.local                  # Next.js environment variables (add your OpenAI key here)
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/                   # Next.js app router
│   │   ├── api/              # API routes
│   │   ├── page.tsx          # Homepage
│   │   └── layout.tsx        # Root layout
│   ├── components/           # React components
│   ├── lib/
│   │   ├── ai/              # OpenAI integration
│   │   ├── services/        # Business logic
│   │   ├── repositories/    # Data access
│   │   └── db/              # Database client
│   └── constants/           # App constants
└── IMPLEMENTATION_STATUS.md  # Current implementation status
```

## Features

### Implemented
- ✅ Homepage with Hero, Gallery, and Contact sections
- ✅ Three-layer architecture (Routes → Services → Repositories)
- ✅ Complete backend API for bookings and availability
- ✅ AI integration with OpenAI (Reggie persona)
- ✅ Business rules (2-hour minimum, business hours, workload balancing)
- ✅ Payment service (dummy implementation)

### To Be Implemented
- ⏳ Chat interface page
- ⏳ Calendar view page
- ⏳ Chat UI components

## Testing the Application

### 1. Test Homepage
Visit http://localhost:3000 - you should see the hero section with "Book Your Appointment" button.

### 2. Test API Endpoints

```bash
# Test availability endpoint
curl "http://localhost:3000/api/availability?date=2024-10-25&serviceType=basic_cut"

# Test bookings list
curl "http://localhost:3000/api/bookings"
```

### 3. View Database
```bash
# Open Prisma Studio
npx prisma studio
```

This will open a web interface at http://localhost:5555 where you can view and edit database records.

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps

# View database logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

### Port Already in Use

If port 5432 is already in use:
```bash
# Stop existing PostgreSQL services
sudo systemctl stop postgresql

# Or modify docker-compose.yml to use a different port
# Change "5432:5432" to "5433:5432" and update DATABASE_URL
```

### Prisma Client Issues

```bash
# Regenerate Prisma client
npx prisma generate

# If that doesn't work, clean install
rm -rf node_modules
npm install
npx prisma generate
```

### Next.js Build Issues

```bash
# Clear Next.js cache
rm -rf .next

# Rebuild
npm run build
```

## Next Steps

To complete the full application:

1. **Implement Chat Interface** - Create the chat page and components
2. **Implement Calendar View** - Create the calendar page and components
3. **Add Real Payment Processing** - Replace dummy payment service with Stripe
4. **Deploy** - Deploy to Vercel or similar platform

See `IMPLEMENTATION_STATUS.md` for detailed progress and remaining tasks.

## Tech Stack

- **Framework**: Next.js 14+ with App Router & Turbopack
- **Language**: TypeScript (strict mode)
- **Database**: PostgreSQL 15
- **ORM**: Prisma
- **AI**: OpenAI GPT-4
- **Styling**: Tailwind CSS v4
- **Validation**: Zod
- **Date Handling**: date-fns
- **Notifications**: react-hot-toast

## Architecture

The application follows a strict **three-layer architecture**:

1. **Routes Layer** - HTTP handling and input validation
2. **Services Layer** - Business logic and orchestration
3. **Repositories Layer** - Data access only

This ensures:
- Clear separation of concerns
- Easy testing
- Maintainable codebase
- Scalable design

## Support

For issues or questions, refer to:
- `IMPLEMENTATION_STATUS.md` - Implementation progress
- `/Architecture` folder - Detailed architecture documentation
- `/Specifications` folder - Product specifications
