# Payment Aggregator

A simple payment aggregator system for shops built with NestJS and SQLite.

## Description

This is a payment processing system that allows shops to receive payments, process them through various stages, and receive payouts.
The system handles commission calculations, fee management, and payment status tracking.

## Tech Stack

- **Framework**: NestJS
- **Database**: SQLite
- **Language**: TypeScript
- **Testing**: Jest
- **ORM**: TypeORM

## Installation

```bash
npm install
```

## Development

```bash
npm run start:dev
```

## Build

```bash
npm run build
```

## Start Production

```bash
npm run start:prod
```

## Testing

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## API Endpoints

### Settings
- `POST /settings` - Set system settings (commission rates, fees)

### Shops
- `POST /shops` - Create a new shop

### Payments
- `POST /payments` - Create a payment
- `PATCH /payments/process` - Process payments (RECEIVED → PROCESSED)
- `PATCH /payments/complete` - Complete payments (PROCESSED → COMPLETED)

### Payouts
- `POST /payouts` - Create payout for a shop
- `GET /payouts/balance` - Get platform balance

## Payment Flow

1. **Set System Settings** - Configure commission rates and fees
2. **Create Shop** - Register a shop with commission rate
3. **Create Payment** - Shop receives a payment (RECEIVED status)
4. **Process Payment** - Calculate fees and update status (PROCESSED)
5. **Complete Payment** - Finalize payment (COMPLETED)
6. **Create Payout** - Transfer available amount to shop (PAID)

## Database Schema

- **Settings** - System configuration
- **Shop** - Shop information and commission rates
- **Payment** - Payment records with status and calculations
- **Payout** - Payout records linking to payments

## Environment Variables

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production/test)
