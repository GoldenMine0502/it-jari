-- 잇자리 첫 스키마 + 예시 데이터(맨 아래). 시간은 모두 UTC, 돈 단위는 칸 이름에 적어 둬요(_won = 원, 나머지 양도대금·매출·임대료 = 만 원).

CREATE TABLE users (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email            VARCHAR(190) NOT NULL,
  password_hash    VARCHAR(255) NOT NULL,
  name             VARCHAR(40)  NOT NULL,
  phone            VARCHAR(20)  NULL,
  role             ENUM('seeker','owner','admin') NOT NULL,
  terms_agreed_at  DATETIME(3)  NOT NULL,
  deleted_at       DATETIME(3)  NULL,
  created_at       DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_users_email (email)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE sessions (
  token_hash  CHAR(64)     NOT NULL PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  created_at  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  expires_at  DATETIME(3)  NOT NULL,
  KEY ix_sessions_user (user_id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE preferences (
  user_id     INT UNSIGNED NOT NULL PRIMARY KEY,
  category    VARCHAR(16)  NOT NULL,
  mode        VARCHAR(16)  NOT NULL,
  budget      VARCHAR(8)   NOT NULL,
  residence   VARCHAR(16)  NOT NULL,
  updated_at  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_prefs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE listings (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  owner_id        INT UNSIGNED NOT NULL,
  status          ENUM('pending','active','paused','closed','rejected') NOT NULL DEFAULT 'pending',
  -- 공개
  alias           VARCHAR(40)  NOT NULL,
  category        VARCHAR(16)  NOT NULL,
  convertible_to  JSON         NOT NULL,
  years           SMALLINT UNSIGNED NOT NULL,
  area            VARCHAR(20)  NOT NULL,
  area_detail     VARCHAR(60)  NOT NULL,
  revenue_band    VARCHAR(40)  NOT NULL,
  modes           JSON         NOT NULL,
  transfer_min    INT UNSIGNED NOT NULL,
  transfer_max    INT UNSIGNED NOT NULL,
  handover_when   VARCHAR(4)   NOT NULL,
  owner_note      VARCHAR(200) NOT NULL,
  reason          TEXT         NOT NULL,
  assets          JSON         NOT NULL,
  allowed_use     VARCHAR(200) NOT NULL,
  place           JSON         NULL,
  verification    JSON         NOT NULL,
  -- 비공개
  revenue         JSON         NOT NULL,
  deposit         INT UNSIGNED NULL,
  monthly_rent    INT UNSIGNED NULL,
  landlord_state  VARCHAR(10)  NOT NULL,
  landlord_note   VARCHAR(300) NOT NULL,
  revenue_docs    VARCHAR(8)   NOT NULL,
  -- 운영
  featured_until  DATETIME(3)  NULL,
  view_count      INT UNSIGNED NOT NULL DEFAULT 0,
  reject_reason   VARCHAR(300) NULL,
  approved_at     DATETIME(3)  NULL,
  created_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY ix_listings_status (status, featured_until),
  KEY ix_listings_owner (owner_id),
  CONSTRAINT fk_listings_owner FOREIGN KEY (owner_id) REFERENCES users(id)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE conversations (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  listing_id       INT UNSIGNED NOT NULL,
  seeker_id        INT UNSIGNED NOT NULL,
  owner_id         INT UNSIGNED NOT NULL,
  stage            ENUM('inquiry','disclosed','trial','contract','done','cancelled') NOT NULL DEFAULT 'inquiry',
  deal_price       INT UNSIGNED NULL,
  disclosed_at     DATETIME(3)  NULL,
  seeker_read_id   BIGINT UNSIGNED NOT NULL DEFAULT 0,
  owner_read_id    BIGINT UNSIGNED NOT NULL DEFAULT 0,
  last_message_at  DATETIME(3)  NULL,
  created_at       DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at       DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_conv_listing_seeker (listing_id, seeker_id),
  KEY ix_conv_seeker (seeker_id, last_message_at),
  KEY ix_conv_owner (owner_id, last_message_at),
  CONSTRAINT fk_conv_listing FOREIGN KEY (listing_id) REFERENCES listings(id),
  CONSTRAINT fk_conv_seeker FOREIGN KEY (seeker_id) REFERENCES users(id),
  CONSTRAINT fk_conv_owner FOREIGN KEY (owner_id) REFERENCES users(id)
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE messages (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id  INT UNSIGNED NOT NULL,
  sender_id        INT UNSIGNED NULL,
  kind             ENUM('text','system') NOT NULL DEFAULT 'text',
  body             TEXT         NOT NULL,
  created_at       DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY ix_messages_conv (conversation_id, id),
  CONSTRAINT fk_messages_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id),
  CONSTRAINT fk_messages_sender FOREIGN KEY (sender_id) REFERENCES users(id)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 상위 노출 광고 신청. 결제는 아직 없고, 관리자가 입금을 확인하면 active가 돼요.
CREATE TABLE ad_orders (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  listing_id    INT UNSIGNED NOT NULL,
  owner_id      INT UNSIGNED NOT NULL,
  plan          VARCHAR(8)   NOT NULL,
  days          SMALLINT UNSIGNED NOT NULL,
  amount_won    INT UNSIGNED NOT NULL,
  status        ENUM('requested','active','expired','cancelled') NOT NULL DEFAULT 'requested',
  memo          VARCHAR(200) NULL,
  requested_at  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  confirmed_at  DATETIME(3)  NULL,
  starts_at     DATETIME(3)  NULL,
  ends_at       DATETIME(3)  NULL,
  KEY ix_ads_status (status),
  KEY ix_ads_listing (listing_id),
  CONSTRAINT fk_ads_listing FOREIGN KEY (listing_id) REFERENCES listings(id),
  CONSTRAINT fk_ads_owner FOREIGN KEY (owner_id) REFERENCES users(id)
) DEFAULT CHARSET=utf8mb4;

-- 이어받기 성사 때 생기는 중개료. 쪽(사장님/청년)마다 한 줄.
CREATE TABLE fee_records (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id  INT UNSIGNED NOT NULL,
  listing_id       INT UNSIGNED NOT NULL,
  payer            ENUM('owner','seeker') NOT NULL,
  payer_id         INT UNSIGNED NOT NULL,
  deal_price       INT UNSIGNED NOT NULL,
  rate_percent     DECIMAL(5,2) NOT NULL,
  amount_won       INT UNSIGNED NOT NULL,
  status           ENUM('pending','invoiced','paid','waived') NOT NULL DEFAULT 'pending',
  memo             VARCHAR(200) NULL,
  created_at       DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at       DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  paid_at          DATETIME(3)  NULL,
  UNIQUE KEY uq_fee_conv_payer (conversation_id, payer),
  KEY ix_fee_status (status),
  CONSTRAINT fk_fee_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id),
  CONSTRAINT fk_fee_listing FOREIGN KEY (listing_id) REFERENCES listings(id),
  CONSTRAINT fk_fee_payer FOREIGN KEY (payer_id) REFERENCES users(id)
) DEFAULT CHARSET=utf8mb4;

-- 화면 클릭 기록(이름 없는 행동 기록). 사업 검증 지표용.
CREATE TABLE track_events (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event       VARCHAR(40)  NOT NULL,
  payload     JSON         NULL,
  user_id     INT UNSIGNED NULL,
  created_at  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY ix_track_event (event, created_at)
) DEFAULT CHARSET=utf8mb4;

-- ── 예시 데이터 ────────────────────────────────────────────────────────
-- 예시 사장님 계정 1개 + 그 사장님이 올린 가상 가게 10곳(목록에 올라간 상태). DB 를 처음 만들 때 같이 들어가요.
--
-- 실제 가게가 아니에요. 상호 대신 별칭만 쓰고, 숫자는 모두 지어낸 값이에요.
-- 여러 번 실행해도 한 번만 들어가요 (계정은 이메일, 가게는 사장님 + 별칭이 같으면 건너뛰어요).
-- 이 파일을 이미 적용한 DB(예전에 만든 DB)에는 자동으로 다시 들어가지 않아요. 그럴 때는
--   npm run seed   (server/src/scripts/seed.ts 가 아래 부분만 다시 실행해요)
--
-- 예시 사장님: owner@itjari.test / itjari1234 (README 에 적힌 예시 비밀번호).
-- 밖에서 들어올 수 있는 서버라면 로그인해서 비밀번호를 바꿔 주세요 (내 정보 → 비밀번호 바꾸기).
-- seed.ts 가 아래 줄을 찾아 그 뒤만 실행하니, 이 줄은 지우거나 바꾸지 마세요.
-- @@예시-데이터-시작

-- ── 등록자: 예시 사장님 ────────────────────────────────────────────────
INSERT INTO users (email, password_hash, name, role, terms_agreed_at)
SELECT 'owner@itjari.test', 'scrypt$16384$8$1$A19vNJW+4X5DzKIjxqKfhQ==$YQ30f2I7++bgnicV2T+U08PIFb4Z2vuGYUKm28R3EDnN1cNz0NZGDZcI5VaAIjQPVxxEjDG3kqSbpYhHATbgUA==', '예시 사장님', 'owner', NOW(3)
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'owner@itjari.test');

SET @owner := (SELECT id FROM users WHERE email = 'owner@itjari.test');

-- ── 가게 10곳 ──────────────────────────────────────────────────────────
-- 돈 단위는 만 원. 공개: 별칭~allowed_use, place(자리와 평판), verification(확인 표시) / 비공개: revenue~revenue_docs

-- 1. 강화읍 떡집 A
INSERT INTO listings
  (owner_id, status, approved_at, alias, category, convertible_to, years, area, area_detail, revenue_band,
   modes, transfer_min, transfer_max, handover_when, owner_note, reason, assets, allowed_use, place,
   verification, revenue, deposit, monthly_rent, landlord_state, landlord_note, revenue_docs)
SELECT @owner, 'active', NOW(3),
  '강화읍 떡집 A',
  'food',
  '["cafe", "food"]',
  32,
  '강화읍',
  '풍물시장 근처',
  '1억~1억 5천만 원',
  '["keep", "change"]',
  1500,
  2500,
  '1y',
  '명절마다 줄 서던 집이에요. 단골분들이 계속 오실 수 있으면 좋겠어요.',
  '손목이 안 좋아져서 새벽 작업이 힘들어졌어요. 자녀들은 다른 일을 하고 있어서 이어받을 사람이 없어요. 가게 이름보다 단골분들이 계속 들를 곳이 남는 게 더 중요해요.',
  '{"place": "시장 입구 1층 12평, 가게 앞 진열대 자리 포함", "regulars": "명절 단체 주문 거래처 20여 곳, 동네 단골 명단", "equipment": "떡 기계·증기솥·냉장 진열대 (2021년 교체)", "knowhow": "쑥떡·인절미 배합, 명절 주문 받는 순서를 2주 동안 같이 해 봐요"}',
  '음식점·카페 가능, 주류 판매는 따로 확인 필요',
  '{"footTraffic": {"weekday": 1850, "weekend": 3420, "peak": "토·일 오전 10시~오후 1시", "status": "verified"}, "nearby": {"sameCategory": 3, "marketDistanceM": 120, "busStopDistanceM": 90, "status": "verified"}, "reviews": {"rating": 4.6, "count": 214, "tags": ["오래된 단골집", "친절", "명절 떡", "쑥떡 맛집", "가격 착함"], "status": "verified"}, "summary": "주말 낮에 사람이 몰리는 자리예요. 리뷰에는 ''오래된 단골집'', ''친절''이 자주 나와요. 시장 입구와 버스 정류장이 가까워 처음 오는 손님도 찾기 쉬워요."}',
  '{"reason": "stated", "assets": "stated", "allowedUse": "verified", "revenue": "verified", "rent": "verified", "landlord": "verified"}',
  '[{"year": 2023, "amount": 13800}, {"year": 2024, "amount": 13200}, {"year": 2025, "amount": 12400}]',
  3000,
  110,
  'agreed',
  '건물주와 통화함. 같은 조건으로 새 임차인과 계약할 생각이 있어요.',
  'yes'
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM listings WHERE owner_id = @owner AND alias = '강화읍 떡집 A');

-- 2. 풍물시장 국밥집 B
INSERT INTO listings
  (owner_id, status, approved_at, alias, category, convertible_to, years, area, area_detail, revenue_band,
   modes, transfer_min, transfer_max, handover_when, owner_note, reason, assets, allowed_use, place,
   verification, revenue, deposit, monthly_rent, landlord_state, landlord_note, revenue_docs)
SELECT @owner, 'active', NOW(3),
  '풍물시장 국밥집 B',
  'food',
  '["food"]',
  24,
  '강화읍',
  '풍물시장 2층',
  '1억 5천만~2억 원',
  '["keep"]',
  2000,
  3500,
  '1y',
  '육수 내는 법까지 다 알려 드릴게요. 맛만 지켜 주세요.',
  '몸이 예전 같지 않아 하루 종일 서 있기가 어려워요. 장사는 잘되는데 그만두기 아까워서 이어받을 분을 찾고 있어요.',
  '{"place": "풍물시장 2층 식당가 18평, 좌석 32석", "regulars": "시장 상인 점심 단골, 주말 관광객", "equipment": "대형 육수 솥 3개, 업소용 냉장고 2대", "knowhow": "육수·수육 레시피와 재료 거래처를 그대로 넘겨요"}',
  '음식점만 가능 (시장 식당가 규칙)',
  '{"footTraffic": {"weekday": 2300, "weekend": 4100, "peak": "매일 오전 11시~오후 2시", "status": "verified"}, "nearby": {"sameCategory": 6, "marketDistanceM": 0, "busStopDistanceM": 150, "status": "verified"}, "reviews": {"rating": 4.4, "count": 387, "tags": ["국물 진함", "양 많음", "시장 구경 뒤 한 그릇", "빠른 회전", "주차 불편"], "status": "verified"}, "summary": "점심시간에 손님이 몰리는 시장 안 자리예요. 리뷰에는 ''국물 진함'', ''양 많음''이 자주 나오고, 주차가 불편하다는 말도 있어요."}',
  '{"reason": "stated", "assets": "stated", "allowedUse": "stated", "revenue": "verified", "rent": "stated", "landlord": "stated"}',
  '[{"year": 2023, "amount": 17600}, {"year": 2024, "amount": 18100}, {"year": 2025, "amount": 17900}]',
  2000,
  150,
  'talked',
  '시장 운영회와 이야기 중이에요. 승계 절차를 확인하고 있어요.',
  'yes'
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM listings WHERE owner_id = @owner AND alias = '풍물시장 국밥집 B');

-- 3. 길상면 철물점 C
INSERT INTO listings
  (owner_id, status, approved_at, alias, category, convertible_to, years, area, area_detail, revenue_band,
   modes, transfer_min, transfer_max, handover_when, owner_note, reason, assets, allowed_use, place,
   verification, revenue, deposit, monthly_rent, landlord_state, landlord_note, revenue_docs)
SELECT @owner, 'active', NOW(3),
  '길상면 철물점 C',
  'retail',
  '["cafe", "retail", "stay"]',
  41,
  '길상면',
  '온수리 큰길가',
  '5천만~8천만 원',
  '["placeOnly", "change"]',
  3200,
  4800,
  'now',
  '자리가 넓고 차 대기 좋아요. 젊은 사람이 뭔가 새로 해 보면 좋겠어요.',
  '철물 일은 큰 마트로 손님이 많이 옮겨 갔어요. 저는 일을 정리하고 싶은데, 넓은 자리가 그냥 비는 건 아까워요.',
  '{"place": "1층 단독 건물 30평, 앞마당 주차 4대", "regulars": "동네 농가·집수리 단골 (바꿔 잇기 시 일부만 이어짐)", "equipment": "진열 선반·작업대 (필요 없으면 정리해 드려요)", "knowhow": "자리만 잇는 경우 노하우 승계는 없어요"}',
  '판매·카페·공방 가능, 숙박은 용도 변경 필요',
  '{"footTraffic": {"weekday": 620, "weekend": 1480, "peak": "토·일 오후 1시~5시 (전등사 가는 차량)", "status": "verified"}, "nearby": {"sameCategory": 1, "marketDistanceM": 650, "busStopDistanceM": 60, "status": "verified"}, "reviews": {"rating": 4.2, "count": 38, "tags": ["없는 게 없음", "사장님 박식", "넓은 매장", "주차 가능", "오래된 간판"], "status": "unknown"}, "summary": "걸어 다니는 사람은 적지만 주말에 차가 많이 지나는 큰길가예요. 주차 공간이 있어 카페나 공방으로 바꾸기 좋은 자리예요."}',
  '{"reason": "stated", "assets": "stated", "allowedUse": "unknown", "revenue": "verified", "rent": "verified", "landlord": "verified"}',
  '[{"year": 2023, "amount": 7900}, {"year": 2024, "amount": 6800}, {"year": 2025, "amount": 5900}]',
  5000,
  90,
  'agreed',
  '사장님 소유 건물이에요. 임대로 내놓을 생각이에요.',
  'yes'
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM listings WHERE owner_id = @owner AND alias = '길상면 철물점 C');

-- 4. 교동면 민박 D
INSERT INTO listings
  (owner_id, status, approved_at, alias, category, convertible_to, years, area, area_detail, revenue_band,
   modes, transfer_min, transfer_max, handover_when, owner_note, reason, assets, allowed_use, place,
   verification, revenue, deposit, monthly_rent, landlord_state, landlord_note, revenue_docs)
SELECT @owner, 'active', NOW(3),
  '교동면 민박 D',
  'stay',
  '["stay", "cafe"]',
  15,
  '교동면',
  '대룡시장 가는 길',
  '3천만~5천만 원',
  '["keep", "change"]',
  4000,
  6000,
  '1y',
  '주말마다 오는 손님이 있어요. 체험 프로그램을 붙이면 더 잘될 거예요.',
  '부부 둘이 하던 민박인데 이제 쉬고 싶어요. 손님이 꾸준해서 문을 닫기보다 누가 이어 주면 좋겠어요.',
  '{"place": "방 4개 단층 민박, 마당과 텃밭 포함", "regulars": "다시 오는 가족 손님, 예약 사이트 후기 96개", "equipment": "침구·가전 일체, 바비큐 그릴", "knowhow": "예약 관리 방식과 아침상 차림을 같이 해 봐요"}',
  '숙박·체험 가능, 카페 겸업은 신고 필요',
  '{"footTraffic": {"weekday": 280, "weekend": 1150, "peak": "토요일 오전 (교동대교 넘어오는 관광객)", "status": "unknown"}, "nearby": {"sameCategory": 4, "marketDistanceM": 900, "busStopDistanceM": 300, "status": "verified"}, "reviews": {"rating": 4.7, "count": 96, "tags": ["조용함", "사장님 인심", "아침밥", "시장 가까움", "방 깨끗"], "status": "verified"}, "summary": "평일은 한가하고 주말 손님 위주인 자리예요. 리뷰에는 ''조용함'', ''사장님 인심''이 자주 나와요."}',
  '{"reason": "stated", "assets": "stated", "allowedUse": "stated", "revenue": "verified", "rent": "unknown", "landlord": "unknown"}',
  '[{"year": 2023, "amount": 4300}, {"year": 2024, "amount": 4600}, {"year": 2025, "amount": 4500}]',
  NULL,
  NULL,
  'not_yet',
  '건물주 확인이 아직 안 됐어요. 코디네이터가 확인할 예정이에요.',
  'yes'
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM listings WHERE owner_id = @owner AND alias = '교동면 민박 D');

