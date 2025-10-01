# 🍽️ BiteBase Intelligence

**AI-Powered Market Research Platform for Bangkok F&B Industry**

A comprehensive market intelligence platform designed specifically for the Bangkok café and restaurant industry, featuring advanced data analytics, real-time collaboration, and AI-driven insights.

![BiteBase Intelligence Dashboard](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-14.2.33-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-blue)
![Node.js](https://img.shields.io/badge/Node.js-20.x-green)

## 🌟 Features

### 🤖 Dual AI Agent System
- **BiteBase Lab**: Advanced web scraping and data preparation
- **BiteBase Notebook**: Market research analysis and reporting
- Cross-agent synchronization and collaboration

### 📊 Bangkok-Specific Analytics
- 50+ Bangkok district mappings with Thai localization
- F&B industry-specific chart templates and visualizations  
- Currency formatting (THB), timezone (Asia/Bangkok)
- Local market trend analysis and competitive intelligence

### 🔄 Real-Time Collaboration
- Operational Transform (OT) state synchronization
- Vector clock conflict resolution
- Live cursor tracking and component selection
- Multi-user report editing with branching/merging

### 🔍 Advanced Data Collection
- Production-ready web scraping infrastructure
- Multi-source data aggregation (Google Maps, TripAdvisor, Food Delivery)
- ETL pipeline with data normalization and quality scoring
- Geographic enrichment and duplicate detection

### 🔐 Enterprise Security
- Role-Based Access Control (RBAC)
- JWT authentication with refresh tokens
- Comprehensive audit logging
- Rate limiting and input validation
- Data privacy compliance (GDPR/PDPA)

### 🎨 Modern UI/UX
- Responsive design with mobile optimization
- Dark/light mode with system preference detection
- Comprehensive component library with Bangkok branding
- Accessibility features (WCAG 2.1 AA compliant)

## 🏗️ Architecture

### Frontend Stack
- **Framework**: Next.js 14.2.33 with React 18
- **Language**: TypeScript 5.6.3
- **Styling**: Tailwind CSS with custom Bangkok theme
- **Components**: Radix UI + custom component library
- **Charts**: Recharts with Bangkok-specific templates
- **Maps**: Integrated Bangkok district mapping

### Backend Stack
- **Runtime**: Node.js 20.x
- **API**: GraphQL with Apollo Server
- **WebSocket**: Socket.io for real-time features
- **Database**: PostgreSQL + TimescaleDB for time-series
- **Cache**: Redis for sessions and caching
- **Security**: JWT, RBAC, rate limiting

### Infrastructure
- **Containerization**: Docker with multi-stage builds
- **Orchestration**: Docker Compose for full stack
- **Monitoring**: Prometheus + Grafana dashboards
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)
- **Backup**: Automated PostgreSQL backups to S3

## 🚀 Quick Start

### Prerequisites
- Node.js 20.x or later
- Docker & Docker Compose
- Git

### 1. Clone Repository
```bash
git clone https://github.com/your-org/bitebase-intelligence.git
cd bitebase-intelligence
```

### 2. Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Edit configuration (see Environment Configuration section)
nano .env
```

### 3. Development Mode
```bash
# Install dependencies
npm install

# Start development servers
npm run dev

# Open browser
open http://localhost:3000
```

### 4. Production Deployment
```bash
# Start all services
docker-compose -f docker-compose.prod.yml up -d

# Check health status
curl http://localhost:3000/api/health

# View service logs
docker-compose -f docker-compose.prod.yml logs -f
```

## 📋 Environment Configuration

### Required Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db
POSTGRES_PASSWORD=your_secure_password

# Authentication
JWT_SECRET=your_256_bit_secret
JWT_REFRESH_SECRET=your_refresh_secret

# External APIs
GOOGLE_MAPS_API_KEY=your_google_maps_key
OPENAI_API_KEY=your_openai_key
```

### Bangkok-Specific Settings
```bash
# Localization
DEFAULT_LOCALE=th-TH
DEFAULT_CURRENCY=THB
DEFAULT_TIMEZONE=Asia/Bangkok

# Geographic Center
DEFAULT_LATITUDE=13.7563
DEFAULT_LONGITUDE=100.5018
```

## 🏢 Production Deployment

### Infrastructure Services
| Service | Port | Description |
|---------|------|-------------|
| App | 3000 | Next.js Frontend |
| API Server | 4000-4001 | GraphQL + WebSocket |
| PostgreSQL | 5432 | Primary Database |
| Redis | 6379 | Cache & Sessions |
| Nginx | 80/443 | Reverse Proxy |
| Prometheus | 9090 | Metrics Collection |
| Grafana | 3001 | Monitoring Dashboards |
| Kibana | 5601 | Log Analysis |

### Health Monitoring
```bash
# Application Health
curl http://localhost:3000/api/health

# API Health  
curl http://localhost:4000/health

# Database Health
curl http://localhost:4000/graphql -d '{"query":"{ health }"}'

# Access Monitoring
open http://localhost:3001  # Grafana (admin/password)
open http://localhost:9090  # Prometheus
open http://localhost:5601  # Kibana
```

