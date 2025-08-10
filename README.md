# All-in-One Small Business Manager

A comprehensive mobile-first business management solution designed for small businesses in Kenya and globally. Features offline-first architecture, M-Pesa integration, SMS parsing, and intelligent inventory management.

## 🎯 Key Features

- **Offline-First POS System** - Record sales even without internet
- **M-Pesa Integration** - Automatic payment reconciliation via SMS parsing
- **Smart Inventory** - OCR for shopping lists, automatic stock tracking
- **KRA Compliance** - Ready-to-export reports for tax filing
- **Multi-Branch Support** - Manage multiple locations from one app
- **AI Insights** - Business health scoring and reorder suggestions

## 🏗️ Architecture

```
├── mobile/          # React Native mobile app
├── backend/         # Node.js API server
├── database/        # PostgreSQL schema and migrations
├── shared/          # Shared types and utilities
├── docker/          # Docker configurations
└── deployment/      # Kubernetes and deployment configs
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- React Native CLI
- Android Studio / Xcode

### Development Setup

1. **Clone and setup**
```bash
git clone <repo-url>
cd version2_small
npm run setup
```

2. **Start services**
```bash
# Start database and backend
docker-compose up -d

# Start mobile app
cd mobile
npm run android  # or npm run ios
```

3. **Access the app**
- Mobile app: On your device/emulator
- API docs: http://localhost:3000/api-docs
- Database: localhost:5432

## 📱 Mobile App Features

### Core POS
- Quick sale entry (< 45 seconds target)
- Barcode scanning
- Receipt generation
- Offline transaction queue

### Smart Inventory
- **Photo List Recognition** - Take photo of customer's shopping list, instantly check stock availability
- Automatic stock deduction
- Low stock alerts
- Bulk import/export

### Payment Integration
- M-Pesa STK Push
- SMS transaction parsing
- Manual payment reconciliation
- Multi-currency support

### Reporting
- Daily/weekly/monthly sales
- P&L statements
- KRA-compliant exports
- Business health dashboard

## 🔧 Tech Stack

- **Mobile**: React Native, SQLite, Redux Toolkit
- **Backend**: Node.js, Express, PostgreSQL, Redis
- **Payments**: Daraja API (M-Pesa), SMS parsing
- **OCR**: Google ML Kit, TensorFlow Lite
- **Deployment**: Docker, Kubernetes, GitHub Actions

## 🌍 Localization

- English
- Swahili
- Sheng (Kenyan slang)

## 📊 Target Metrics

- Time to record sale: < 45 seconds
- Offline capability: 7+ days
- OCR accuracy: 85%+ on Kenyan receipts
- Sync time: < 30 seconds for daily data

## 🚀 Deployment

### Production Deployment
```bash
# Build and deploy
npm run build:prod
npm run deploy:prod
```

### Environment Variables
See `.env.example` for required configuration.

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

## 📞 Support

For support, email support@businessmanager.co.ke or join our WhatsApp community.

---

Built with ❤️ for small businesses in Kenya and beyond.

