# Ecommerce Platform
## Final Engineering & Architecture Blueprint

**Architecture:** AI-Native Capability-First Modular Monolith  
**Framework:** Next.js App Router  
**License:** AGPL-3.0 (proposed)  
**Deployment:** Self-hostable, Docker-compatible

---

# 1. Product Vision

Build an open-source, full-stack, AI-agent-first ecommerce platform using a single Next.js application.

The platform includes:

- Customer storefront.
- Administration dashboard.
- Customer and administrator authentication.
- Product, inventory and order management.
- Checkout and payment integrations.
- Marketing and CMS functionality.
- AI agents for commerce operations.
- Versioned APIs for mobile applications and external integrations.
- Extensible provider and plugin architecture.
- Self-hosting and cloud deployment support.

### Product principles

1. Modular monolith, not microservices.
2. Capability-first business architecture.
3. AI-native, not AI bolted on later.
4. Server-first Next.js development.
5. API-first external integration support.
6. PostgreSQL as the source of truth.
7. Provider-independent integrations.
8. Security and permissions by default.
9. YAGNI: avoid premature infrastructure.
10. Fast feature development and contributor-friendly code.

---

# 2. Final Technology Stack

| Layer | Technology |
|---|---|
| Full-stack framework | Latest stable Next.js App Router |
| UI framework | React |
| Language | TypeScript strict mode |
| Runtime | Node.js LTS |
| Package manager | Bun |
| Database | PostgreSQL |
| ORM | Drizzle ORM |
| Authentication | Better Auth |
| Validation | Zod |
| UI styling | Tailwind CSS v4 |
| Component library | shadcn/ui + Base UI |
| Forms | React Hook Form |
| Data tables | TanStack Table |
| Client state | Zustand, only when needed |
| Server state | TanStack Query, only when needed |
| AI framework | Vercel AI SDK |
| API | Next.js Route Handlers |
| API specification | OpenAPI 3.1 |
| API validation | Zod |
| Storage | S3-compatible / Cloudflare R2 |
| Search | PostgreSQL Full-Text Search |
| Background processing | PostgreSQL outbox + worker |
| Testing | Vitest + Playwright |
| Monitoring | Sentry + OpenTelemetry |
| Deployment | Docker + Docker Compose |

### Explicitly excluded initially

- NestJS or a separate backend.
- Elysia.
- Microservices.
- Redis.
- Temporal.
- Elasticsearch.
- Dedicated message brokers.
- GraphQL.
- Kubernetes.

Introduce these only when measurable requirements justify them.

Use the latest compatible stable releases at implementation time. Pin dependencies and commit the Bun lockfile.

---

# 3. Core Architecture

Use a capability-first modular monolith.

```text
                 APPLICATION INTERFACES
                           |
          ┌────────────────┼────────────────┐
          |                |                |
       Storefront        Admin            Mobile
          |                |                |
          └────────────────┼────────────────┘
                           |
                    API / ACTIONS
                           |
                   CAPABILITY LAYER
                           |
             Authorization + Validation
                           |
                 COMMERCE DOMAIN LAYER
                           |
                 WORKFLOW / EVENTS
                           |
                   INFRASTRUCTURE
                           |
                       PostgreSQL
```

### Three primary interfaces

**1. Next.js Server Actions**

For internal storefront and admin mutations.

**2. Next.js Route Handlers**

For mobile applications, external integrations, webhooks and public APIs.

**3. AI Tool Registry**

For controlled AI-agent access to commerce capabilities.

All three must use the same domain services. Never duplicate business logic.

---

# 4. Project Structure

Use feature-first organization with Next.js route groups.

```text
src/
├── app/
│   ├── (store)/
│   │   ├── page.tsx
│   │   ├── products/
│   │   ├── categories/
│   │   ├── collections/
│   │   ├── cart/
│   │   ├── checkout/
│   │   └── account/
│   │
│   ├── (admin)/
│   │   └── admin/
│   │       ├── dashboard/
│   │       ├── products/
│   │       ├── categories/
│   │       ├── inventory/
│   │       ├── orders/
│   │       ├── customers/
│   │       ├── marketing/
│   │       ├── promotions/
│   │       ├── content/
│   │       ├── analytics/
│   │       ├── ai/
│   │       └── settings/
│   │
│   ├── (auth)/
│   │   └── login/
│   │
│   ├── (marketing)/
│   │   ├── about/
│   │   ├── blog/
│   │   ├── contact/
│   │   ├── privacy/
│   │   └── terms/
│   │
│   └── api/
│       ├── auth/
│       ├── v1/
│       │   ├── store/
│       │   ├── account/
│       │   ├── admin/
│       │   └── integrations/
│       └── webhooks/
│
├── features/
│   ├── auth/
│   ├── catalog/
│   ├── categories/
│   ├── inventory/
│   ├── pricing/
│   ├── cart/
│   ├── checkout/
│   ├── orders/
│   ├── payments/
│   ├── customers/
│   ├── shipping/
│   ├── promotions/
│   ├── marketing/
│   ├── reviews/
│   ├── cms/
│   ├── analytics/
│   └── ai/
│
├── server/
│   ├── db/
│   ├── permissions/
│   ├── capabilities/
│   ├── events/
│   ├── workflows/
│   ├── jobs/
│   ├── integrations/
│   └── security/
│
├── components/
│   ├── ui/
│   └── shared/
│
├── lib/
├── config/
└── types/
```

