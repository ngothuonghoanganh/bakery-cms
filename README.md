# Bakery CMS

**Demo video:** _coming soon_

Small bakeries often take orders through phone calls and chat apps, then keep
their menu in one place and their orders in another. Bakery CMS puts both in
one system. The owner or admin publishes products from an admin app, and
customers browse the catalog on a bilingual (Vietnamese/English) storefront and
reach the bakery through its contact options. Staff then record each order as a
draft in the admin app and follow it from there.

- **Admin:** manages products, prices and publishing.
- **Staff:** creates and tracks orders for customers.
- **Customer:** browses the storefront catalog and contacts the bakery.

The stack is TypeScript end to end: an Express + Sequelize API on MySQL, a
React admin app and a Next.js storefront.

## 🏗️ Project Structure

This is a monorepo containing three main applications:

```
bakery-cms/
├── bakery-cms-api/      # Backend API (Node.js + TypeScript)
├── bakery-cms-web/      # CMS Admin App (React + TypeScript)
├── bakery-storefront-web/ # Customer Storefront (Next.js + TypeScript)
├── specs/               # Technical specifications
└── docs/               # Documentation
```

## 📦 Components

### Backend (bakery-cms-api)

TypeScript monorepo with Express.js REST API:

- **API Package**: Express server with products, orders, and payments modules
- **Database Package**: Sequelize models, migrations, and seeders
- **Common Package**: Shared types, enums, and constants

**Tech Stack**:
- Node.js + TypeScript
- Express.js
- Sequelize ORM
- MySQL/MariaDB
- Jest for testing

### Frontend (bakery-cms-web)

React application with TypeScript:

- Component-based architecture (core, features, shared)
- Type-safe API client with Result pattern
- React Router for navigation
- Tailwind CSS for styling

**Tech Stack**:
- React 18
- TypeScript
- Vite
- Axios
- Tailwind CSS
- Vitest for testing

### Storefront (bakery-storefront-web)

Next.js application for customer-facing online sales:

- SEO-first SSR pages with metadata, sitemap, and robots
- Multilingual routing with localized URLs (`/vi`, `/en`)
- Bakery-branded responsive shopping UI

**Tech Stack**:
- Next.js App Router
- React 19
- TypeScript

## 🚀 Getting Started

### Prerequisites

