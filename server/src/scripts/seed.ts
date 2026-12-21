// 개발용 예시 데이터를 맞춰 넣어요. 여러 번 돌려도 한 번만 들어가요.
//   - 예시 사장님 + 가상 가게 10곳: server/migrations/001_init.sql 맨 아래 '예시 데이터' 부분.
//     DB 를 처음 만들 때 이미 들어가지만, 그 전에 만든 DB 에는 없을 수 있어서 그 부분만 다시 실행해요.
//   - 청년·관리자 예시 계정: 여기서 만들어요.
// 운영 서버에서는 실행되지 않아요. (--force 로만)
//   npm run seed            (server 폴더에서)
//   docker compose exec backend npm run seed -- --force   ← 운영에서 정말 필요할 때만
import { readFile } from 'node:fs/promises';
import { config } from '../config.ts';
import { migrate, one, pool, run, runScript, waitForDb } from '../db.ts';
import { hashPassword } from '../lib/password.ts';

if (config.isProd && !process.argv.includes('--force')) {
  console.error('운영 환경에서는 예시 데이터를 넣지 않아요. 정말 넣으려면 --force 를 붙여 주세요.');
  process.exit(1);
}

const PASSWORD = 'itjari1234';
const OWNER = 'owner@itjari.test';
/** 001_init.sql 에서 이 줄 뒤가 예시 데이터예요. */
const MARKER = '-- @@예시-데이터-시작';
const log = (m: string) => console.log(m);

await waitForDb(log);
await migrate(log);

const initSql = await readFile(new URL('../../migrations/001_init.sql', import.meta.url), 'utf8');
const at = initSql.indexOf(MARKER);
if (at < 0) throw new Error(`001_init.sql 에서 '${MARKER}' 줄을 찾지 못했어요.`);
await runScript(initSql.slice(at));

const shops = await one<{ n: number }>(
  'SELECT COUNT(*) AS n FROM listings l JOIN users u ON u.id = l.owner_id WHERE u.email = ?',
  [OWNER],
);
log(`예시 가게 ${shops?.n ?? 0}곳 (사장님 ${OWNER})`);

async function ensureUser(email: string, name: string, role: 'seeker' | 'admin'): Promise<void> {
  const found = await one<{ id: number }>('SELECT id FROM users WHERE email = ?', [email]);
  if (found) return;
  await run('INSERT INTO users (email, password_hash, name, role, terms_agreed_at) VALUES (?, ?, ?, ?, NOW(3))', [
    email,
    await hashPassword(PASSWORD),
    name,
    role,
  ]);
  log(`계정 추가: ${email}`);
}

await ensureUser('seeker@itjari.test', '예시 청년', 'seeker');
await ensureUser('admin@itjari.test', '관리자', 'admin');

log(`\n예시 계정 (비밀번호 모두 ${PASSWORD})`);
log(`  사장님  ${OWNER}`);
log('  청년    seeker@itjari.test');
log('  관리자  admin@itjari.test');
await pool.end();