### Feature module convention

Each feature owns its business logic.

```text
features/catalog/
├── schemas/
├── services/
├── queries/
├── actions/
├── permissions/
├── events/
├── types/
└── index.ts
```

Keep database access server-only. Avoid circular feature dependencies.

---

# 5. Application Surfaces

## Storefront

- Homepage.
- Product discovery.
- Product details and variants.
- Categories and collections.
- Search, filtering and sorting.
- Cart.
- Guest checkout.
- Customer accounts.
- Order tracking.

## Admin

- Dashboard and business analytics.
- Product and category management.
- Inventory management.
- Orders and fulfillment.
- Customer management.
- Discounts and promotions.
- Marketing campaigns.
- CMS and content.
- AI assistant.
- Payment and shipping configuration.
- User roles and permissions.
- Audit logs.

## Marketing

- About.
- Contact.
- Blog.
- SEO pages.
- Privacy policy.
- Terms and conditions.

## Authentication

No public customer registration page.

Customer identity is established during checkout or account access.

---

# 6. Authentication & Authorization

Use Better Auth.

## Customer authentication

### Guest checkout

1. Customer adds products to cart.
2. Enters contact and delivery details.
3. Completes checkout without creating an account.
4. Order is linked to a customer identity.
5. Customer can subsequently claim/link the order history after identity verification.

### Account access

1. Customer opens the account section.
2. Authenticates using configured login methods.
3. Existing verified customer identity is linked.
4. Customer accesses orders, profile and addresses.

Avoid duplicate customer records and never automatically link accounts based only on an unverified email.

## Administrator authentication

- No public admin registration.
- Initial administrator created through a secure CLI bootstrap command.
- No hardcoded credentials or default production passwords.
- Password replacement during initial setup.
- Mandatory MFA.
- Secure session handling.
- Account recovery.
- Login rate limiting.
- Privileged operation auditing.

## Roles

- OWNER
- ADMIN
- MANAGER
- STAFF
- CUSTOMER

Use granular permissions rather than relying exclusively on role names.

Enforce authorization inside domain capabilities and services.

---

# 7. Capability-First Domain Architecture

This is the most important architectural decision.

A capability is a typed, validated business operation that can be called by different interfaces.

Example:

```ts
createProduct(input, executionContext)
updateProduct(input, executionContext)
createOrder(input, executionContext)
cancelOrder(input, executionContext)
refundPayment(input, executionContext)
adjustInventory(input, executionContext)
```

Each capability handles:

1. Input validation.
2. Identity and permission checks.
3. Business rules.
4. Database transactions.
5. Domain events.
6. Audit logging.
7. Consistent error handling.

### Execution contexts

- Storefront user.
- Customer.
- Administrator.
- Mobile application.
- Integration.
- AI agent.
- Internal system worker.

Execution context must be server-created and trusted, never accepted as an authoritative client-supplied role or identity.

### Core domains

- Catalog.
- Categories.
- Pricing.
- Inventory.
- Cart.
- Checkout.
- Orders.
- Payments.
- Customers.
- Shipping.
- Promotions.
- Marketing.
- CMS.
- Analytics.

---

# 8. AI-Agent-First Architecture

Use Vercel AI SDK for model abstraction, streaming and tool calling.

```text
AI INTERFACE
     |
AGENT RUNTIME
     |
AGENT REGISTRY
     |
CONTEXT MANAGER
     |
TOOL REGISTRY
     |
POLICY / APPROVAL ENGINE
     |
CAPABILITY LAYER
     |
COMMERCE DOMAIN
```

## Initial agents

| Agent | Capabilities |
|---|---|
| Product Agent | Product descriptions, SEO, categorization |
| Inventory Agent | Stock analysis and alerts |
| Order Agent | Order lookup and permitted operations |
| Marketing Agent | Campaigns and promotional content |
| Analytics Agent | Sales and business insights |
| Support Agent | Customer assistance |
| Admin Agent | Administrative assistance |

