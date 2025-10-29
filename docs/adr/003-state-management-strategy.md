# ADR 003: State Management Strategy

## Title

Implement Hybrid State Management with Zustand and TanStack Query

## Status

Accepted

## Context

MalNutrix requires sophisticated state management to handle:

- **Complex UI State**: Form data, navigation state, UI preferences
- **Server State**: API responses, caching, synchronization status
- **Global Application State**: User authentication, app settings, offline status
- **Medical Data State**: Patient records, assessments, care plans
- **Real-time Updates**: Live data synchronization and notifications

The application must support:

- Offline-first functionality with local data persistence
- Real-time collaboration features (future)
- Complex form workflows for medical data entry
- Efficient re-rendering and performance optimization
- Type-safe state management throughout the application

## Decision

Implement a hybrid state management approach combining multiple specialized tools:

1. **Zustand** for Global Application State
   - Lightweight, type-safe state management
   - Simple API with minimal boilerplate
   - Redux DevTools integration for debugging
   - Persistent state with redux-persist

2. **TanStack Query** for Server State
   - Intelligent caching and background updates
   - Offline support with retry mechanisms
   - Optimistic updates for better UX
   - Request deduplication and race condition handling

3. **React Context** for Dependency Injection
   - Provider pattern for service injection
   - Clean Architecture compliance
   - Testable component dependencies

4. **React Hooks** for Local Component State
   - useState for simple component state
   - useReducer for complex component logic
   - Custom hooks for reusable stateful logic

## Consequences

### Positive

- **Performance**: Efficient re-rendering with minimal unnecessary updates
- **Developer Experience**: Type-safe APIs and excellent debugging tools
- **Scalability**: Clear separation of concerns for different state types
- **Offline Support**: Robust caching and synchronization capabilities
- **Testability**: Easy to mock and test state management logic
- **Flexibility**: Can adapt to changing requirements without major rewrites

### Negative

- **Complexity**: Multiple state management libraries to learn and maintain
- **Integration Overhead**: Coordinating between different state management systems
- **Bundle Size**: Additional dependencies increase application size
- **Learning Curve**: Team needs to understand multiple state management patterns

### Neutral

- **Migration Path**: Gradual adoption as features are implemented
- **Documentation**: Requires clear guidelines for when to use each approach
- **Consistency**: Team agreement on state management patterns

## Alternatives Considered

### Redux Toolkit Only

- **Rejected**: Too heavy for simple state, complex for server state
- **Reason**: TanStack Query provides better server state management

### Zustand Only

- **Rejected**: Lacks advanced server state features like caching and background updates
- **Reason**: Need specialized tool for API state management

### TanStack Query Only

- **Rejected**: Not designed for complex global application state
- **Reason**: Need persistent global state for app-wide features

### MobX

- **Rejected**: Mutable state conflicts with React's immutable principles
- **Reason**: Prefer immutable state management for predictability

### Jotai (Atomic State)

- **Rejected**: Too granular for application-level state management
- **Reason**: Zustand provides better organization for complex state

## Related ADRs

- ADR 001: Clean Architecture Adoption
- ADR 002: Database Technology Selection

## Notes

- Zustand stores organized by domain (auth, app, notifications)
- TanStack Query configured with custom hooks for API operations
- Redux-persist used for critical state persistence across app restarts
- State management follows single responsibility principle
- TypeScript interfaces defined for all state shapes
- Error boundaries implemented for state-related errors
