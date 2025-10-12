# SolidCell – A Micro-services E-Commerce Platform for Cellphones and Accessories

![GitHub repo stars](https://img.shields.io/github/stars/TalApelfeld/SolidCell?style=social)
![GitHub Workflow Status](https://img.shields.io/github/workflow/status/TalApelfeld/SolidCell/CI)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Tech Stack](https://img.shields.io/badge/Tech-React%20%7C%20Node%20%7C%20RabbitMQ-blue)

SolidCell is a **micro-services e-commerce platform** for selling cellphones and related accessories. The project demonstrates how to decompose an online shop into independent services using a modern Node/TypeScript stack and RabbitMQ for asynchronous communication. The front-end is a React app served by Vite and Tailwind; the back-end is a suite of lightweight services (auth, inventory, orders, payments, notifications and logs) orchestrated with Docker Compose and fronted by an NGINX gateway. This repository serves both as a learning resource and as a starting point for production systems.

> **Demo:** A live demo will be published soon at `https://demo.solidcell.com`. In the meantime you can spin up the entire stack locally via Docker (see [Quick Start](#quick-start)).

## Screenshots

| Home Page | Phones Category |
| ------------------------------------------------- | --------------------------------------------------- |
| ![Home page screenshot](https://github.com/user-attachments/assets/8a9a1675-6046-4dcb-8f81-b805bc2f5e0a) | ![Phones page screenshot](https://github.com/user-attachments/assets/ba94d23a-d642-4fbb-8420-dd43d2f06a3e) |

| Cart | Favourites |
| ------------------------------------------------- | --------------------------------------------------- |
| ![Favourites screenshot](https://github.com/user-attachments/assets/64d3661e-8617-479b-ac47-242fff479ff8) |  ![Favourites screenshot](https://github.com/user-attachments/assets/5ab471c4-03c5-4b4f-89ac-48e27611af3f)|

| Checkout | Search |
| ------------------------------------------------- | --------------------------------------------------- |
| ![Checkout screenshot](https://github.com/user-attachments/assets/da3791e2-13e3-40b9-83c2-4609b672a05f) | ![Search screenshot](https://github.com/user-attachments/assets/ffd17683-4161-493b-a9c1-5fdd58a16bed) |

| Product Modal |  
| ------------------------------------------------- |
| ![Product Modal screenshot](https://github.com/user-attachments/assets/d3e9dfcd-51ba-49f8-8574-9a1ff36b24b6) 

## Quick Start

For the impatient developer, clone the repo and launch all services with one command:

```bash
# Clone and enter the project
git clone https://github.com/TalApelfeld/SolidCell.git
cd SolidCell

# Copy example environment variables and adjust secrets as needed
cp .env.example .env

# Build and start all containers (nginx, RabbitMQ, Postgres, inventory, orders, payments, notifications, logs, auth & front-end)
docker compose up --build
```

By default, services expose the following ports:

| Service            | URL / port                                                                                                   | Notes                                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Frontend**       | `http://localhost:5173`                                                                                      | Vite dev server for the React/Tailwind front-end.                                                                                    |
| **NGINX Gateway**  | `http://localhost:8000`                                                                                      | Reverse proxy routing requests to the back-end services; proxies `/auth`, `/inventory`, `/orders`, `/payments` and `/notifications`. |
| **RabbitMQ UI**    | `http://localhost:15672`                                                                                     | Management UI (username/password: `guest/guest`).                                                                                    |
| **PostgreSQL**     | `localhost:5432`                                                                                             | Local database; credentials can be configured in `docker-compose.yaml`.                                                              |
| **Other Services** | Inventory (`3002`), Orders (`3001`), Payments (`3003`), Notifications (`3010`), Logs (`6000`), Auth (`4000`) | Exposed through the gateway and individually for debugging.                                                                          |

Ensure you populate `.env` with valid values (Google OAuth keys, JWT secret, Supabase key, etc.). See [Local Development Setup](#local-development-setup) for details.

## Problem Statement

### What problem does this solve?

Traditional e-commerce tutorials build **monolithic applications**. As the product grows these monoliths become brittle: a single failure can take down the entire shop, deployments are risky and scaling individual features (like inventory searches) requires scaling the whole monolith. SolidCell decomposes the shop into **small, independent services** communicating asynchronously over RabbitMQ. This design improves resilience, enables independent scaling and allows teams to iterate on individual features without stepping on each other's toes.

### Why build this instead of using existing solutions?

SolidCell does not intend to compete with full-blown platforms like Shopify or WooCommerce. Instead it offers a **hands-on reference** for developers exploring:

- **Event-driven micro-services:** using RabbitMQ exchanges, dead-letter queues and idempotent consumers.
- **API gateway patterns:** NGINX terminates HTTP, sets CORS headers and proxies requests to services.
- **Modern front-end tooling:** Vite + React + Tailwind for rapid UI development.
- **Clean architecture:** clear separation between domain logic, controllers and infrastructure across services.

### Who is this for?

SolidCell targets developers, students and teams who want to deepen their understanding of distributed systems, asynchronous messaging and micro-services while building a real-world e-commerce platform. It can also be used as the foundation for a custom shop where you control every service.

## Architecture Overview

### High-Level System Architecture

### High‑Level System Architecture
```

                +-----------+      HTTPS       +---------+
  React/Vite    |  Browser  |  <-------------> |  NGINX  |
  Front‑end     +-----------+                  | Gateway |
                    |                          +---------+
                    | HTTP/AMQP                    |
                    v                              v
                +----------------+  AMQP        +-----------+
                |   RabbitMQ     | <----------> |  Broker   |
                +----------------+              +-----------+
                     |                              |
                     |                              |
                     v                              v
      +--------+   +-----------+   +-----------+   +-------------+   +--------------+   +---------+
      |  Auth  |   | Inventory |   |  Orders   |   |   Payments  |   | Notifications|   |  Logs  |
      +--------+   +-----------+   +-----------+   +-------------+   +--------------+   +---------+
          |              |               |               |                  |               |
          |    PostgreSQL/Supabase       |               |                  |               |
          +-----> phones & phone_cases tables -----------+------------------+---------------+

```

### Service Descriptions

- **Frontend:** A single-page React application powered by Vite and Tailwind. It exposes pages for home, product categories (phones, cases and audio) and checkout, and consumes the back-end via the NGINX gateway.

- **NGINX Gateway:** Provides a single entry point on port 8000. It sets CORS headers and proxies requests to services based on path. Routes include `/auth` for authentication, `/orders` for order management, `/inventory` for product APIs, `/payments` for charge commands and `/notifications` for server-generated messages.

- **Auth Service:** Handles Google OAuth login via the `openid-client` library. Exposes `/auth/google`, `/auth/google/callback`, `/logout` and `/me` endpoints and returns user information in a short-lived JWT cookie. A middleware (`requireAuth`) protects internal APIs.

- **Inventory Service:** Manages the product catalogue. It stores products in Supabase/PostgreSQL and exposes REST endpoints: `GET/POST /phones` and a bulk insertion endpoint `POST /phones/bulk` for upserting multiple devices. It also provides `GET/POST /phoneCases` for managing phone cases. The service listens on RabbitMQ for `RESERVE`, `RELEASE` and `ORDER_FULFILLED` commands to adjust inventory and emits events when stock is reserved or released.

- **Orders Service:** Creates orders and orchestrates their lifecycle. Exposes `POST /orders` to create a new order and returns an order ID; `GET /orders/:orderId/status` to poll order status; and `GET /orders/:orderId/status/stream` for real-time server-sent events. Orders are stored in a database and published to the `orders.events.v1` exchange using a transactional outbox pattern.

- **Payments Service:** Listens for `CHARGE_PAYMENT` commands on RabbitMQ and either authorizes or fails a payment. Its topology defines exchanges and queues for commands, retries and dead letters. On successful or failed charges it emits `AUTHORIZED` or `FAILED` events back to the system.

- **Notifications Service:** Sends email notifications when orders are created. It subscribes to the `orders.events.v1` exchange and uses middleware to validate events, enforce idempotency and implement retry/DLQ logic. It also exposes a simple HTTP service with health and test endpoints.

- **Logs Service:** Provides an HTTP endpoint (`POST /logs`) where other services can send structured logs. It writes logs to disk using Winston and exposes a `/health` endpoint.

### Database Schema

The platform stores data primarily in **Supabase/PostgreSQL**. Key tables include:

- **phones:** stores the phone catalogue. Columns include `slug`, `title`, `brand`, `images` (JSON), `price_ils`, `sale_price_ils`, `rating`, `tags`, `compat`, `sku`, `warranty_months`, `importer_type`, `specs` (JSON), `in_the_box` and `shipping_options`. `slug` must be unique; the upsert operation handles conflicts.

- **phone_cases:** stores phone case accessories. Fields include `slug`, `title`, `brand`, `images`, `price_ils`, `sale_price_ils`, `rating`, `tags`, `compat_models`, `sku`, `warranty_months`, `importer_type`, `specs`, `in_the_box`, `shipping_options`, `return_policy_url` and `updated_at`.

- **orders:** holds customer orders with columns `id`, `customer_id`, `status`, `created_at` and `updated_at`. The orders service writes to this table and logs events to the outbox.

- **outbox:** used by the orders service for the transactional outbox pattern: `exchange`, `routing_key`, `payload` and optional `headers`.

A full Entity-Relationship Diagram (ERD) is available in `docs/erd.png`.

## API Documentation

Below is a summary of the REST API. A full Postman collection can be found in `docs/solidcell.postman_collection.json`.

### Auth Service

| Endpoint                | Method | Description                                         |
| ----------------------- | ------ | --------------------------------------------------- |
| `/auth/google`          | GET    | Begin Google OAuth flow                             |
| `/auth/google/callback` | GET    | OAuth2 callback                                     |
| `/logout`               | POST   | Clear session cookie                                |
| `/me`                   | GET    | Return current user info or `null`                  |
| `/api/orders`           | GET    | Example protected endpoint requiring authentication |
| `/health`               | GET    | Health check                                        |

### Inventory Service

| Endpoint       | Method | Description                     |
| -------------- | ------ | ------------------------------- |
| `/phones`      | GET    | List all phones                 |
| `/phones`      | POST   | Insert or update phones in bulk |
| `/phones/bulk` | POST   | Bulk upsert phones (alias)      |
| `/phoneCases`  | GET    | List all phone cases            |
| `/phoneCases`  | POST   | Insert or update phone cases    |
| `/health`      | GET    | Health check                    |

### Orders Service

| Endpoint                         | Method | Description                                                               |
| -------------------------------- | ------ | ------------------------------------------------------------------------- |
| `/orders`                        | POST   | Create a new order; expects `{ customerId, items }` and returns `orderId` |
| `/orders/:orderId/status`        | GET    | Poll an order's status                                                    |
| `/orders/:orderId/status/stream` | GET    | Server-sent events (SSE) stream for real-time updates                     |
| `/health`                        | GET    | Health check                                                              |

### Payments Service

| Endpoint  | Method | Description                                           |
| --------- | ------ | ----------------------------------------------------- |
| `/health` | GET    | Health check (service consumes messages via RabbitMQ) |

### Notifications Service

| Endpoint                    | Method | Description                           |
| --------------------------- | ------ | ------------------------------------- |
| `/health`                   | GET    | Health check                          |
| `/test`, `/test2`, `/test3` | GET    | Simple test endpoints for development |

### Logs Service

| Endpoint  | Method | Description                 |
| --------- | ------ | --------------------------- |
| `/logs`   | POST   | Send a structured log entry |
| `/health` | GET    | Health check                |

### API Response Examples

**Create Order**

```http
POST /orders HTTP/1.1
Content-Type: application/json

{
  "customerId": "abc123",
  "items": [
    { "productId": "iphone-15", "quantity": 1 },
    { "productId": "case-magsafe", "quantity": 2 }
  ]
}
```

Response:

```json
{
  "orderId": "8343e0ea-..."
}
```

**List Phone Cases**

```http
GET /inventory/phoneCases HTTP/1.1
Accept: application/json
```

Response:

```json
[
  {
    "slug": "magsafe-case-iphone15",
    "title": "MagSafe Clear Case",
    "brand": "Apple",
    "priceILS": 199,
    "rating": 4.7,
    "tags": ["magsafe", "clear"],
    "compatModels": ["iPhone 15"],
    "specs": {},
    "inTheBox": [],
    "shippingOptions": ["courier", "pickup"]
  }
]
```

## Tech Stack Justification

**Front-End:** The project uses **React** with **TypeScript**, bundled by **Vite** and styled with **Tailwind CSS**. This stack provides fast refresh, great developer experience and a rich component ecosystem.

**Back-End Services:** Each micro-service is a small **Node.js + Express** app written in **TypeScript**. Using the same language across the stack simplifies onboarding and sharing types. Express is unopinionated and easy to test and extend.

**RabbitMQ:** The services communicate asynchronously using RabbitMQ. Exchanges, queues, routing keys and dead-letter queues are defined per service to support retry and idempotent processing.

**Supabase/PostgreSQL:** A managed Postgres database (via Supabase) stores products and orders. Supabase's JavaScript client simplifies data access from Node and the transactional outbox pattern persists events atomically.

**NGINX:** Acts as a reverse proxy and API gateway, adding CORS headers and routing requests to the appropriate service. It can be replaced with a cloud load balancer in production.

**Alternative Considerations:** FastAPI, Flask and other frameworks were considered; however, using Node/Express across services provides consistency and leverages the existing TypeScript ecosystem. Elasticsearch was deemed unnecessary for the current dataset; relational queries suffice, though Elastic could be introduced for advanced search.

## Local Development Setup

### Prerequisites

- **Docker 20+ and Docker Compose v2**
- **Node.js 18+** if you want to run individual services outside of Docker

### Environment Variables

Copy `.env.example` to `.env` and provide values for:

| Variable                                                        | Used by          | Description                                               |
| --------------------------------------------------------------- | ---------------- | --------------------------------------------------------- |
| `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`GOOGLE_REDIRECT_URI` | Auth             | Google OAuth PKCE parameters                              |
| `JWT_SECRET`                                                    | Auth             | Secret for signing JWT session cookies                    |
| `COOKIE_NAME`                                                   | Auth             | Cookie name for the session (default `appSession`)        |
| `SUPABASE_KEY`                                                  | Inventory/Orders | Supabase API key used to access the database              |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`             | db service       | Credentials for the local PostgreSQL instance             |
| `PORT`                                                          | Each service     | Override default ports if needed                          |
| `CLIENT_ORIGIN`                                                 | Auth             | Allowed origin for cookies (e.g. `http://localhost:5173`) |

Populate any additional environment variables defined in each service's `.env.example`. Never commit secrets to source control.

### One-Command Setup

Run `docker compose up --build`. Compose will build images, create a RabbitMQ broker, spin up a Postgres database, launch each micro-service and mount source files for hot reload. Health checks ensure services start in the correct order. Stop all services with `docker compose down`.

### Manual Service Startup

If you want to run a single service outside of Docker (e.g., the inventory service) you must also run its dependencies or point it to existing services:

```bash
cd inventory
npm install
npm run dev
# By default this starts on port 3002 and connects to RabbitMQ and Supabase via .env variables
```

Repeat the process for other services (orders, payments, notifications, logs, auth). Ensure RabbitMQ and Postgres are running in Docker or on your host. The front-end can be started with:

```bash
cd SolidCell
npm install
npm run dev
```

### Database Migration & Seeding

Migrations are not yet automated. You can create tables manually using SQL scripts in `infra/migrations` (to be added). To seed the catalogue, send HTTP requests to the inventory service:

- **Phones:** `POST /inventory/phones` with `{ phones: Phone[] }` payload to insert or update devices.
- **Phone cases:** `POST /inventory/phoneCases` with `{ cases: PhoneCase[] }` payload to insert accessories.

### Troubleshooting

- **Ports already in use:** Stop conflicting services or change ports in `.env` and `docker-compose.yaml`.
- **RabbitMQ refuses connections:** Wait for the management UI to report healthy status or increase the `start_period` in `docker-compose.yaml`.
- **Google OAuth errors:** Ensure that `GOOGLE_REDIRECT_URI` is registered in the Google Cloud Console and that `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct.
- **Database authentication errors:** Verify `SUPABASE_KEY` and PostgreSQL credentials match your Supabase project and local database.

## Production Deployment

A production deployment of SolidCell should run services in containers orchestrated by Kubernetes or a managed platform (e.g. DigitalOcean Apps Platform, AWS ECS). A typical deployment includes:

1. **Build and Push Images:** Use a CI pipeline (e.g., GitHub Actions) to build multi-architecture images and push them to a container registry.
2. **Provision Infrastructure:** Use a managed PostgreSQL database, RabbitMQ cluster (CloudAMQP or self-hosted), and object storage for product images.
3. **Deploy Services:** Deploy the micro-services behind a cloud load balancer or ingress controller. Configure TLS certificates and domain names.
4. **Manage Secrets:** Use a secrets manager to inject environment variables securely.
5. **Autoscale:** Scale services based on CPU/memory and message backlogs. Inventory, orders, payments and notifications services are stateless and can be horizontally scaled.

### CI/CD Pipeline

The sample workflow `.github/workflows/ci.yml` runs linting and tests on push, builds Docker images and can be extended to deploy to staging and production. Use additional jobs to run integration tests, push images and trigger deployment.

### Performance Metrics

Performance testing is not yet automated, but baseline goals are:

- **API response time:** <200 ms for common queries.
- **Throughput:** handle hundreds of orders per minute via RabbitMQ without backlog.
- **Front-end performance:** score >90 on Lighthouse performance metrics.

## What Makes SolidCell Stand Out

### Code Quality & Best Practices

- **Authentication:** Secure Google OAuth flow with PKCE; sessions stored in HttpOnly cookies. Middleware verifies JWTs and exposes the user on request.
- **Event-Driven Patterns:** Idempotent consumers, retry with exponential backoff and dead-letter queues in inventory, payments and notifications services.
- **Transactional Outbox:** Orders service writes events to an outbox table and publishes them asynchronously to RabbitMQ.
- **Centralized Logging:** Logs service collects structured logs from all services via an HTTP API.
- **Consistent Typing:** TypeScript is used across the stack for type safety. Data models are shared between client and server.
- **Environment Isolation:** Each service runs in its own container with explicit dependencies defined in `docker-compose.yaml`, improving reproducibility and scalability.

### Testing & Linting

- **Testing:** Unit and integration tests should be added using **Jest** and **Supertest**. A coverage badge can be included once tests are implemented.
- **Linting/Formatting:** Code is formatted with **ESLint**, **Prettier** and **Tailwind** config files. Future improvements include integrating **Husky** for pre-commit hooks to run linters and tests.

## Contributing

We welcome contributions! To get started:

1. Fork the repository and create a feature branch.
2. Install dependencies for the service you intend to modify and run `docker compose up` to start dependencies.
3. Add unit and integration tests for your changes and run `npm test`.
4. Run `npm run lint` to ensure code style consistency.
5. Submit a pull request with a clear description of your changes and link any relevant issues.

Please read `CONTRIBUTING.md` for full guidelines.

### Changelog & Releases

Release notes are maintained in `CHANGELOG.md`. The project follows [Semantic Versioning](https://semver.org/) and GitHub releases provide a list of versions.

### License & Security

This project is licensed under the **MIT License** – you are free to use, modify and distribute it. See `LICENSE` for details.

If you discover a security vulnerability, please disclose it responsibly by emailing security@solidcell.com rather than opening a public issue.

### Monitoring, Logging & Scalability

- **Monitoring:** Integrate Prometheus exporters for each service to collect metrics (requests per second, error rates). Configure Alertmanager for notifications.
- **Logging:** All services can send structured logs to the logs service via HTTP. In production, forward logs to a centralized stack like Elastic (ELK) or Datadog.
- **Scalability:** Services are stateless and can be horizontally scaled. Use RabbitMQ clusters and a managed database for high availability. Employ Kubernetes HPA or similar to scale based on CPU and message backlog.

## Learning Notes & Future Improvements

During development we encountered several challenges and made design choices to address them:

1. **Idempotent message processing:** Early on, re-delivered messages caused duplicate reservations. We now track message IDs and acknowledge only after processing, ensuring at-least-once semantics.
2. **Retry & Dead Letter Strategies:** Implementing a separate retry exchange and dead-letter queue for each service prevents poisoned messages from blocking the main queue.
3. **Camel vs. Snake Case Mapping:** The inventory service maps camelCase DTOs from the client to snake_case columns for Postgres. The phone cases controller demonstrates this mapping.
4. **OAuth & JWT Integration:** Combining Google OAuth (via `openid-client`) with our own JWT cookie authentication required careful handling of PKCE state and cookie security.

### Performance Optimizations

- Use RabbitMQ **Confirm Channels** to ensure messages are persisted before acknowledging them.
- Utilize **bulk upserts** for phones to minimize round trips to the database.
- Prefer **Server-Sent Events (SSE)** over polling for order status updates.

### Future Improvements

- Integrate a real payment processor (e.g. Stripe) for the payments service.
- Add a user management subsystem (sign-up, profile pages) atop the auth service.
- Implement automated database migrations using a tool like Prisma or Knex.
- Add test coverage and CI coverage badges.
- Introduce GraphQL as an alternative API gateway.
- Replace Supabase with a self-hosted Postgres if required; support multi-region deployments.

---

Thanks for exploring **SolidCell**! We hope this project inspires you to build scalable, event-driven systems and provides a strong foundation for your own e-commerce applications.