- Node.js 20 (see `.nvmrc`)
- Yarn Classic
- MySQL/MariaDB database

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/ngothuonghoanganh/bakery-cms.git
cd bakery-cms
```

2. **Install all dependencies (Recommended - from root)**
```bash
yarn install --frozen-lockfile
```

The root install covers the API, admin and storefront workspaces. Run the
remaining commands from the repository root unless a step says otherwise.

### Configuration

1. **Backend setup**
```bash
cp bakery-cms-api/.env.example bakery-cms-api/.env
# Configure the disposable local database and generate the secrets below
```

2. **Admin and storefront setup**
```bash
cp bakery-cms-web/.env.example bakery-cms-web/.env.local
cp bakery-storefront-web/.env.example bakery-storefront-web/.env.local
# Set VITE_API_BASE_URL and NEXT_PUBLIC_API_BASE_URL to http://localhost:3000/api/v1
# Set NEXT_PUBLIC_SITE_URL to http://localhost:4000
```

### Database Setup

Create a fresh local database for this demo. The legacy enum migration clears
existing rows before changing the schema, so use a disposable database. In
`bakery-cms-api/.env`, set `ADMIN_EMAIL` (for example
`admin@bakery.example.com`), `ADMIN_PASSWORD`, `JWT_SECRET` and
`JWT_REFRESH_SECRET`. Generate a different value for each password or secret
with `openssl rand -base64 24`. The seed skips account creation if both admin
variables are blank. Test users require a separate explicit opt-in and a local
loopback database in development or test.

If you previously ran the old account seeds on a shared database, check for
those accounts and reset their passwords or disable them before exposing it.

```bash
yarn build:api
# Run migrations, then seed sample products and the configured admin
(cd bakery-cms-api && yarn migrate && yarn seed)
```

### Running the Applications

**Option 1: Run all three applications from the root (recommended)**
```bash
yarn dev
```

**Option 2: Run individually**

**Start Backend** (runs on http://localhost:3000):
```bash
yarn dev:api
```

**Start Frontend** (runs on http://localhost:5173):
```bash
yarn dev:web
```

**Start Storefront** (runs on http://localhost:4000):
```bash
yarn dev:storefront
```

### Available Root Commands

From the root directory, you can run:

```bash
yarn install:all    # Install dependencies in all projects
yarn dev           # Run both dev servers concurrently
yarn dev:api       # Run backend only
yarn dev:web       # Run frontend only
yarn dev:storefront # Run storefront only
yarn build         # Build all projects
yarn build:api     # Build backend only
yarn build:web     # Build frontend only
yarn build:storefront # Build storefront only
yarn test          # Test all projects
yarn test:api      # Test backend only
yarn test:web      # Test frontend only
yarn lint          # Lint all projects
yarn clean         # Clean node_modules and dist in all projects
```

### Custom Script

Run any command in all sub-projects:
```bash
./run-all.sh "yarn add lodash"
./run-all.sh "yarn upgrade"
```

## 📚 Documentation

- [Backend API Documentation](./bakery-cms-api/docs/API.md)
- [Backend Quickstart Guide](./bakery-cms-api/docs/QUICKSTART.md)
- [Backend Testing Guide](./bakery-cms-api/docs/TESTING_GUIDE.md)
- [Technical Specifications](./specs/001-base-infrastructure-setup/)

## 🧪 Testing

**Backend Tests**:
```bash
cd bakery-cms-api
yarn test
```

**Frontend Tests**:
```bash
cd bakery-cms-web
yarn test
```

## 🏗️ Build

**Backend**:
```bash
cd bakery-cms-api
yarn build
```

**Frontend**:
```bash
cd bakery-cms-web
yarn build
```

## 🌟 Features

### Products Management
- CRUD operations for bakery products
- Support for different business types (Ready-to-Sell, Made-to-Order, Both)
- Product categorization and status management

### Orders Management
- Create and manage customer orders
- Support for temporary and confirmed orders
- Order items with quantity and pricing
- Customer information tracking

### Payments Management
- Payment tracking and status management
- VietQR integration support
- Multiple payment methods (Cash, VietQR, Bank Transfer)

## 🛠️ Development

### Code Style

Both projects use:
- ESLint for linting
- Prettier for code formatting
- TypeScript strict mode

### Architecture Principles

- **Functional Programming**: Pure functions, immutability
- **SOLID Principles**: Single responsibility, dependency injection
- **Result Type Pattern**: Type-safe error handling
- **Repository Pattern**: Clean data access layer

## 📝 API Endpoints

### Products
- `GET /api/v1/products` - List all products
- `GET /api/v1/products/:id` - Get product by ID
- `POST /api/v1/products` - Create new product
- `PATCH /api/v1/products/:id` - Update product
- `DELETE /api/v1/products/:id` - Delete product

### Orders
- `GET /api/v1/orders` - List all orders
- `GET /api/v1/orders/:id` - Get order by ID
- `POST /api/v1/orders` - Create new order
- `PATCH /api/v1/orders/:id` - Update order
- `POST /api/v1/orders/:id/confirm` - Confirm order
- `POST /api/v1/orders/:id/cancel` - Cancel order
- `DELETE /api/v1/orders/:id` - Delete order

### Payments
- `GET /api/v1/payments` - List all payments
- `GET /api/v1/payments/:id` - Get payment by ID
- `POST /api/v1/payments` - Create new payment
- `POST /api/v1/payments/:id/mark-paid` - Mark payment as paid
- `GET /api/v1/payments/order/:orderId` - Get payment by order ID

## 🤝 Contributing

1. Create a feature branch from `main`
2. Make your changes
3. Ensure tests pass
4. Submit a pull request

## 📄 License

[Your License Here]

## 👥 Authors

[Your Name/Team]

## 🔗 Links

- [Repository](https://github.com/yourusername/bakery-cms)
- [Issues](https://github.com/yourusername/bakery-cms/issues)
- [Documentation](./docs)