-- 5. 내가면 횟집 E
INSERT INTO listings
  (owner_id, status, approved_at, alias, category, convertible_to, years, area, area_detail, revenue_band,
   modes, transfer_min, transfer_max, handover_when, owner_note, reason, assets, allowed_use, place,
   verification, revenue, deposit, monthly_rent, landlord_state, landlord_note, revenue_docs)
SELECT @owner, 'active', NOW(3),
  '내가면 횟집 E',
  'food',
  '["food"]',
  27,
  '내가면',
  '외포리 어판장 안',
  '1억 5천만~2억 원',
  '["keep"]',
  3000,
  4500,
  '1y',
  '배울 마음만 있으면 매출도 손질하는 법도 전부 알려 드려요.',
  '부부가 같이 해 왔는데 나이가 들어 오래 서 있기가 힘들어요. 자식들은 뭍에서 직장을 다녀서 이어받을 사람이 없어요.',
  '{"place": "어판장 1층 14평, 수족관 자리와 손님상 6개", "regulars": "주말마다 오는 단골, 단체 예약 손님", "equipment": "수족관 3조·냉동고·회 써는 작업대", "knowhow": "생선 고르는 법과 손질, 경매 거래처를 같이 다니며 알려 드려요"}',
  '수산물 판매·음식점 가능 (어판장 상인회 규칙)',
  '{"footTraffic": {"weekday": 900, "weekend": 3800, "peak": "토·일 오전 11시~오후 3시", "status": "verified"}, "nearby": {"sameCategory": 9, "marketDistanceM": 0, "busStopDistanceM": 200, "status": "verified"}, "reviews": {"rating": 4.5, "count": 162, "tags": ["싱싱함", "밴댕이회", "바다 구경", "양 푸짐", "주말 붐빔"], "status": "verified"}, "summary": "평일은 조용하고 주말에 손님이 몰리는 어판장 안 자리예요. 같은 업종이 모여 있어서 손님은 많지만 가게끼리 비교도 많이 돼요."}',
  '{"reason": "stated", "assets": "stated", "allowedUse": "stated", "revenue": "verified", "rent": "stated", "landlord": "stated"}',
  '[{"year": 2023, "amount": 16200}, {"year": 2024, "amount": 16800}, {"year": 2025, "amount": 17100}]',
  1000,
  80,
  'talked',
  '상인회와 승계 절차를 이야기해 봤어요. 새 사람도 교육을 받으면 들어올 수 있대요.',
  'yes'
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM listings WHERE owner_id = @owner AND alias = '내가면 횟집 E');

