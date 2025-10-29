# ADR 001: Clean Architecture Adoption

## Title

Adopt Clean Architecture for MalNutrix Application Structure

## Status

Accepted

## Context

MalNutrix is undergoing a complete architectural rewrite from a legacy system. The previous architecture had tightly coupled components, making testing difficult, maintenance challenging, and feature development slow. The application needs to support:

- Complex pediatric nutrition care workflows
- Offline-first functionality
- Multiple data sources and external integrations
- Long-term maintainability and scalability
- Comprehensive testing capabilities

The legacy architecture mixed business logic with UI components and data access, leading to:

- Difficult unit testing
- Tight coupling between layers
- Complex dependency management
- Hard to modify or extend features

## Decision

Implement Clean Architecture with three main layers:

1. **Presentation Layer** (React Native/Expo)
   - UI components and screens
   - Navigation logic
   - User interaction handling

2. **Core Layer** (Business Logic)
   - Domain entities and business rules
   - Use cases and application logic
   - Repository interfaces

3. **Adapter Layer** (Infrastructure)
   - External service implementations
   - Database access
   - API integrations
   - Framework-specific code

Dependencies flow inward only: Presentation → Core ← Adapter

## Consequences

### Positive

- **Testability**: Clear separation enables comprehensive unit testing
- **Maintainability**: Changes in one layer don't affect others
- **Flexibility**: Easy to swap implementations (e.g., database providers)
- **Scalability**: Clear boundaries support team growth and feature development
- **Technology Independence**: Core business logic independent of frameworks

### Negative

- **Initial Complexity**: Higher initial setup and learning curve
- **Boilerplate**: More interfaces and abstractions required
- **Development Speed**: Slower initial development compared to monolithic approach
- **File Organization**: More directories and files to manage

### Neutral

- **Learning Curve**: Team needs to understand architectural patterns
- **Documentation**: Requires clear documentation of layer responsibilities

## Alternatives Considered

### Traditional Layered Architecture

- **Rejected**: Still allows business logic leakage into presentation layer
- **Reason**: Doesn't enforce dependency direction as strictly

### Hexagonal Architecture

- **Rejected**: Similar benefits but more complex for mobile application
- **Reason**: Clean Architecture provides same benefits with clearer mobile focus

### Feature-Based Architecture

- **Rejected**: Would work for smaller apps but doesn't scale well
- **Reason**: MalNutrix requires domain separation for complex healthcare workflows

### Monolithic Architecture (Continue Legacy)

- **Rejected**: Maintains current problems of tight coupling
- **Reason**: Doesn't solve the core issues driving the rewrite

## Related ADRs

- ADR 002: Database Technology Selection
- ADR 003: State Management Strategy
- ADR 004: UI Framework Selection

## Notes

- Implementation follows the adapter/core/presentation layer structure
- Repository pattern used for data access abstraction
- Domain events used for cross-cutting concerns
- Dependency injection implemented with tsyringe
