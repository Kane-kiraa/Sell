# T-Shirt Shop - AI Rules (CLAUDE.md)

## Tech Stack
- Frontend: React.js + Tailwind CSS + Vite
- Backend: Node.js + Express.js
- Database: MySQL (mysql2 package)
- Auth: JWT (jsonwebtoken + bcryptjs)
- File Upload: Multer

## Project Structure
- /client        → React Frontend (Vite)
- /server        → Express Backend
- /database      → SQL schema files

## Coding Rules
- Use async/await always (no .then())
- Use ES6+ Modules (import/export)
- Every API route must have try/catch
- Use camelCase for variables and functions
- Use PascalCase for React components
- Comments in English
- Tailwind CSS only (no inline styles)

## API Base URL
- Development: http://localhost:5000/api
- Frontend runs on: http://localhost:5173

## Database
- Host: localhost
- Database name: tshirt_shop
- Use mysql2/promise for async queries

## Authentication
- JWT stored in localStorage on client
- Send token in header: Authorization: Bearer <token>
- Middleware file: server/middleware/auth.js