-- 6. 화도면 카페 F
INSERT INTO listings
  (owner_id, status, approved_at, alias, category, convertible_to, years, area, area_detail, revenue_band,
   modes, transfer_min, transfer_max, handover_when, owner_note, reason, assets, allowed_use, place,
   verification, revenue, deposit, monthly_rent, landlord_state, landlord_note, revenue_docs)
SELECT @owner, 'active', NOW(3),
  '화도면 카페 F',
  'cafe',
  '["cafe", "food"]',
  8,
  '화도면',
  '동막해변 가는 길',
  '8천만~1억 원',
  '["keep"]',
  5000,
  7000,
  'now',
  '노을 질 때가 제일 예쁜 자리예요. 메뉴와 단골을 그대로 맡아 주실 분을 찾아요.',
  '아이 학교 때문에 육지로 이사하게 됐어요. 손님이 꾸준한 가게라 잘 맡아 줄 분께 그대로 넘기고 싶어요.',
  '{"place": "2층 단독 건물 40평, 바다 쪽 테라스와 주차 8대", "regulars": "주말 드라이브 손님, 누리소통망을 보고 오는 손님", "equipment": "에스프레소 기계·오븐·제빙기 (2022년 구입)", "knowhow": "디저트 만드는 법과 원두 거래처, 계정 운영 방식을 넘겨 드려요"}',
  '휴게음식점(카페·디저트) 가능, 주류는 따로 신고 필요',
  '{"footTraffic": {"weekday": 450, "weekend": 2600, "peak": "토·일 오후 2시~6시 (노을 시간)", "status": "verified"}, "nearby": {"sameCategory": 5, "marketDistanceM": 2400, "busStopDistanceM": 350, "status": "verified"}, "reviews": {"rating": 4.5, "count": 418, "tags": ["노을 맛집", "넓은 주차장", "디저트", "사진 잘 나옴", "주말 대기"], "status": "verified"}, "summary": "평일과 주말 차이가 큰 관광지 길목이에요. 리뷰에는 ''노을 맛집'', ''넓은 주차장''이 자주 나와요. 차로 오는 손님이 대부분이에요."}',
  '{"reason": "stated", "assets": "verified", "allowedUse": "verified", "revenue": "verified", "rent": "verified", "landlord": "verified"}',
  '[{"year": 2023, "amount": 8200}, {"year": 2024, "amount": 9100}, {"year": 2025, "amount": 9600}]',
  2000,
  130,
  'agreed',
  '건물주가 같은 조건으로 새 임차인과 계약하기로 했어요.',
  'yes'
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM listings WHERE owner_id = @owner AND alias = '화도면 카페 F');

