# Food Store — TPI Programación 4

Sistema de pedidos de comida. Backend FastAPI + SQLModel y frontend React + TypeScript + Vite + Tailwind. Incluye autenticación con JWT en cookie HttpOnly, roles `user`/`admin`, catálogo, carrito persistido, checkout, pedidos con máquina de estados y panel administrativo.

## Requisitos

- Python 3.11–3.13.
- PostgreSQL 15 o superior (SQLite se acepta para desarrollo según la consigna).
- Node.js 20.19 o superior.
- pnpm 9 o superior.

## Repositorio y demostración

- Repositorio público: https://github.com/LorenzoPattini/TPI_Food_Store-Programacion_4.git.
- Video público de demostración: https://drive.google.com/drive/folders/1J_luVU9nmfAjUJAjIVApkGvDGp01WkcE?usp=sharing.

## Base de datos

Crear una base PostgreSQL vacía llamada `foodstore_db`, por ejemplo desde pgAdmin o con `createdb foodstore_db`.

## Backend (PowerShell)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Editar `backend/.env.example` con los valores locales. Variables:

- `DATABASE_URL`: conexión PostgreSQL, por ejemplo `postgresql+psycopg2://postgres:TU_CONTRASEÑA@localhost:5432/foodstore_db`.
- `SECRET_KEY`: clave privada de al menos 32 caracteres.
- `ALGORITHM`: `HS256`.
- `ACCESS_TOKEN_EXPIRE_MINUTES`: `30`.
- `FRONTEND_ORIGIN`: `http://localhost:5173`.

Cargar los datos iniciales y arrancar:

```powershell
python -m app.db.seed
python -m fastapi dev app/main.py
```

- API: `http://localhost:8000/api/v1`.
- Swagger: `http://localhost:8000/docs`.
- ReDoc: `http://localhost:8000/redoc`.

### Usuario administrador del seed

- Usuario: `admin`.
- Contraseña: `Admin1234!`.
- Rol: `admin`.

Cambiar estas credenciales si el entorno deja de ser local o de demostración.

## Frontend (otra terminal)

```powershell
cd frontend
pnpm install
pnpm build
pnpm dev
```

Abrir `http://localhost:5173`. Variable `VITE_API_URL=http://localhost:8000/api/v1`.