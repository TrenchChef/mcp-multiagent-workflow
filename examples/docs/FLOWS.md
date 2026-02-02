# Critical Flows

This document defines the critical workflows for this project. When these flows work correctly, they are **immutable** — do not change the order, steps, or contracts without explicit decision and documentation update.

## 1. User Authentication Flow

```
1. User submits credentials (email/password or OAuth)
2. Server validates credentials against auth service
3. On success: Generate session token (JWT, 24h expiry)
4. Token returned to client
5. Client stores token (httpOnly cookie or secure storage)
6. Subsequent requests include token in Authorization header
```

**Invariants:**
- Token expiry is always 24 hours
- Refresh tokens available for mobile clients only
- Failed attempts rate-limited (5 per minute)

## 2. Data Processing Flow

```
1. Request received with payload
2. Input validation against schema
3. Authorization check (user permissions)
4. Business logic processing
5. Database transaction (atomic)
6. Response construction
7. Audit log entry
```

**Invariants:**
- All database operations are transactional
- Audit log written for all mutations
- Response includes request ID for tracing

## 3. Error Handling Flow

```
1. Exception caught at handler level
2. Error classified (client/server/transient)
3. Error logged with context (no PII)
4. Appropriate HTTP status code selected
5. User-friendly message constructed
6. Error response returned
```

**Invariants:**
- Stack traces never exposed to clients
- All errors logged with correlation ID
- Transient errors trigger retry guidance

## 4. Deployment Flow

```
1. PR merged to main
2. CI runs tests and builds
3. Staging deployment (automatic)
4. Smoke tests on staging
5. Production deployment (manual approval)
6. Health checks verified
7. Rollback ready for 30 minutes
```

**Invariants:**
- No direct push to main
- All changes require PR review
- Production deploys require manual approval