-- 7. 선원면 방앗간 G
INSERT INTO listings
  (owner_id, status, approved_at, alias, category, convertible_to, years, area, area_detail, revenue_band,
   modes, transfer_min, transfer_max, handover_when, owner_note, reason, assets, allowed_use, place,
   verification, revenue, deposit, monthly_rent, landlord_state, landlord_note, revenue_docs)
SELECT @owner, 'active', NOW(3),
  '선원면 방앗간 G',
  'retail',
  '["retail", "food", "cafe"]',
  36,
  '선원면',
  '면사무소 앞',
  '5천만~8천만 원',
  '["keep", "change"]',
  1200,
  2000,
  '3y',
  '기름 짜는 건 금방 배워요. 3년쯤 같이 하다가 넘기고 싶어요.',
  '아직은 할 만하지만 몇 해 뒤에는 그만두려고 해요. 미리 사람을 구해서 천천히 가르쳐 주고 싶어요.',
  '{"place": "큰길가 1층 15평, 뒤편 창고 5평", "regulars": "참기름·고춧가루 단골 농가 60여 집, 택배 주문 손님", "equipment": "착유기·제분기·볶음 솥 (2019년 교체)", "knowhow": "깨 볶는 온도와 시간, 수확 철 주문 받는 요령을 알려 드려요"}',
  '제조·판매 가능, 음식점은 시설 보완 필요',
  '{"footTraffic": {"weekday": 540, "weekend": 760, "peak": "평일 오전 9시~12시", "status": "verified"}, "nearby": {"sameCategory": 0, "marketDistanceM": 1800, "busStopDistanceM": 40, "status": "verified"}, "reviews": {"rating": 4.8, "count": 57, "tags": ["고소한 참기름", "정직한 양", "택배 가능", "오래된 집", "친절"], "status": "stated"}, "summary": "지나다니는 사람은 많지 않지만 단골 주문으로 꾸려 가는 가게예요. 근처에 같은 업종이 없고 버스 정류장이 바로 앞이에요."}',
  '{"reason": "stated", "assets": "stated", "allowedUse": "stated", "revenue": "verified", "rent": "stated", "landlord": "stated"}',
  '[{"year": 2023, "amount": 6100}, {"year": 2024, "amount": 6000}, {"year": 2025, "amount": 6200}]',
  1000,
  45,
  'talked',
  '건물주와 이야기해 봤어요. 넘길 때 다시 계약하자고 했어요.',
  'partial'
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM listings WHERE owner_id = @owner AND alias = '선원면 방앗간 G');

