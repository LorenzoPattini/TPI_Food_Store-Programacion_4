# Food Store — TPI Programación 4

Sistema web de pedidos de comida: backend FastAPI + SQLModel + PostgreSQL y frontend React + TypeScript + Vite + Tailwind. Incluye JWT en cookie HttpOnly, roles `user/admin`, catálogo, carrito persistido, checkout, pedidos con estados y panel administrativo.

## Requisitos
- Python 3.11–3.13
- PostgreSQL 15+
- Node.js 20.19+
- pnpm 9+

## Base de datos
Crear una base PostgreSQL vacía llamada `foodstore_db` (por ejemplo desde pgAdmin o `createdb foodstore_db`).

## Backend
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Editar DATABASE_URL con tu contraseña local de PostgreSQL
python -m app.db.seed
python -m fastapi dev app/main.py
```
API: http://localhost:8000/api/v1 · Swagger: http://localhost:8000/docs · ReDoc: http://localhost:8000/redoc

### Variables backend
- `DATABASE_URL`: `postgresql+psycopg://postgres:TU_CONTRASEÑA@localhost:5432/foodstore_db`
- `SECRET_KEY`: clave de firma JWT de al menos 32 caracteres
- `ALGORITHM`: HS256
- `ACCESS_TOKEN_EXPIRE_MINUTES`: 30
- `FRONTEND_ORIGIN`: `http://localhost:5173`

## Admin seed
- Username: `admin`
- Password: `Admin1234!`
- Rol: `admin`
El seed es idempotente y carga el administrador, 3 categorías y productos de muestra.

## Frontend
Abrir otra terminal:
```powershell
cd frontend
pnpm install
Copy-Item .env.example .env
pnpm dev
```
Abrir http://localhost:5173. Para verificar compilación: `pnpm build`.
Variable: `VITE_API_URL=http://localhost:8000/api/v1`.

## Uso
Crear cuenta, iniciar sesión, explorar productos, agregar al carrito, confirmar pedido. Admin seed permite gestionar catálogo, usuarios, pedidos y resumen. El pago es manual (efectivo o transferencia), no hay pasarela.
