FROM python:3.12-slim

WORKDIR /app

# System dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc libpq-dev curl \
    && rm -rf /var/lib/apt/lists/*

# Copy project metadata first (layer caching)
COPY pyproject.toml ./

# Install dependencies (no venv inside container)
RUN pip install --no-cache-dir --upgrade pip setuptools wheel \
    && pip install --no-cache-dir \
        fastapi==0.115.6 \
        "uvicorn[standard]==0.34.0" \
        "sqlalchemy[asyncio]==2.0.36" \
        asyncpg==0.30.0 \
        alembic==1.14.0 \
        "pydantic[email]==2.10.4" \
        pydantic-settings==2.7.0 \
        python-dotenv==1.0.1 \
        "PyJWT[crypto]>=2.10.1" \
        bcrypt==4.2.1 \
        python-multipart==0.0.20 \
        httpx==0.28.1 \
        openpyxl==3.1.5 \
        boto3==1.35.90 \
        "structlog>=24.4.0" \
        phonenumbers==8.13.52 \
        "greenlet>=3.1.1"

# Copy application source
COPY . .

# Install the package itself (editable not needed in container)
RUN pip install --no-cache-dir -e .

# Create uploads directory
RUN mkdir -p /app/var/uploads

EXPOSE 8000

# --proxy-headers: take the caller's IP from X-Forwarded-For so the auth rate
# limit is per visitor, not per proxy. Set FORWARDED_ALLOW_IPS to the address
# of the Next.js server / load balancer (uvicorn trusts only 127.0.0.1 otherwise).
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers"]