-- 8. 삼산면 건어물 가게 H
INSERT INTO listings
  (owner_id, status, approved_at, alias, category, convertible_to, years, area, area_detail, revenue_band,
   modes, transfer_min, transfer_max, handover_when, owner_note, reason, assets, allowed_use, place,
   verification, revenue, deposit, monthly_rent, landlord_state, landlord_note, revenue_docs)
SELECT @owner, 'active', NOW(3),
  '삼산면 건어물 가게 H',
  'retail',
  '["retail"]',
  19,
  '삼산면',
  '석모도 옛 선착장 길',
  '3천만~5천만 원',
  '["keep", "placeOnly"]',
  800,
  1500,
  'now',
  '다리가 놓이고 배 손님이 줄었어요. 그래도 자리는 좋아요.',
  '배를 타고 오던 손님이 다리가 생긴 뒤로 많이 줄었어요. 혼자 꾸리기가 버거워서 정리하려고 해요.',
  '{"place": "선착장 앞 1층 10평", "regulars": "섬 주민 단골, 온천 다녀가는 관광객", "equipment": "냉장 진열대·건조기", "knowhow": "건어물 고르는 법과 거래처를 알려 드려요"}',
  '',
  NULL,
  '{"reason": "stated", "assets": "stated", "allowedUse": "unknown", "revenue": "stated", "rent": "stated", "landlord": "unknown"}',
  '[{"year": 2023, "amount": 5200}, {"year": 2024, "amount": 4300}, {"year": 2025, "amount": 3600}]',
  500,
  40,
  'not_yet',
  '',
  'hard'
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM listings WHERE owner_id = @owner AND alias = '삼산면 건어물 가게 H');

