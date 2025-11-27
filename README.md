# 🔐 Sistema de Autenticación 2FA con Telegram

Sistema de autenticación de doble factor (2FA) con envío de códigos vía Telegram, desarrollado con TypeScript, React, Express y n8n.

## 🚀 Características

- Login seguro con usuario y contraseña
- Verificación 2FA mediante Telegram
- Códigos de un solo uso con expiración (5 minutos)
- Tokens JWT para gestión de sesiones
- Rate limiting contra ataques de fuerza bruta
- Interfaz moderna con iconos profesionales (lucide-react)
- Contraseñas hasheadas con bcrypt

## 📁 Estructura

```
login/
├── backend/          # API Express + TypeScript
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── types/
│   └── .env
│
├── frontend/         # React + TypeScript
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── types/
│   └── .env
│
└── n8n/             # Workflow n8n
    └── workflow-2fa-telegram.json
```

## ⚙️ Instalación

### Backend

```bash
cd backend
npm install
```

Crear archivo `.env`:
```env
PORT=3001
JWT_SECRET=tu-secret-key-aqui
JWT_EXPIRES_IN=24h
TWO_FACTOR_CODE_EXPIRY=300000
N8N_WEBHOOK_URL=https://tu-n8n.app.n8n.cloud/webhook/2fa-telegram
NODE_ENV=development
```

### Frontend

```bash
cd frontend
npm install
```

Crear archivo `.env`:
```env
REACT_APP_API_URL=http://localhost:3001
```

### n8n

1. Importar `n8n/workflow-2fa-telegram.json` en tu instancia de n8n
2. Configurar credenciales de Telegram Bot
3. Activar el workflow
4. Copiar la URL del webhook al `.env` del backend

## 🎮 Uso

### Iniciar Backend

```bash
cd backend
npm run dev
```

### Iniciar Frontend

```bash
cd frontend
npm start
```

### Acceder a la Aplicación

Abre tu navegador en: **http://localhost:3000**

## 👤 Usuarios de Prueba

| Usuario | Contraseña | Chat ID |
|---------|-----------|---------|
| admin | Admin123! | 6411096863 |
| testuser | Test123! | 6411096863 |

## 🔄 Flujo de Autenticación

1. **Login**: Usuario ingresa credenciales
2. **Generación 2FA**: Backend genera código de 6 dígitos
3. **Envío**: Código enviado vía n8n → Telegram
4. **Verificación**: Usuario ingresa código recibido
5. **Autenticación**: JWT token generado y sesión iniciada

## 🛠️ Tecnologías

### Backend
- Node.js + Express
- TypeScript
- bcrypt (hashing)
- jsonwebtoken (JWT)
- express-rate-limit
- axios (n8n webhook)

### Frontend
- React 18
- TypeScript
- lucide-react (iconos)
- axios (API client)

### Automatización
- n8n (workflow automation)
- Telegram Bot API

## 📡 Endpoints API

### POST `/api/auth/login`
Autenticación inicial con credenciales.

**Body:**
```json
{
  "username": "admin",
  "password": "Admin123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Código 2FA enviado",
  "userId": "user-001"
}
```

### POST `/api/auth/verify-2fa`
Verificación del código 2FA.

**Body:**
```json
{
  "userId": "user-001",
  "code": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Autenticación exitosa",
  "token": "eyJhbGc...",
  "username": "admin"
}
```

### GET `/api/auth/me`
Obtener información del usuario autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt (10 rounds)
- JWT tokens con expiración configurable
- Rate limiting: 5 intentos/15min en autenticación
- Códigos 2FA de un solo uso
- Expiración automática de códigos (5 minutos)
- CORS configurado para frontend específico

## 📝 Notas

- Los usuarios de prueba tienen el mismo Chat ID de Telegram
- Asegúrate de que tu workflow n8n esté **Active**
- Verifica que el bot de Telegram tenga permisos para enviar mensajes
- En desarrollo, el código 2FA se imprime en consola si n8n falla

## 🐛 Troubleshooting

### Código no llega a Telegram
- Verifica que el workflow n8n esté Active
- Confirma que las credenciales de Telegram estén configuradas
- Revisa los logs de ejecución en n8n
- Verifica que `N8N_WEBHOOK_URL` en `.env` sea correcto

### Error de CORS
- Confirma que `REACT_APP_API_URL` apunte a `http://localhost:3001`
- Verifica que el backend acepte origen `http://localhost:3000`

### Token inválido
- Los tokens expiran según `JWT_EXPIRES_IN` (default: 24h)
- Cierra sesión y vuelve a iniciar

---

**Desarrollado con TypeScript** | **2FA via Telegram** | **Interfaz Moderna**
