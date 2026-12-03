# Editor del lenguaje • — imagen mínima para Railway (o cualquier PaaS con Docker).
# Sin dependencias: Python de la biblioteca estándar sirve el HTML/JS estático y /api/favoritos.
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PORT=8080
WORKDIR /app

COPY . .

RUN useradd --system --no-create-home editor && chown -R editor /app
USER editor

EXPOSE 8080
CMD ["python", "servidor.py"]