-- 9. 불은면 손두부집 I
INSERT INTO listings
  (owner_id, status, approved_at, alias, category, convertible_to, years, area, area_detail, revenue_band,
   modes, transfer_min, transfer_max, handover_when, owner_note, reason, assets, allowed_use, place,
   verification, revenue, deposit, monthly_rent, landlord_state, landlord_note, revenue_docs)
SELECT @owner, 'active', NOW(3),
  '불은면 손두부집 I',
  'food',
  '["food", "cafe"]',
  22,
  '불은면',
  '광성보 가는 길',
  '8천만~1억 원',
  '["keep", "change"]',
  2500,
  3800,
  '1y',
  '새벽에 두부 만드는 것만 배우면 나머지는 어렵지 않아요.',
  '새벽 일이 몸에 부쳐서 그만두려고 해요. 콩 농사는 계속 지을 거라 재료는 계속 대 드릴 수 있어요.',
  '{"place": "도로변 단층 22평, 마당 주차 6대", "regulars": "주말 나들이 손님, 근처 펜션 손님", "equipment": "두부 기계·가마솥·업소용 냉장고", "knowhow": "두부 만드는 순서와 간수 맞추는 법을 2주 동안 같이 해 봐요"}',
  '일반음식점, 카페 겸업 가능',
  '{"footTraffic": {"weekday": 700, "weekend": 2100, "peak": "토·일 오전 11시~오후 2시", "status": "verified"}, "nearby": {"sameCategory": 2, "marketDistanceM": 3000, "busStopDistanceM": 120, "status": "verified"}, "reviews": {"rating": 4.3, "count": 128, "tags": ["고소한 두부", "집밥 느낌", "주차 편함", "반찬 맛있음", "일찍 닫음"], "status": "verified"}, "summary": "주말 점심에 손님이 몰리는 길가 자리예요. 리뷰에는 ''고소한 두부'', ''집밥 느낌''이 자주 나와요. 차로 오는 손님이 많아요."}',
  '{"reason": "stated", "assets": "stated", "allowedUse": "stated", "revenue": "verified", "rent": "verified", "landlord": "verified"}',
  '[{"year": 2023, "amount": 8800}, {"year": 2024, "amount": 9000}, {"year": 2025, "amount": 9300}]',
  2000,
  100,
  'agreed',
  '건물주가 새 임차인과 계약하기로 했어요.',
  'yes'
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM listings WHERE owner_id = @owner AND alias = '불은면 손두부집 I');

