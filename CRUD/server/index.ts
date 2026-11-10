import { randomBytes, scrypt as scryptCallback, createHash, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
import express, { type Request, type RequestHandler } from 'express';

const scrypt = promisify(scryptCallback);
const app = express();
const port = Number(process.env.PORT ?? 3001);
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;
const sessionCookie = 'crud_session';
const databaseFolder = path.resolve(process.cwd(), 'data');
mkdirSync(databaseFolder, { recursive: true });

const database = new Database(path.join(databaseFolder, 'crud.sqlite'));
database.pragma('foreign_keys = ON');
database.pragma('journal_mode = WAL');
database.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL COLLATE NOCASE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(account_id, email)
  );

  CREATE TABLE IF NOT EXISTS auth_sessions (
    token_hash TEXT PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_users_account_name ON users(account_id, name);
  CREATE INDEX IF NOT EXISTS idx_users_account_email ON users(account_id, email);
  CREATE INDEX IF NOT EXISTS idx_sessions_expiration ON auth_sessions(expires_at);
`);

app.disable('x-powered-by');
app.use(express.json({ limit: '12kb' }));

interface Account {
  id: number;
  email: string;
}

interface UserInput {
  name: string;
  email: string;
}

interface UserRow extends UserInput {
  id: number;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

function readUserInput(body: unknown): UserInput | null {
  if (!isObject(body) || typeof body.name !== 'string') return null;
  const name = body.name.trim();
  const email = normalizeEmail(body.email);
  if (!name || name.length > 120 || !email) return null;
  return { name, email };
}

function getCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.cookie;
  if (!cookieHeader) return null;

  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      return null;
    }
  }
  return null;
}

function sessionHash(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function setSessionCookie(response: express.Response, token: string): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader(
    'Set-Cookie',
    `${sessionCookie}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${sessionDurationMs / 1000}${secure}`,
  );
}

function clearSessionCookie(response: express.Response): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader(
    'Set-Cookie',
    `${sessionCookie}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`,
  );
}

async function saveSession(accountId: number, response: express.Response): Promise<void> {
  const token = randomBytes(32).toString('hex');
  const expiresAt = Date.now() + sessionDurationMs;
  database.prepare('DELETE FROM auth_sessions WHERE expires_at <= ?').run(Date.now());
  // En SQLite se guarda el hash; el token original solo viaja en la cookie protegida.
  database
    .prepare('INSERT INTO auth_sessions (token_hash, account_id, expires_at) VALUES (?, ?, ?)')
    .run(sessionHash(token), accountId, expiresAt);
  setSessionCookie(response, token);
}

const requireAccount: RequestHandler = (request, response, next) => {
  const token = getCookie(request, sessionCookie);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    response.status(401).json({ error: 'Inicia sesión para continuar.' });
    return;
  }

  const session = database
    .prepare('SELECT account_id, expires_at FROM auth_sessions WHERE token_hash = ?')
    .get(sessionHash(token)) as { account_id: number; expires_at: number } | undefined;

  if (!session || session.expires_at <= Date.now()) {
    if (session) database.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').run(sessionHash(token));
    clearSessionCookie(response);
    response.status(401).json({ error: 'Tu sesión terminó. Inicia sesión otra vez.' });
    return;
  }

  response.locals.accountId = session.account_id;
  next();
};

const checkRequestOrigin: RequestHandler = (request, response, next) => {
  const origin = request.get('origin');
  if (origin) {
    try {
      if (new URL(origin).hostname !== request.hostname) {
        response.status(403).json({ error: 'La solicitud no tiene un origen permitido.' });
        return;
      }
    } catch {
      response.status(403).json({ error: 'El origen de la solicitud no es válido.' });
      return;
    }
  }
  next();
};

app.use('/api', checkRequestOrigin);

app.post('/api/auth/register', async (request, response, next) => {
  try {
    const email = isObject(request.body) ? normalizeEmail(request.body.email) : null;
    const password = isObject(request.body) ? request.body.password : null;

    if (!email || typeof password !== 'string' || password.length < 8 || password.length > 128) {
      response.status(400).json({ error: 'Escribe un correo válido y una contraseña de 8 a 128 caracteres.' });
      return;
    }

    // La sal evita que dos contraseñas iguales terminen con el mismo hash.
    const salt = randomBytes(16);
    const passwordKey = (await scrypt(password, salt, 64)) as Buffer;
    const passwordHash = `${salt.toString('hex')}:${passwordKey.toString('hex')}`;
    const result = database
      .prepare('INSERT INTO accounts (email, password_hash) VALUES (?, ?)')
      .run(email, passwordHash);
    const accountId = Number(result.lastInsertRowid);

    await saveSession(accountId, response);
    response.status(201).json({ account: { id: accountId, email } satisfies Account });
  } catch (error) {
    if (isSqliteUniqueError(error)) {
      response.status(409).json({ error: 'Ya existe una cuenta con ese correo.' });
      return;
    }
    next(error);
  }
});

app.post('/api/auth/login', async (request, response, next) => {
  try {
    const email = isObject(request.body) ? normalizeEmail(request.body.email) : null;
    const password = isObject(request.body) ? request.body.password : null;

    if (!email || typeof password !== 'string') {
      response.status(400).json({ error: 'Escribe tu correo y contraseña.' });
      return;
    }

    const account = database
      .prepare('SELECT id, email, password_hash FROM accounts WHERE email = ?')
      .get(email) as (Account & { password_hash: string }) | undefined;
    const passwordMatches = account ? await verifyPassword(password, account.password_hash) : false;

    if (!account || !passwordMatches) {
      response.status(401).json({ error: 'El correo o la contraseña no coinciden.' });
      return;
    }

    await saveSession(account.id, response);
    response.json({ account: { id: account.id, email: account.email } satisfies Account });
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/me', (request, response) => {
  const token = getCookie(request, sessionCookie);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    response.json({ account: null });
    return;
  }

  const tokenHash = sessionHash(token);
  const session = database
    .prepare('SELECT account_id, expires_at FROM auth_sessions WHERE token_hash = ?')
    .get(tokenHash) as { account_id: number; expires_at: number } | undefined;
  if (!session || session.expires_at <= Date.now()) {
    if (session) database.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').run(tokenHash);
    clearSessionCookie(response);
    response.json({ account: null });
    return;
  }

  const account = database
    .prepare('SELECT id, email FROM accounts WHERE id = ?')
    .get(session.account_id) as Account | undefined;
  if (!account) {
    response.json({ account: null });
    return;
  }
  response.json({ account });
});

app.post('/api/auth/logout', (request, response) => {
  const token = getCookie(request, sessionCookie);
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    database.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').run(sessionHash(token));
  }
  clearSessionCookie(response);
  response.json({ message: 'Sesión cerrada.' });
});

app.get('/api/users', requireAccount, (request, response) => {
  const accountId = response.locals.accountId as number;
  const search = typeof request.query.search === 'string' ? request.query.search.trim().slice(0, 100) : '';
  const requestedPage = parsePositiveInteger(request.query.page, 1);
  const pageSize = parsePageSize(request.query.pageSize);
  // % y _ significan comodines en SQL; se escapan para buscar texto literal.
  const escapedSearch = `%${search.replace(/[!%_]/g, '!$&')}%`;
  const whereSql = search ? 'account_id = ? AND (name LIKE ? ESCAPE \'!\' OR email LIKE ? ESCAPE \'!\')' : 'account_id = ?';
  const parameters = search ? [accountId, escapedSearch, escapedSearch] : [accountId];

  const count = database
    .prepare(`SELECT COUNT(*) AS total FROM users WHERE ${whereSql}`)
    .get(...parameters) as { total: number };
  const totalPages = Math.max(1, Math.ceil(count.total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  // La consulta trae solo los registros de esta cuenta y de la página solicitada.
  const rows = database
    .prepare(
      `SELECT id, name, email FROM users WHERE ${whereSql}
       ORDER BY id DESC LIMIT ? OFFSET ?`,
    )
    .all(...parameters, pageSize, (page - 1) * pageSize) as UserRow[];

  response.json({ users: rows, total: count.total, page, pageSize, totalPages });
});

app.get('/api/users/export', requireAccount, (request, response) => {
  const accountId = response.locals.accountId as number;
  const search = typeof request.query.search === 'string' ? request.query.search.trim().slice(0, 100) : '';
  const escapedSearch = `%${search.replace(/[!%_]/g, '!$&')}%`;
  const whereSql = search ? 'account_id = ? AND (name LIKE ? ESCAPE \'!\' OR email LIKE ? ESCAPE \'!\')' : 'account_id = ?';
  const parameters = search ? [accountId, escapedSearch, escapedSearch] : [accountId];
  const rows = database
    .prepare(`SELECT id, name, email FROM users WHERE ${whereSql} ORDER BY id DESC`)
    .all(...parameters) as UserRow[];

  const csvRows = [
    ['ID', 'Nombre', 'Correo electrónico'],
    ...rows.map((user) => [String(user.id), user.name, user.email]),
  ];
  const csv = `\uFEFF${csvRows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`;
  response.setHeader('Content-Type', 'text/csv; charset=utf-8');
  response.setHeader('Content-Disposition', 'attachment; filename="usuarios.csv"');
  response.send(csv);
});

app.post('/api/users', requireAccount, (request, response) => {
  const input = readUserInput(request.body);
  if (!input) {
    response.status(400).json({ error: 'Escribe un nombre y un correo válido.' });
    return;
  }

  try {
    const result = database
      .prepare('INSERT INTO users (account_id, name, email) VALUES (?, ?, ?)')
      .run(response.locals.accountId, input.name, input.email);
    response.status(201).json({ user: { id: Number(result.lastInsertRowid), ...input } satisfies UserRow });
  } catch (error) {
    if (isSqliteUniqueError(error)) {
      response.status(409).json({ error: 'Ya tienes un usuario registrado con ese correo.' });
      return;
    }
    throw error;
  }
});

app.put('/api/users/:id', requireAccount, (request, response) => {
  const id = parsePositiveInteger(request.params.id, 0);
  const input = readUserInput(request.body);
  if (!id || !input) {
    response.status(400).json({ error: 'El ID, el nombre o el correo no son válidos.' });
    return;
  }

  try {
    const result = database
      .prepare('UPDATE users SET name = ?, email = ? WHERE id = ? AND account_id = ?')
      .run(input.name, input.email, id, response.locals.accountId);
    if (result.changes === 0) {
      response.status(404).json({ error: 'No se encontró el usuario.' });
      return;
    }
    response.json({ user: { id, ...input } satisfies UserRow });
  } catch (error) {
    if (isSqliteUniqueError(error)) {
      response.status(409).json({ error: 'Ya tienes un usuario registrado con ese correo.' });
      return;
    }
    throw error;
  }
});

app.delete('/api/users/:id', requireAccount, (request, response) => {
  const id = parsePositiveInteger(request.params.id, 0);
  if (!id) {
    response.status(400).json({ error: 'El ID del usuario no es válido.' });
    return;
  }

  const result = database
    .prepare('DELETE FROM users WHERE id = ? AND account_id = ?')
    .run(id, response.locals.accountId);
  if (result.changes === 0) {
    response.status(404).json({ error: 'No se encontró el usuario.' });
    return;
  }
  response.json({ message: 'Usuario eliminado.' });
});

const clientDirectory = fileURLToPath(new URL('../dist/', import.meta.url));
app.use(express.static(clientDirectory));
app.use((request, response) => {
  if (request.method === 'GET' && !request.path.startsWith('/api/')) {
    response.sendFile(path.join(clientDirectory, 'index.html'));
    return;
  }
  response.status(404).json({ error: 'No se encontró la ruta solicitada.' });
});

app.use((error: unknown, request: Request, response: express.Response, next: express.NextFunction) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  console.error('Error en el servidor:', error);
  response.status(500).json({ error: 'Ocurrió un error interno. Inténtalo de nuevo.' });
});

function parsePositiveInteger(value: unknown, fallback: number): number {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return fallback;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function parsePageSize(value: unknown): number {
  const pageSize = parsePositiveInteger(value, 10);
  return [5, 10, 20].includes(pageSize) ? pageSize : 10;
}

function isSqliteUniqueError(error: unknown): boolean {
  return isObject(error) && error.code === 'SQLITE_CONSTRAINT_UNIQUE';
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [saltHex, keyHex] = storedHash.split(':');
  if (!saltHex || !keyHex || !/^[a-f0-9]+$/i.test(saltHex) || !/^[a-f0-9]+$/i.test(keyHex)) {
    return false;
  }

  const salt = Buffer.from(saltHex, 'hex');
  const savedKey = Buffer.from(keyHex, 'hex');
  const enteredKey = (await scrypt(password, salt, savedKey.length)) as Buffer;
  return savedKey.length === enteredKey.length && timingSafeEqual(savedKey, enteredKey);
}

function csvCell(value: string): string {
  // La comilla inicial evita que una hoja de cálculo ejecute fórmulas del CSV.
  const safeValue = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

app.listen(port, '127.0.0.1', () => {
  console.log(`Servidor Node listo en http://127.0.0.1:${port}`);
  console.log(`SQLite está guardada en ${path.join(databaseFolder, 'crud.sqlite')}`);
});
