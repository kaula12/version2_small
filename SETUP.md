# 🚀 Business Manager Setup Guide

Complete setup guide for the All-in-One Small Business Manager with Supabase + Expo.

## 📋 Prerequisites

- Node.js 18+ and npm 8+
- Expo CLI: `npm install -g @expo/cli`
- Supabase CLI: `npm install -g supabase`
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

## 🏗️ Project Structure

```
version2_small/
├── mobile/                 # Expo React Native app
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── screens/        # App screens
│   │   ├── services/       # API and business logic
│   │   ├── store/          # Redux store and slices
│   │   └── utils/          # Helper functions
│   ├── App.tsx            # Main app component
│   └── package.json       # Mobile dependencies
├── supabase/              # Supabase configuration
│   ├── functions/         # Edge functions (M-Pesa, etc.)
│   ├── migrations/        # Database migrations
│   └── config.toml        # Supabase config
├── shared/                # Shared types and utilities
└── package.json           # Root package.json
```

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd version2_small
npm install
```

### 2. Set Up Supabase

#### Option A: Use Supabase Cloud (Recommended)

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Copy your project URL and anon key
3. Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

4. Run database migrations:

```bash
cd supabase
supabase db push
```

#### Option B: Local Supabase Development

```bash
cd supabase
supabase start
```

This will start local Supabase services and show you the local URLs and keys.

### 3. Configure M-Pesa (Optional)

For M-Pesa integration, you'll need Safaricom Daraja API credentials:

```env
MPESA_CONSUMER_KEY=your-mpesa-consumer-key
MPESA_CONSUMER_SECRET=your-mpesa-consumer-secret
MPESA_ENVIRONMENT=sandbox
MPESA_PASSKEY=your-mpesa-passkey
MPESA_SHORTCODE=174379
```

### 4. Start the Mobile App

```bash
cd mobile
npm install
npm start
```

This will start the Expo development server. You can then:

- Press `a` to open on Android emulator
- Press `i` to open on iOS simulator
- Scan QR code with Expo Go app on your phone

## 📱 Key Features Implemented

### ✅ Core Features
- **Authentication**: Supabase Auth with email/password
- **Offline-First**: SQLite local storage with sync
- **Shopping List Scanner**: OCR for customer shopping lists
- **POS System**: Quick sale entry with barcode scanning
- **Inventory Management**: Real-time stock tracking
- **M-Pesa Integration**: Payment processing and SMS parsing

### ✅ Technical Features
- **Real-time Sync**: Supabase real-time subscriptions
- **Row Level Security**: Secure multi-tenant data access
- **Offline Queue**: Background sync when connection restored
- **Image Processing**: OCR for receipts and shopping lists
- **Multi-language**: English, Swahili, Sheng support

## 🛠️ Development Workflow

### Running Tests

```bash
# Mobile app tests
cd mobile
npm test

# Run tests in watch mode
npm run test:watch
```

### Code Quality

```bash
# Lint and format
npm run lint
npm run format

# Type checking
cd mobile
npm run type-check
```

### Building for Production

```bash
# Build Android APK
cd mobile
eas build --platform android

# Build iOS
eas build --platform ios

# Build both platforms
eas build --platform all
```

## 🔧 Configuration

### Environment Variables

Create `.env` file in the root directory:

```env
# Supabase
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# M-Pesa (Daraja API)
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_ENVIRONMENT=sandbox
MPESA_PASSKEY=your-passkey
MPESA_SHORTCODE=174379

# Feature Flags
EXPO_PUBLIC_ENABLE_SMS_PARSING=true
EXPO_PUBLIC_ENABLE_OCR=true
EXPO_PUBLIC_ENABLE_FORECASTING=true
EXPO_PUBLIC_ENABLE_MULTI_BRANCH=true

# Development
EXPO_PUBLIC_DEV_MODE=true
```

### Supabase Configuration

The database schema is automatically created via migrations in `supabase/migrations/`.

Key tables:
- `users` - User profiles
- `businesses` - Business information
- `products` - Product catalog
- `sales` - Sales transactions
- `stock_levels` - Inventory tracking
- `payment_records` - M-Pesa transactions

## 📊 Database Schema

### Core Entities

```sql
-- Users (extends Supabase auth.users)
users: id, phone, full_name, role, is_active

-- Businesses
businesses: id, owner_id, name, industry, currency, settings

-- Products
products: id, business_id, sku, name, sale_price, cost_price

-- Sales
sales: id, business_id, total_amount, payment_method, sync_status

-- Stock Levels
stock_levels: product_id, location_id, quantity, last_updated
```

### Row Level Security

All tables have RLS policies that ensure:
- Users can only access their own business data
- Role-based permissions (owner, manager, cashier, viewer)
- Secure multi-tenant architecture

## 🔐 Security

### Authentication
- Supabase Auth with JWT tokens
- Row Level Security (RLS) on all tables
- Role-based access control

### Data Protection
- TLS encryption in transit
- AES-256 encryption at rest (Supabase)
- Secure token storage (Expo SecureStore)

### API Security
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS configuration

## 📱 Mobile App Architecture

### State Management
- Redux Toolkit for global state
- Redux Persist for offline state
- Real-time updates via Supabase subscriptions

### Offline Support
- SQLite for local data storage
- Background sync queue
- Conflict resolution strategies
- Visual sync status indicators

### UI/UX
- React Native Paper (Material Design)
- Kenya-inspired color palette
- Responsive design for tablets
- Accessibility support

## 🌍 Localization

The app supports multiple languages:

- **English** (default)
- **Swahili** (Kenya official language)
- **Sheng** (Kenyan urban slang)

Language files are in `mobile/src/locales/`.

## 🚀 Deployment

### Staging Deployment

```bash
# Deploy Supabase functions
cd supabase
supabase functions deploy

# Deploy mobile app update
cd mobile
eas update --branch staging
```

### Production Deployment

```bash
# Build and submit to app stores
cd mobile
eas build --platform all
eas submit --platform all
```

## 📞 Support

### Development Support
- Check the GitHub Issues for known problems
- Review the Supabase documentation
- Check Expo documentation for mobile-specific issues

### Business Support
- Email: support@businessmanager.co.ke
- WhatsApp: +254 700 000 000
- Documentation: [docs.businessmanager.co.ke](https://docs.businessmanager.co.ke)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Add tests for new functionality
5. Run tests and linting: `npm test && npm run lint`
6. Commit changes: `git commit -m 'Add amazing feature'`
7. Push to branch: `git push origin feature/amazing-feature`
8. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ for small businesses in Kenya and beyond!**

