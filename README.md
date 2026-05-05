# 🎰 Ruleta Mes de Mamá — Podología Integral Esther Del Castillo

Aplicación web de ruleta promocional para la campaña del Día de la Madre.

## Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
DATABASE_URL="postgresql://usuario:password@host:5432/database?schema=ruleta"
ADMIN_PASSWORD="TuContraseñaSegura"
```

## Configuración de Base de Datos (PostgreSQL en AWS)

### 1. Crear el Schema

```sql
CREATE SCHEMA IF NOT EXISTS ruleta;
```

### 2. Crear las Tablas

```sql
-- Tabla de Clientes VIP
CREATE TABLE ruleta.vip_clients (
  id SERIAL PRIMARY KEY,
  dni VARCHAR(8) UNIQUE NOT NULL,
  nombre VARCHAR(255),
  intentos INTEGER DEFAULT 3,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de Participantes
CREATE TABLE ruleta.participantes (
  dni VARCHAR(8) PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  celular VARCHAR(20),
  tipo VARCHAR(10) DEFAULT 'NUEVO',
  intentos INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de Premios
CREATE TABLE ruleta.premios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(500) NOT NULL,
  stock_total INTEGER NOT NULL,
  stock_disponible INTEGER NOT NULL,
  probabilidad FLOAT NOT NULL,
  color VARCHAR(20) NOT NULL,
  formato_cupon VARCHAR(50) NOT NULL,
  activo BOOLEAN DEFAULT TRUE
);

-- Tabla de Interacciones
CREATE TABLE ruleta.interacciones (
  id SERIAL PRIMARY KEY,
  fecha TIMESTAMP DEFAULT NOW(),
  dni VARCHAR(8) REFERENCES ruleta.participantes(dni),
  premio_id INTEGER REFERENCES ruleta.premios(id),
  codigo_cupon VARCHAR(50) UNIQUE NOT NULL,
  estado_cupon VARCHAR(20) DEFAULT 'GENERADO',
  descartado BOOLEAN DEFAULT FALSE
);
```

### 3. Datos Iniciales de Premios (SEED)

```sql
INSERT INTO ruleta.premios (nombre, stock_total, stock_disponible, probabilidad, color, formato_cupon) VALUES
('Profilaxis Integral GRATIS para Mamá', 5, 5, 0.03, '#0B6B60', 'MAMA-PROFI-[XXXX]'),
('Reflexología Podal GRATIS (20min)', 5, 5, 0.03, '#00BFA6', 'MAMA-RELAX-[XXXX]'),
('Exfoliación e Hidratación GRATIS', 5, 5, 0.03, '#2DD4BF', 'MAMA-EXFOL-[XXXX]'),
('Crema Antimicótica Footmic (Sorpresa)', 12, 12, 0.10, '#F59E0B', 'MAMA-CREMA-[XXXX]'),
('Tratamiento Láser 1 Sesión', 5, 5, 0.03, '#6366F1', 'MAMA-LASER-[XXXX]'),
('Vale S/ 15.00 de Descuento', 5, 5, 0.04, '#EC4899', 'MAMA-VAL15-[XXXX]'),
('20% Dscto para Acompañante', 20, 20, 0.15, '#8B5CF6', 'MAMA-ACOMP-[XXXX]'),
('Eval. Gratuita + 10% Dscto Laca', 15, 15, 0.12, '#14B8A6', 'MAMA-LACA-[XXXX]'),
('Profilaxis + Facial 20% Dscto', 10, 10, 0.07, '#F472B6', 'MAMA-FACIAL-[XXXX]'),
('Tratamiento Ácido Nítrico 1 Sesión', 20, 20, 0.15, '#0EA5E9', 'MAMA-ACIDO-[XXXX]'),
('Desodorante para Pies (Sorpresa)', 12, 12, 0.10, '#A3E635', 'MAMA-DESOD-[XXXX]'),
('Trae Amigo: 50% en Sesión', 5, 5, 0.05, '#FB923C', 'MAMA-AMIGO-[XXXX]'),
('Premio Comodín Sorpresa', 10, 10, 0.10, '#D4A844', 'MAMA-EXTRA-[XXXX]');
```

## Desarrollo Local

```bash
npm install
npx prisma generate
npx prisma db push
npx ts-node prisma/seed.ts
npm run dev
```

## Despliegue en Vercel

1. Conectar el repositorio en Vercel
2. Configurar variables de entorno: `DATABASE_URL`, `ADMIN_PASSWORD`
3. Build command: `npx prisma generate && next build`
4. Deploy

## Rutas

| Ruta | Descripción |
|------|-------------|
| `/` | Formulario de ingreso (DNI) |
| `/ruleta` | Juego de la ruleta |
| `/admin` | Panel de administración (protegido) |
| `/admin/premios` | Gestión de premios |
| `/admin/vip` | Clientes VIP |
| `/admin/participantes` | Lista de participantes |
| `/admin/historial` | Historial de interacciones |