-- 10. 강화읍 제과점 J
INSERT INTO listings
  (owner_id, status, approved_at, alias, category, convertible_to, years, area, area_detail, revenue_band,
   modes, transfer_min, transfer_max, handover_when, owner_note, reason, assets, allowed_use, place,
   verification, revenue, deposit, monthly_rent, landlord_state, landlord_note, revenue_docs)
SELECT @owner, 'active', NOW(3),
  '강화읍 제과점 J',
  'cafe',
  '["cafe", "food"]',
  12,
  '강화읍',
  '중앙시장 건너편',
  '1억~1억 5천만 원',
  '["keep", "change"]',
  3800,
  5500,
  '1y',
  '빵 굽는 건 같이 일하면서 알려 드릴게요. 강화 재료로 새 메뉴를 내 봐도 좋아요.',
  '혼자 새벽부터 굽다 보니 어깨가 많이 상했어요. 가게는 잘되고 있어서 이어 줄 분을 찾고 있어요.',
  '{"place": "큰길가 1층 20평, 매장 좌석 10석", "regulars": "아침 출근길 단골, 학교·관공서 단체 주문", "equipment": "데크 오븐·반죽기·발효기·진열 냉장고 (2020년 교체)", "knowhow": "반죽 배합표와 단체 주문 거래처를 넘겨 드려요"}',
  '휴게음식점·제과점 가능',
  '{"footTraffic": {"weekday": 2100, "weekend": 2900, "peak": "평일 오전 7시~9시, 오후 5시~7시", "status": "verified"}, "nearby": {"sameCategory": 4, "marketDistanceM": 200, "busStopDistanceM": 50, "status": "verified"}, "reviews": {"rating": 4.4, "count": 276, "tags": ["쑥 단팥빵", "아침 일찍 엶", "가격 착함", "단체 주문", "친절"], "status": "verified"}, "summary": "평일에도 꾸준히 사람이 지나는 읍내 큰길가예요. 리뷰에는 ''쑥 단팥빵'', ''아침 일찍 엶''이 자주 나와요."}',
  '{"reason": "stated", "assets": "stated", "allowedUse": "verified", "revenue": "verified", "rent": "verified", "landlord": "stated"}',
  '[{"year": 2023, "amount": 11800}, {"year": 2024, "amount": 12600}, {"year": 2025, "amount": 13100}]',
  3000,
  160,
  'talked',
  '건물주와 이야기해 봤어요. 조건은 계약 때 다시 정하자고 했어요.',
  'yes'
  FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM listings WHERE owner_id = @owner AND alias = '강화읍 제과점 J');
