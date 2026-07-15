# DocuWise — Guide de démarrage rapide

## Prérequis
- Docker + Docker Compose
- Node.js 20+
- Python 3.12+

## 1. Variables d'environnement

```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

Éditez `backend/.env` avec vos vraies clés (Anthropic, Stripe, Supabase…).

## 2. Démarrer en local

```bash
# Backend + base de données + Redis
docker compose up -d

# Migration initiale
docker compose exec backend alembic revision --autogenerate -m "initial"
docker compose exec backend alembic upgrade head

# Frontend (dans un autre terminal)
cd frontend
npm install
npm run dev
```

## 3. URLs

| Service   | URL                           |
|-----------|-------------------------------|
| Frontend  | http://localhost:3000          |
| API       | http://localhost:8000/api/v1  |
| API Docs  | http://localhost:8000/docs    |
| Postgres  | localhost:5432                 |
| Redis     | localhost:6379                 |

## 4. Structure

```
docuwise/
├── backend/
│   ├── app/
│   │   ├── api/v1/routes/     # auth, documents, chat, credits, payments
│   │   ├── core/              # config, database, security
│   │   ├── models/            # user, document, credit, api_key
│   │   ├── services/          # auth, credit, document, ai, ocr
│   │   ├── tasks/             # Celery tasks
│   │   └── worker.py          # Celery app
│   ├── alembic/
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   └── src/
│       ├── app/               # Next.js App Router pages
│       │   ├── page.tsx       # Landing page
│       │   ├── auth/          # login, register
│       │   └── (dashboard)/   # dashboard, documents/[id], credits
│       ├── lib/api.ts         # Axios client + API helpers
│       ├── store/auth.ts      # Zustand auth store
│       └── components/        # providers + UI components
└── docker-compose.yml
```

## 5. Paiements

- **Stripe** : configurez `STRIPE_SECRET_KEY` et `STRIPE_WEBHOOK_SECRET`
  - Testez les webhooks avec : `stripe listen --forward-to localhost:8000/api/v1/payments/stripe/webhook`
- **CinetPay** : intégration à compléter dans `payments.py`

## 6. Production

```bash
# Frontend → Vercel
vercel deploy

# Backend → Railway
railway up
```
