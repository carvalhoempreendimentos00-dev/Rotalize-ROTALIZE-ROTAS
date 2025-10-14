# AI Rules - Rotas Braz

## Tech Stack Overview

• **Frontend Framework**: Vite + React 18 + TypeScript - Modern React development with strict TypeScript typing
• **UI Components**: shadcn/ui + Radix UI - Pre-built, accessible component library with consistent design system
• **Styling**: Tailwind CSS - Utility-first CSS framework with custom design tokens and 3D effects
• **Maps & Navigation**: Mapbox GL JS - Interactive maps with real-time location tracking and routing
• **Backend & Database**: Supabase - PostgreSQL database with real-time subscriptions, authentication, and Edge Functions
• **State Management**: React hooks + Tanstack Query - Local state with React hooks, server state with React Query
• **Routing**: React Router v6 - Client-side routing with centralized route definitions in App.tsx
• **Real-time Features**: Supabase Realtime - Live user positions, route updates, and admin monitoring
• **Authentication**: Supabase Auth - JWT-based authentication with role-based access control (admin/user)

## Library Usage Rules

### UI Components
- **ALWAYS use shadcn/ui components** for standard UI elements (Button, Input, Dialog, etc.)
- **DO NOT modify shadcn/ui components directly** - create wrapper components if customization needed
- **Use Radix UI primitives** for complex interactive components not covered by shadcn/ui
- **Lucide React** for all icons - consistent icon library throughout the app

### Styling Guidelines
- **Tailwind CSS ONLY** - no custom CSS files except for specific Mapbox overrides
- **Use design tokens** from tailwind.config.ts (primary, secondary, muted colors)
- **3D effects** available via custom CSS classes (btn-3d, text-3d, floating animations)
- **Responsive design** - always implement mobile-first responsive layouts

### Data & State Management
- **Supabase client** from `@/integrations/supabase/client` - NEVER use alternative import paths
- **Custom hooks** for complex logic (useAuth, useRealTimeLocation, useIdleTimer)
- **Tanstack Query** for server state management and caching
- **React useState/useEffect** for local component state only

### TypeScript Requirements
- **Strict typing** - NO implicit 'any' types allowed
- **Explicit parameter types** for all functions
- **Safe property access** with optional chaining and fallbacks
- **Interface consistency** - use database types from Supabase integration

### Component Architecture
- **Maximum 300 lines per component** - automatically split larger components
- **Single responsibility** - each component should have one clear purpose
- **Custom hooks** for reusable logic extraction
- **Props interfaces** - always define TypeScript interfaces for component props

## Supabase Integration Rules

### Database Operations
- **ALWAYS use** `@/integrations/supabase/client` import path
- **Real-time subscriptions** for live data (user positions, route updates, action history)
- **Row Level Security (RLS)** policies for data access control
- **Edge Functions** for admin operations and sensitive server-side logic

### Authentication Patterns
- **useAuth hook** for authentication state management
- **Role-based access** - admin vs user permissions
- **Automatic session management** with persistent login
- **Admin-only features** protected by role checks

### Real-time Features
- **User position tracking** with automatic location updates
- **Idle timer system** with warning and auto-logout
- **Live route monitoring** for admin dashboard
- **Action history logging** for audit trails

## File Structure Rules

### Component Organization
```
src/components/
├── ui/                 # shadcn/ui components (DO NOT EDIT)
├── [FeatureName].tsx   # Main feature components
└── [FeatureName]/      # Complex features with sub-components
```

### Hook Organization
```
src/hooks/
├── useAuth.ts          # Authentication logic
├── useRealTimeLocation.ts  # Location tracking
└── use[FeatureName].ts # Feature-specific hooks
```

### Utility Organization
```
src/utils/
├── googleMapsParser.ts # Google Maps link parsing
└── [featureName].ts    # Feature-specific utilities
```

## Development Patterns

### Error Handling
- **NO try/catch blocks** unless specifically requested - let errors bubble up for debugging
- **Console logging** for debugging and flow tracking
- **Toast notifications** for user feedback on actions
- **Graceful fallbacks** for optional features

### Performance Optimization
- **useCallback** for expensive functions passed as props
- **useMemo** for expensive calculations
- **React.memo** for components with stable props
- **Efficient re-renders** - minimize unnecessary state updates

### Security Considerations
- **Environment variables** for sensitive tokens (Mapbox, Supabase)
- **Admin-only operations** protected by server-side validation
- **Input validation** for user-submitted data
- **Safe coordinate handling** for map operations

## Mapbox Integration Rules

### Map Management
- **Single map instance** per component lifecycle
- **Proper cleanup** of markers and layers on unmount
- **Real-time marker updates** for user positions
- **Route visualization** with dynamic styling based on route type

### Location Services
- **High accuracy positioning** for precise tracking
- **Fallback coordinates** for geolocation failures
- **Address geocoding** with Mapbox Geocoding API
- **Google Maps link parsing** for address extraction

## Admin Features Rules

### Access Control
- **Admin email check** (`carvalhoempreendimentos00@gmail.com`) for admin privileges
- **Edge Functions** for sensitive admin operations
- **Real-time monitoring** of user activities and positions
- **Action logging** for all administrative actions

### User Management
- **Pre-defined user creation** via Edge Functions
- **User status management** (active/inactive)
- **Session management** with admin logout capabilities
- **Audit trail** for all user-related actions

## Code Quality Standards

### Naming Conventions
- **camelCase** for variables and functions
- **PascalCase** for components and interfaces
- **kebab-case** for file names
- **UPPER_CASE** for constants

### Documentation
- **JSDoc comments** for complex functions
- **Inline comments** for business logic explanations
- **README updates** for new features
- **Type definitions** for all interfaces

### Testing Considerations
- **Console logging** for debugging during development
- **Error boundaries** for graceful error handling
- **Fallback states** for loading and error conditions
- **User feedback** via toast notifications

## Deployment Rules

### Environment Configuration
- **Supabase integration** automatically configured
- **Mapbox token** managed via Edge Functions
- **Environment variables** for production secrets
- **Vercel deployment** optimized configuration

### Performance Monitoring
- **Real-time user tracking** for system monitoring
- **Action history** for usage analytics
- **Error logging** for debugging production issues
- **Idle user cleanup** for resource management