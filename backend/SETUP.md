# Backend Setup Guide

## Quick Setup Steps

### 1. Find Your PostgreSQL Credentials

**If you installed PostgreSQL recently:**
- Default username: `postgres`
- Default password: Check what you set during installation (common: `postgres`, `admin`, or your system password)

**To find your PostgreSQL password:**
1. Open pgAdmin or PostgreSQL command line
2. Try connecting with username `postgres` and your system password
3. Or check the PostgreSQL installation notes

### 2. Update backend/.env File

Open `backend/.env` and replace the DATABASE_URL with your actual credentials:

**Example 1 - Default PostgreSQL installation:**
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/vendor_ai_engine?schema=public"
```

**Example 2 - Custom credentials:**
```env
DATABASE_URL="postgresql://postgres:mypassword123@localhost:5432/vendor_ai_engine?schema=public"
```

**Format explanation:**
- `postgresql://` - Protocol
- `postgres` - Your PostgreSQL username
- `mypassword123` - Your PostgreSQL password
- `localhost` - Database host (usually localhost)
- `5432` - PostgreSQL port (default)
- `vendor_ai_engine` - Database name (will be created)

### 3. Create the Database

Open PostgreSQL command line (psql) and run:
```sql
CREATE DATABASE vendor_ai_engine;
```

Or use pgAdmin to create the database.

### 4. Run Prisma Commands

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
```

### 5. Start the Server

```bash
npm run dev
```

## Troubleshooting

**Error: "Authentication failed"**
- Double-check your username and password in .env
- Make sure PostgreSQL is running (check Services or pgAdmin)
- Try connecting to PostgreSQL directly to verify credentials

**Error: "Database does not exist"**
- Create the database first using psql or pgAdmin
- Run: `CREATE DATABASE vendor_ai_engine;`

**Error: "Port 5432 already in use"**
- Another PostgreSQL instance might be running
- Check if PostgreSQL service is running
- Try restarting PostgreSQL service

## Testing Your Connection

You can test if your credentials work by running:
```bash
psql -U postgres -h localhost -p 5432
```
Enter your password when prompted. If you can connect, your credentials are correct.