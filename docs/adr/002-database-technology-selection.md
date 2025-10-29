# ADR 002: Database Technology Selection

## Title

Select SQLite with Drizzle ORM for Offline-First Data Management

## Status

Accepted

## Context

MalNutrix requires robust data management for sensitive medical information with offline-first capabilities. Key requirements include:

- **Offline-First**: Full functionality without internet connectivity
- **Data Privacy**: Local storage of sensitive patient medical data
- **Type Safety**: Compile-time guarantees for data operations
- **Migration Support**: Safe schema updates for production data
- **Performance**: Efficient queries for medical workflows
- **Cross-Platform**: Consistent behavior across iOS and Android

The application handles complex relationships between:

- Patient demographics and medical history
- Nutritional assessments and care plans
- Growth measurements and percentile calculations
- Reminder schedules and follow-up tracking

## Decision

Implement SQLite as the primary database with Drizzle ORM for the following reasons:

1. **Database Engine**: SQLite via `expo-sqlite`
   - Embedded, file-based database
   - No server required, perfect for offline-first
   - Cross-platform compatibility
   - ACID compliance for data integrity

2. **ORM**: Drizzle ORM
   - Type-safe query building
   - Schema definition with TypeScript
   - Migration system for schema changes
   - Lightweight and performant

3. **Schema Design**: Normalized relational model
   - Foreign key relationships
   - Data integrity constraints
   - Optimized for read-heavy medical workflows

## Consequences

### Positive

- **Offline Capability**: Full functionality without network dependency
- **Data Privacy**: Sensitive medical data stays on device
- **Type Safety**: Compile-time validation of database operations
- **Performance**: Fast local queries for medical data access
- **Reliability**: ACID transactions ensure data consistency
- **Migration Safety**: Automated schema updates with rollback capability

### Negative

- **Synchronization Complexity**: Multi-device sync requires additional implementation
- **Storage Limits**: Limited by device storage capacity
- **Query Complexity**: SQL knowledge required for complex queries
- **Testing**: More complex integration testing for database operations

### Neutral

- **Learning Curve**: Team needs SQL and Drizzle ORM knowledge
- **Backup Strategy**: Requires custom backup/restore implementation
- **Memory Usage**: SQLite can be memory-intensive for large datasets

## Alternatives Considered

### Firebase Firestore

- **Rejected**: Cloud dependency conflicts with offline-first requirement
- **Reason**: Requires internet for core functionality, privacy concerns

### Realm Database

- **Rejected**: Commercial license and vendor lock-in
- **Reason**: Open-source SQLite provides better long-term viability

### WatermelonDB

- **Rejected**: Additional abstraction layer increases complexity
- **Reason**: Drizzle provides sufficient type safety with less overhead

### SQLite with Raw SQL

- **Rejected**: Manual query building error-prone and hard to maintain
- **Reason**: Drizzle ORM provides type safety and better developer experience

### IndexedDB (Web Only)

- **Rejected**: Not available on native mobile platforms
- **Reason**: MalNutrix targets native iOS/Android primarily

## Related ADRs

- ADR 001: Clean Architecture Adoption
- ADR 003: State Management Strategy

## Notes

- Schema defined in `adapter/db/schema.ts`
- Migrations managed through Drizzle Kit
- Repository pattern implemented for data access abstraction
- Foreign key constraints enforced for data integrity
- Prepared statements used for performance and security
