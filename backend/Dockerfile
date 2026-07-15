FROM python:3.12-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    tesseract-ocr \
    tesseract-ocr-fra \
    tesseract-ocr-eng \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy and install requirements in two stages for better caching
COPY requirements.txt .

# Core deps first (fast)
RUN pip install --no-cache-dir --timeout=120 --retries=5 \
    fastapi>=0.115.0 \
    "uvicorn[standard]>=0.30.0" \
    "pydantic>=2.7.0" \
    "pydantic-settings>=2.3.0" \
    "pydantic[email]>=2.7.0" \
    "sqlalchemy[asyncio]>=2.0.30" \
    asyncpg>=0.29.0 \
    alembic>=1.13.0 \
    passlib[bcrypt]>=1.7.4 \
    pyjwt>=2.8.0 \
    python-multipart>=0.0.9 \
    pillow>=10.3.0 \
    httpx>=0.27.0

# Heavy deps separately (each retried individually)
RUN pip install --no-cache-dir --timeout=120 --retries=5 anthropic>=0.28.0
RUN pip install --no-cache-dir --timeout=120 --retries=5 stripe>=9.9.0
RUN pip install --no-cache-dir --timeout=120 --retries=5 supabase>=2.5.0
RUN pip install --no-cache-dir --timeout=120 --retries=5 "celery[redis]>=5.4.0" redis>=5.0.4
RUN pip install --no-cache-dir --timeout=120 --retries=5 pytesseract>=0.3.10 pdf2image>=1.17.0 pypdf>=4.2.0 python-docx>=1.1.0
RUN pip install --no-cache-dir --timeout=120 --retries=5 "sentry-sdk[fastapi]>=2.5.0"

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