## AI engineering requirements

- Typed tool schemas.
- Explicit tool registration.
- Provider-independent models.
- Permission-aware execution.
- Context isolation.
- Execution history.
- Token and cost tracking.
- Prompt versioning.
- Tool versioning.
- Human approval workflows.
- Timeouts and execution limits.
- Structured output validation.

Never give agents unrestricted SQL, filesystem or shell access.

### Approval requirements

Require approval for:

- Refunds.
- Financial operations.
- Bulk product changes.
- Publishing marketing campaigns.
- Deleting important records.
- Changes to payment or security settings.

Read-only tools can have broader access according to user permissions.

---

# 9. API Architecture

Use REST with OpenAPI 3.1 and Zod validation.

Base URL:

```text
/api/v1/
```

## API groups

```text
/api/v1/
├── store/
│   ├── products/
│   ├── categories/
│   ├── collections/
│   ├── search/
│   ├── carts/
│   └── checkout/
│
├── account/
│   ├── profile/
│   ├── addresses/
│   └── orders/
│
├── admin/
│   ├── products/
│   ├── orders/
│   ├── inventory/
│   ├── customers/
│   ├── promotions/
│   └── analytics/
│
├── integrations/
└── webhooks/
```

### API conventions

- Resource-oriented naming.
- Consistent HTTP status codes.
- Standardized error responses.
- Pagination and filtering.
- Sorting and field selection where appropriate.
- Request and response schemas.
- Idempotency for critical mutations.
- Versioning and deprecation policy.
- OpenAPI documentation.
- Stable API contracts.

The API must call shared capabilities, not implement its own business logic.

---

# 10. External Mobile & Integration Security

External mobile applications are first-class API consumers.

### Authentication

- Secure customer authentication.
- Short-lived access tokens.
- Rotating and revocable refresh tokens.
- Secure native credential storage.
- Session/device management.
- Separate administrator authentication.

Never embed server secrets in mobile applications.

### API security

- HTTPS only.
- Authentication and authorization on every protected operation.
- Resource ownership validation.
- Endpoint-specific rate limits.
- Request size limits.
- Zod input validation.
- Response sanitization.
- CSRF protection for cookie-authenticated browser mutations.
- CORS allowlist for browser clients.
- Abuse and brute-force protection.
- Audit logging.
- Secure error responses.

### Integrations

Use scoped, revocable API credentials for trusted server-to-server integrations.

Support:

- Integration permissions.
- Key rotation.
- Expiration.
- Usage tracking.
- Revocation.
- Audit trails.

### Webhooks

- Signature verification.
- Timestamp validation.
- Replay protection.
- Idempotent event processing.
- Retry handling.
- Delivery history.

Never trust prices, discounts, stock levels or order totals supplied by clients.

---

# 11. Database Architecture

PostgreSQL is the single source of truth.

### Core entities

- User
- Session
- Customer
- Address
- Product
- ProductVariant
- Category
- Collection
- Price
- InventoryItem
- StockMovement
- Cart
- CartItem
- Order
- OrderItem
- Payment
- Refund
- Shipment
- Promotion
- Discount
- Review
- Content
- Agent
- AgentExecution
- AuditLog
- Integration
- WebhookEvent

### Database rules

- UUID identifiers.
- Foreign keys.
- Proper indexes.
- Database constraints.
- Transactional checkout.
- Inventory concurrency protection.
- Integer minor-unit money values.
- Explicit order and payment state machines.
- Migration-based schema management.
- Connection pooling.
- No floating-point monetary calculations.

Avoid introducing unnecessary abstractions into the initial schema.

---

# 12. Workflows & Events

Use a PostgreSQL-backed transactional outbox.

### Example events

```text
product.created
product.updated
inventory.adjusted
cart.created
order.created
payment.succeeded
payment.failed
order.shipped
customer.created
refund.completed
```

### Initial implementation

- Transactional outbox.
- Lightweight worker process.
- Retry policies.
- Idempotent handlers.
- Failed-job tracking.
- Event versioning.

Use the outbox for critical event delivery.

Introduce Redis/BullMQ or Temporal only when actual workload and workflow durability requirements justify them.

---

# 13. Integration Architecture

Create provider-independent adapters.

### Payments
- Razorpay.
- Stripe.
- Future providers.

### Storage
- S3.
- Cloudflare R2.

### Email
- Resend.
- SMTP.

### AI
- Multiple model providers.
- Configurable model routing.

### Shipping
- Pluggable shipping providers.

Domain services must never depend directly on a specific third-party provider.

---

# 14. Performance & Scalability

