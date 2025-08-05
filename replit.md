# 29 Card Game

## Overview

This is a web-based implementation of the traditional South Asian card game "29". The application is built as a full-stack multiplayer card game supporting single-player (against AI), online multiplayer, and Bluetooth gameplay modes. The game follows the classic 29 card game rules with bidding, trump suit selection, and trick-taking mechanics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and component-based development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query for server state management and custom React hooks for game state
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Build Tool**: Vite for fast development and optimized production builds
- **Real-time Communication**: WebSocket connection for multiplayer functionality

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript for full-stack type safety
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **WebSocket Server**: Native WebSocket implementation for real-time multiplayer communication
- **Session Management**: Express sessions with PostgreSQL session store

### Game Logic Architecture
- **Game Engine**: Custom game logic implementation handling card distribution, bidding phases, trump selection, and trick evaluation
- **AI Players**: Intelligent AI opponents with difficulty levels and strategic decision-making
- **Game State Management**: Centralized game state with immutable updates and event-driven architecture
- **Validation**: Comprehensive move validation and game rule enforcement

### Component Structure
- **Modular Components**: Reusable game components (GameCard, GameTable, BiddingModal, TrumpSuitModal)
- **Custom Hooks**: Dedicated hooks for game logic (useGame), WebSocket communication (useWebSocket), and UI state
- **Shared Schema**: Common TypeScript definitions shared between client and server
- **Animation Framework**: Framer Motion for smooth card animations and transitions

### Development Features
- **Hot Module Replacement**: Vite HMR for instant development feedback
- **TypeScript Configuration**: Strict type checking with path mapping for clean imports
- **Code Organization**: Monorepo structure with shared utilities and clear separation of concerns

## External Dependencies

### Database Integration
- **Neon Database**: Serverless PostgreSQL database for production data persistence
- **Drizzle Kit**: Database migration and schema management tools
- **Connection Pooling**: @neondatabase/serverless for optimized database connections

### UI Component Library
- **Radix UI**: Headless UI primitives for accessibility and flexibility
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Class Variance Authority**: Type-safe variant management for component styling
- **Framer Motion**: Animation library for enhanced user experience

### Development Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration
- **TypeScript**: Static type checking across the entire codebase

### Third-party Services
- **Replit Integration**: Development environment optimization with runtime error handling
- **WebSocket Protocol**: Real-time bidirectional communication for multiplayer features
- **Session Storage**: Persistent session management for user authentication and game continuity

### Utility Libraries
- **Date-fns**: Date manipulation and formatting utilities
- **Clsx/Tailwind-merge**: Dynamic CSS class composition
- **Zod**: Runtime type validation and schema definition
- **React Hook Form**: Form state management with validation
- **React Query**: Server state synchronization and caching