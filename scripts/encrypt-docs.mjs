import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const MAGIC = Buffer.from('RSE1', 'ascii');
const ITERATIONS = 210000;
const KEY_LEN = 32; // AES-256
const SALT_LEN = 16;
const IV_LEN = 12;

const rootDir = process.cwd();
const sourceRoot = path.join(rootDir, 'docs-source');
const outRoot = path.join(rootDir, 'public', 'docs-enc');
const vaultMetaPath = path.join(outRoot, 'vault.json');
const authCheckPath = path.join(outRoot, 'auth-check.enc');

const forceAll = process.argv.includes('--force');
const cliPassword = process.argv.slice(2).find((a) => !a.startsWith('--')) || '';
const password = process.env.RESEARCH_STUDIO_PASS || cliPassword;
if (!password) {
  console.error(
    'Missing password. Run with: RESEARCH_STUDIO_PASS="<password>" npm run encrypt:docs',
  );
  process.exit(1);
}

if (!fs.existsSync(sourceRoot)) {
  console.error(`Source directory not found: ${sourceRoot}`);
  process.exit(1);
}

fs.mkdirSync(outRoot, { recursive: true });

// Reuse vault salt if already initialized so future domains share 1 PBKDF2 derivation
let salt;
if (fs.existsSync(vaultMetaPath)) {
  const existing = JSON.parse(fs.readFileSync(vaultMetaPath, 'utf8'));
  if (typeof existing.saltHex === 'string' && existing.saltHex.length === SALT_LEN * 2) {
    salt = Buffer.from(existing.saltHex, 'hex');
  }
}
if (!salt) {
  salt = crypto.randomBytes(SALT_LEN);
}

const derivedKey = crypto.pbkdf2Sync(
  Buffer.from(password, 'utf8'),
  salt,
  ITERATIONS,
  KEY_LEN,
  'sha256',
);

// Guard: if auth-check.enc already exists, verify password matches before modifying vault
if (fs.existsSync(authCheckPath) && !forceAll) {
  const existingAuth = fs.readFileSync(authCheckPath);
  if (existingAuth.length >= 4 + 4 + SALT_LEN + IV_LEN + 16) {
    const existingIv = existingAuth.subarray(8 + SALT_LEN, 8 + SALT_LEN + IV_LEN);
    const existingCt = existingAuth.subarray(8 + SALT_LEN + IV_LEN, existingAuth.length - 16);
    const existingTag = existingAuth.subarray(existingAuth.length - 16);
    try {
      const dec = crypto.createDecipheriv('aes-256-gcm', derivedKey, existingIv);
      dec.setAuthTag(existingTag);
      const checkJson = JSON.parse(Buffer.concat([dec.update(existingCt), dec.final()]).toString('utf8'));
      if (!checkJson.ok) throw new Error('Invalid sentinel payload');
    } catch {
      console.error('Password mismatch against existing auth-check.enc. Aborting to protect existing encrypted docs.');
      process.exit(1);
    }
  }
}

function encryptBuffer(plainBuf) {
  const iv = crypto.randomBytes(IV_LEN);
  const cipher = crypto.createCipheriv('aes-256-gcm', derivedKey, iv);
  const encrypted = Buffer.concat([cipher.update(plainBuf), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const header = Buffer.alloc(4 + 4 + SALT_LEN + IV_LEN);
  MAGIC.copy(header, 0);
  header.writeUInt32BE(ITERATIONS, 4);
  salt.copy(header, 8);
  iv.copy(header, 8 + SALT_LEN);
  return Buffer.concat([header, encrypted, authTag]);
}

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) {
      results.push(full);
    }
  }
  return results;
}

const pdfFiles = walkFiles(sourceRoot);
if (pdfFiles.length === 0) {
  console.error(`No .pdf files found under ${sourceRoot}`);
  process.exit(1);
}

// Write auth sentinel only if missing or --force (keeps existing verified sentinel stable)
if (!fs.existsSync(authCheckPath) || forceAll) {
  const sentinelPayload = Buffer.from(
    JSON.stringify({ ok: true, studio: 'research-studio', version: 1 }),
    'utf8',
  );
  fs.writeFileSync(authCheckPath, encryptBuffer(sentinelPayload));
}

// Write non-secret vault metadata (iterations + salt only; safe to publish)
fs.writeFileSync(
  vaultMetaPath,
  JSON.stringify(
    {
      version: 1,
      cipher: 'AES-256-GCM',
      kdf: 'PBKDF2-SHA256',
      iterations: ITERATIONS,
      saltHex: salt.toString('hex'),
      encryptedDocs: pdfFiles.length,
    },
    null,
    2,
  ) + '\n',
);

let totalBytes = 0;
let encryptedCount = 0;
let skippedCount = 0;
for (const srcFile of pdfFiles) {
  const rel = path.relative(sourceRoot, srcFile);
  const dstFile = path.join(outRoot, `${rel}.enc`);
  fs.mkdirSync(path.dirname(dstFile), { recursive: true });
  if (!forceAll && fs.existsSync(dstFile)) {
    const srcStat = fs.statSync(srcFile);
    const dstStat = fs.statSync(dstFile);
    if (dstStat.size > 4 + 4 + SALT_LEN + IV_LEN + 16 && dstStat.mtimeMs >= srcStat.mtimeMs) {
      totalBytes += dstStat.size;
      skippedCount += 1;
      continue;
    }
  }
  const plain = fs.readFileSync(srcFile);
  const enc = encryptBuffer(plain);
  fs.writeFileSync(dstFile, enc);
  totalBytes += enc.length;
  encryptedCount += 1;
  console.log(
    `Encrypted: ${rel.replace(/\\/g, '/')} -> ${path
      .relative(rootDir, dstFile)
      .replace(/\\/g, '/')} (${(enc.length / (1024 * 1024)).toFixed(2)} MB)`,
  );
}

console.log(
  `\nVault encryption complete: ${pdfFiles.length} total PDF(s) (${encryptedCount} newly encrypted, ${skippedCount} unchanged), ${(totalBytes / (1024 * 1024)).toFixed(2)} MB total.`,
);