### Scaling & Performance
- **Horizontal Scaling**: Load balancer with multiple app instances
- **Database**: Read replicas for analytics queries
- **Caching**: Redis cluster for high availability
- **CDN**: Static asset distribution via CloudFront
- **Auto-scaling**: Based on CPU/memory metrics

## 🔧 Development

### Project Structure
```
src/
├── app/                 # Next.js app directory
├── components/          # React components
│   ├── analytics/       # Chart and data visualization
│   ├── bangkok/         # Bangkok-specific components
│   ├── charts/          # Reusable chart components
│   └── ui/              # Base UI components
├── lib/                 # Core libraries
│   ├── auth/            # Authentication logic
│   ├── data/            # Data models and utilities
│   ├── etl/             # ETL pipeline components
│   ├── scraping/        # Web scraping infrastructure  
│   ├── security/        # Security and compliance
│   └── state/           # State management and OT
└── locales/             # i18n translations

server/
├── graphql/             # GraphQL schema and resolvers
├── websocket/           # WebSocket handlers
├── middleware/          # Express middleware
├── database/            # Database migrations and models
└── routes/              # REST API routes
```

### Available Scripts
```bash
# Development
npm run dev              # Start development server
npm run dev:server       # Start API server only
npm run build            # Build for production
npm run start            # Start production server

# Code Quality
npm run lint             # ESLint code analysis
npm run type-check       # TypeScript compilation check
npm run format           # Prettier code formatting

# Testing
npm run test             # Run unit tests
npm run test:e2e         # Run end-to-end tests
npm run test:coverage    # Generate coverage report

# Database
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed with sample data
npm run db:reset         # Reset database schema
```

### Contributing
1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📊 Key Components

### State Synchronization
- **Operational Transforms**: Conflict-free collaborative editing
- **Vector Clocks**: Distributed timestamp synchronization
- **State Snapshots**: Version history and branching
- **Cross-Interface Sync**: Lab ↔ Notebook data flow

### Data Pipeline
- **Web Scraping**: Playwright-based browser automation
- **ETL Processing**: Data normalization and enrichment
- **Quality Scoring**: Automated data validation
- **Geocoding**: Bangkok district and coordinate mapping

### Bangkok Features
- **Chart Templates**: 10+ F&B industry-specific visualizations
- **District Mapping**: Complete Bangkok administrative boundaries
- **Localization**: Thai language support with cultural adaptations
- **Market Analysis**: Local competition and trend insights

### Security Features
- **Authentication**: JWT with refresh token rotation
- **Authorization**: Fine-grained permission system
- **Audit Logging**: Comprehensive security event tracking
- **Data Privacy**: GDPR/PDPA compliance features

## 📈 Monitoring & Analytics

### Application Metrics
- **Performance**: Response times, throughput, error rates
- **Usage**: User activity, feature adoption, session duration  
- **Business**: Data quality scores, scraping success rates
- **Infrastructure**: CPU, memory, disk, network utilization

### Grafana Dashboards
- **Application Overview**: Key performance indicators
- **Bangkok F&B Insights**: Market-specific metrics
- **System Health**: Infrastructure monitoring
- **Security Dashboard**: Threat detection and audit trails

### Alerting Rules
- **Critical**: Service downtime, data loss, security breaches
- **Warning**: High response times, quota limits, failed jobs
- **Info**: Deployment notifications, maintenance windows

## 🔒 Security & Compliance

### Data Protection
- **Encryption**: TLS 1.3 in transit, AES-256 at rest
- **Access Control**: Multi-factor authentication available
- **Audit Trail**: Immutable security event logging
- **Privacy**: Data anonymization and retention policies

### Compliance Standards
- **GDPR**: European data protection regulation
- **PDPA**: Thailand Personal Data Protection Act
- **SOC 2**: Security and availability controls
- **ISO 27001**: Information security management

## 🌐 Internationalization

### Supported Locales
- **Thai (th-TH)**: Primary language with cultural adaptations
- **English (en-US)**: International business language
- **Chinese (zh-CN)**: Regional business support

### Bangkok Localization
- **Currency**: Thai Baht (฿) formatting
- **Dates**: Buddhist calendar support
- **Addresses**: Thai address format and postal codes
- **Districts**: Local administrative boundary names

## 🚨 Troubleshooting

### Common Issues

**Build Failures**
```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
npm run build
```

**Database Connection**
```bash
# Check PostgreSQL status
docker-compose ps postgres

# View database logs
docker-compose logs postgres

# Reset database
npm run db:reset
```

**Performance Issues**
```bash
# Check system metrics
docker stats

# View application logs
docker-compose logs app

# Monitor database queries
npm run db:analyze
```

### Support Channels
- **Documentation**: [docs.bitebase.ai](https://docs.bitebase.ai)
- **Issues**: GitHub Issues for bug reports
- **Discussions**: GitHub Discussions for questions
- **Security**: security@bitebase.ai for vulnerabilities

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Bangkok Open Data**: Geographic and administrative datasets
- **Thai Government**: F&B industry regulations and standards
- **Open Source Community**: Foundation libraries and tools
- **Contributors**: Development team and community members

---

**Built with ❤️ for the Bangkok F&B Industry**

For more information, visit [bitebase.ai](https://bitebase.ai) or contact our team at hello@bitebase.ai.