- React Server Components by default.
- Client Components only when interaction requires them.
- Next.js caching with explicit invalidation.
- Optimized image delivery.
- Database indexing.
- Connection pooling.
- Pagination for large datasets.
- Stateless application instances.
- Background processing for expensive work.
- Rate limiting.
- Query monitoring.

Use PostgreSQL search initially. Add dedicated search infrastructure only when necessary.

Keep the application deployable as one Next.js application plus a worker process where required.

---

# 15. Security Baseline

- Server-only database access.
- Strict environment-secret management.
- Secure HTTP-only cookies.
- Modern password hashing.
- Administrator MFA.
- CSRF protection.
- XSS prevention.
- SQL injection prevention.
- SSRF protection.
- File upload validation.
- Signed private storage URLs.
- Webhook signature verification.
- API abuse protection.
- Audit logs.
- Dependency scanning.
- Database backups.
- Recovery testing.
- Least-privilege credentials.

Proxy or middleware checks are never substitutes for domain-level authorization.

---

# 16. Testing Strategy

- Vitest: unit tests.
- Integration tests: database and capabilities.
- Playwright: storefront and admin journeys.
- API contract tests.
- Authentication tests.
- Authorization boundary tests.
- Checkout and payment tests.
- Webhook tests.
- AI tool permission tests.
- Background job retry tests.

Critical business rules must be tested independently of UI components.

---

# 17. Development Roadmap

Implement vertical feature slices. Complete and verify one phase before starting the next.

## Phase 1 — Engineering Foundation
- Next.js setup.
- Database and Drizzle.
- Authentication.
- Admin bootstrap.
- Permissions.
- Design system.
- Logging and errors.
- Testing infrastructure.

## Phase 2 — Commerce Foundation
- Catalog.
- Categories.
- Pricing.
- Inventory.
- Cart.
- Checkout.
- Orders.
- Payment adapter.

## Phase 3 — Storefront
- Homepage.
- Product discovery.
- Product details.
- Search and filters.
- Guest checkout.
- Customer accounts.
- Order history.

## Phase 4 — Administration
- Dashboard.
- Product management.
- Inventory management.
- Order management.
- Customer management.
- Promotions.
- CMS.
- Settings.

## Phase 5 — API Ecosystem
- Versioned REST APIs.
- OpenAPI documentation.
- Mobile authentication.
- Webhooks.
- Integration credentials.

## Phase 6 — AI Platform
- AI runtime.
- Agent registry.
- Tool registry.
- Capability integration.
- Product Agent.
- Marketing Agent.
- Analytics Agent.
- Approval workflows.
- Execution history.

## Phase 7 — Production
- Security audit.
- Performance testing.
- Backup and recovery.
- Docker deployment.
- CI/CD.
- Documentation.
- Open-source contribution guide.

---

# 18. Open-Source Strategy

- AGPL-3.0 license, subject to final legal review.
- Contributor guidelines.
- Architecture documentation.
- API reference.
- Self-hosting documentation.
- Docker Compose.
- Environment variable reference.
- Database migrations.
- Example integrations.
- No mandatory paid infrastructure.
- No hard dependency on proprietary AI providers.
- Backward compatibility for documented APIs.

Keep core commerce functionality usable without configuring an AI provider.

---

# 19. Final Architecture Decisions

| Decision | Final choice |
|---|---|
| Architecture | Capability-first modular monolith |
| Backend | Next.js itself |
| API | Next.js Route Handlers |
| Internal mutations | Server Actions |
| Domain logic | Shared capabilities and services |
| Database | PostgreSQL |
| ORM | Drizzle |
| Authentication | Better Auth |
| AI | Vercel AI SDK |
| AI execution | Controlled Tool Registry |
| Authorization | Centralized policy and capability checks |
| Workflows | PostgreSQL outbox |
| Search | PostgreSQL FTS |
| Mobile | Versioned REST API |
| API documentation | OpenAPI 3.1 |
| Runtime | Node.js LTS |
| Package manager | Bun |
| Elysia | Not initially |
| Redis | Not initially |
| Microservices | Not initially |

## Final Engineering Principle

Build one commerce engine with multiple interfaces.

```text
                SINGLE NEXT.JS APPLICATION
                           |
        ┌──────────────────┼──────────────────┐
        |                  |                  |
     Storefront           Admin             AI Agents
        |                  |                  |
        └──────────────────┼──────────────────┘
                           |
                    CAPABILITY LAYER
                           |
                    DOMAIN SERVICES
                           |
                 WORKFLOWS + EVENTS
                           |
                      PostgreSQL
```

**The platform should be simple enough for an individual developer to maintain, structured enough for contributors to extend, and capable enough for AI agents and external applications to operate safely.**