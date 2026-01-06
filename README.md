# Home Design & Planning Suite

A comprehensive home design application with architectural design, land preparation, and garden planning modules. Built with React, TypeScript, Three.js for 3D visualization, Express, and PostgreSQL.

## Features

### 🏠 Architectural Design Module

- Interactive 2D and 3D floor plan builder with drag-and-drop room elements
- Customizable room dimensions, wall types, and materials
- Pre-built house templates organized by style (modern, traditional, colonial, etc.)
- Door, window, and fixture placement tools
- Layer management for different design aspects
- Real-time dimension calculations and space optimization suggestions

### 🌍 Land Preparation Module

- Topographical site mapping and terrain visualization
- Slope analysis and drainage planning tools
- Soil composition selector with recommendations
- Foundation planning tools (basement, crawl space, slab-on-grade options)
- Utilities planning (water, electricity, sewage, gas line routing)
- Environmental assessment checklist
- Regulatory compliance tracker

### 🌱 Garden Planning Module

- Landscape design canvas with seasonal visualization
- Plant library with detailed specifications
- Sunlight/shade mapping based on house orientation
- Water feature designer (pools, ponds, fountains)
- Hardscaping tools (patios, walkways, borders, fencing)
- Budget calculator for landscaping materials
- Maintenance schedule generator

### 📊 Project Management

- Create, save, and organize multiple projects
- Project timeline and milestone tracking
- Cost estimation tools with breakdowns by category
- Vendor/contractor management system
- Document storage and sharing capabilities
- Export designs as PDF, images, or project files

## Tech Stack

### Frontend

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Three.js / React Three Fiber** - 3D rendering
- **Tailwind CSS** - Styling
- **Radix UI** - Accessible UI components
- **TanStack Query** - Server state management
- **Zustand** - Client state management

### Backend

- **Node.js / Express** - API server
- **TypeScript** - Type safety
- **Prisma** - ORM
- **PostgreSQL** - Database
- **Redis** - Caching & sessions
- **Socket.io** - WebSocket server
- **JWT** - Authentication

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- Docker (optional)

### Development Setup

1. **Clone the repository**

```bash
git clone https://github.com/your-org/homedesign.git
cd homedesign
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Set up the database**

```bash
cd packages/backend
npx prisma migrate dev
npx prisma db seed
```

5. **Start development servers**

```bash
# From root directory
npm run dev
```

This will start:

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

### Using Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## Project Structure

```
homedesign/
├── packages/
│   ├── backend/
│   │   ├── prisma/
│   │   │   ├── schema.prisma    # Database schema
│   │   │   └── seed.ts          # Seed data
│   │   └── src/
│   │       ├── index.ts         # Express server
│   │       ├── socket.ts        # WebSocket handlers
│   │       ├── middleware/      # Auth, error, upload
│   │       ├── routes/          # API routes
│   │       └── utils/           # Helpers
│   └── frontend/
│       └── src/
│           ├── components/
│           │   ├── design/      # 2D/3D editors
│           │   ├── layout/      # App layout
│           │   └── ui/          # UI primitives
│           ├── contexts/        # React contexts
│           ├── lib/             # API, utilities
│           ├── pages/           # Route pages
│           └── styles/          # Global styles
├── docker-compose.yml
└── package.json
```

## Environment Variables

| Variable     | Description                  | Default               |
| ------------ | ---------------------------- | --------------------- |
| NODE_ENV     | Environment mode             | development           |
| DATABASE_URL | PostgreSQL connection string | -                     |
| REDIS_URL    | Redis connection string      | -                     |
| JWT_SECRET   | JWT signing secret           | -                     |
| CORS_ORIGIN  | Allowed CORS origins         | http://localhost:5173 |
| PORT         | Backend server port          | 3000                  |

## License

This project is licensed under the MIT License.

**Frontend Stack:**

- Modern responsive UI framework (React, Vue, or Angular)
- Real-time 3D rendering (Three.js or Babylon.js)
- Drag-and-drop functionality (React DnD or similar)
- State management solution
- Mobile-responsive design

**Backend Stack:**

- RESTful API or GraphQL backend
- User authentication and authorization
- Database design for projects, designs, users, and resources
- File upload and storage system
- Real-time collaboration features (optional but preferred)

**Database:**

- Relational database schema for users, projects, designs, materials
- Indexed queries for performance
- Data backup and recovery mechanisms

### User Experience Requirements

- Intuitive onboarding for new users
- Progressive disclosure of advanced features
- Tutorial system with guided walkthroughs
- Contextual help and tooltips throughout
- Undo/redo functionality across all modules
- Dark/light mode support
- Accessibility compliance (WCAG 2.1 AA)

### Deliverables

1. Complete source code repository with clear project structure
2. Installation and setup instructions
3. API documentation
4. Database schema and migrations
5. Deployment configuration (Docker, cloud platform ready)
6. Basic test suite covering core functionality
7. Sample data/fixtures for testing

### Quality Standards

- Clean, well-documented, maintainable code
- DRY principles and proper separation of concerns
- Error handling and validation at all layers
- Performance optimization for large design files
- Security best practices (input validation, sanitization, authentication)

---

## Why This Prompt Works

1. **Specificity** — Defines exact features, not vague requirements
2. **Scope Clarity** — Distinguishes three core modules and support systems
3. **Technical Guidance** — Suggests appropriate tech stacks without being overly restrictive
4. **User-Centric** — Emphasizes UX and accessibility
5. **Deliverables-Focused** — Makes success criteria explicit
6. **Scalability** — Allows for MVP first, then advanced features

You can adjust the tech stack suggestions, add or remove features, or emphasize certain areas (e.g., "prioritize 3D visualization" or "focus on mobile-first design") based on your specific needs!
