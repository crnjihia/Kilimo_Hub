# FarmAssist - Digital Farming Assistant

## Overview

FarmAssist is a comprehensive web application designed to help farmers manage their crops, track farming activities, monitor weather conditions, and stay organized with reminders. The application provides an offline-first experience with local storage capabilities and syncs data when online.

**Purpose**: Digital companion for managing crops, tracking activities, and staying ahead with weather-based farming insights.

**Target Users**: Farmers and agricultural professionals who need a simple, mobile-first tool to manage their farming operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Technology Stack

**Frontend Framework**: React with TypeScript
- Vite for build tooling and development server
- Wouter for client-side routing
- TanStack Query for server state management
- React Hook Form with Zod for form validation

**Backend Framework**: Node.js with Express
- RESTful API architecture
- HTTP server for serving static assets and API endpoints

**UI Component Library**: shadcn/ui (Radix UI primitives)
- Material Design 3 inspired design system adapted for agricultural use
- Tailwind CSS for styling with custom design tokens
- Responsive, mobile-first layouts

**Database**: PostgreSQL
- Drizzle ORM for type-safe database queries
- Schema-driven development with automatic type generation

### Application Architecture

**Offline-First Design**:
- localStorage-based persistence for all application data (profiles, crops, activities, reminders, weather)
- Sync queue for pending changes when offline
- Client-side data management with fallback to API when online
- Weather data caching with freshness checks

**Authentication Pattern**:
- Context-based authentication system (`AuthContext`)
- Local storage for session persistence
- Protected and public route wrappers
- Profile-based user management

**State Management**:
- React Context for global state (auth, theme)
- Local storage utilities for offline data persistence
- TanStack Query for server state (when online)
- Form state managed by React Hook Form

**Routing Strategy**:
- Client-side routing with Wouter
- Protected routes requiring authentication
- Public routes with redirect logic
- Dynamic routing for crop details (`/crops/[id]`)

### Data Model

**Core Entities**:

1. **Profiles** - User accounts with farm information
   - Basic info: name, email, password
   - Farm details: size, primary crops, location
   
2. **Crops** - Crop lifecycle tracking
   - Metadata: name, field, planting/harvest dates
   - Status tracking: planted, growing, harvested
   - User association

3. **Activities** - Farming activity logging
   - Types: planting, irrigation, fertilization, spraying, weeding, harvesting
   - Cost tracking and photo attachments
   - Linked to specific crops and users

4. **Reminders** - Task management
   - Manual and automated reminders (weather-based, schedule-based)
   - Status: pending, done, snoozed
   - Due date tracking

5. **Weather Data** - Cached weather information
   - Current conditions and forecasts
   - Location-based with timestamp for cache invalidation

### API Design

**RESTful Endpoints**:
- `/api/profiles` - User profile CRUD operations
- `/api/crops` - Crop management
- `/api/activities` - Activity logging
- `/api/reminders` - Reminder management

**Validation**: Zod schemas shared between client and server for consistent validation

**Error Handling**: Standardized error responses with appropriate HTTP status codes

### Design System

**Theme System**:
- Light/dark mode support via `ThemeContext`
- CSS custom properties for color tokens
- localStorage persistence for theme preference

**Typography**:
- Primary: DM Sans, Architects Daughter, Fira Code fonts
- Hierarchical sizing using Tailwind utilities
- Consistent font weights and spacing

**Color Palette**:
- Primary: Green tones for agricultural context (#2D7A3E / HSL 142 76% 36%)
- Semantic colors: destructive, muted, accent
- Border and elevation systems for depth

**Component Patterns**:
- Elevated cards with shadows
- Icon-based navigation with labels
- Touch-friendly targets (min-height 36-40px)
- Responsive grid layouts (1-3 columns based on viewport)

### Build & Deployment

**Development**:
- Vite dev server with HMR
- TypeScript checking
- ESBuild for server bundling

**Production Build**:
- Client: Vite build to `dist/public`
- Server: ESBuild bundled to `dist/index.cjs`
- Dependency bundling for reduced cold start times

**Database Migrations**:
- Drizzle Kit for schema migrations
- Push-based deployment (`db:push`)

## External Dependencies

### Third-Party Services

**Weather API**: OpenWeather API
- Real-time weather data fetching
- Location-based forecasts
- Cached locally with 30-minute freshness threshold

**Database Service**: PostgreSQL
- Configured via `DATABASE_URL` environment variable
- Connection pooling via `pg` library

### Key npm Packages

**Frontend**:
- `@tanstack/react-query` - Server state management
- `react-hook-form` + `@hookform/resolvers` - Form handling
- `zod` + `drizzle-zod` - Runtime validation
- `date-fns` - Date manipulation
- `wouter` - Lightweight routing
- Radix UI components - Accessible UI primitives

**Backend**:
- `express` - Web framework
- `drizzle-orm` - Type-safe ORM
- `pg` - PostgreSQL client
- `connect-pg-simple` - Session store

**Development Tools**:
- `vite` - Build tool
- `tsx` - TypeScript execution
- `esbuild` - Server bundling
- `tailwindcss` - Utility-first CSS

### Environment Variables

- `DATABASE_URL` - PostgreSQL connection string (required)
- `NODE_ENV` - Environment identifier (development/production)

### Font Resources

- Google Fonts CDN for web font delivery
- Preconnect hints for performance optimization