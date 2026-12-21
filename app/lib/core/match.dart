// 추천 점수는 서버가 매겨요(server/src/lib/match.ts). 웹(web/src/lib/match.ts)과 같은 역할:
// 조건을 주소에 붙이고, 받은 점수를 로그에 남겨요.
import 'package:flutter/foundation.dart';

import 'models.dart';

/// 조건을 목록·상세 주소 뒤에 붙여요. 조건이 없으면 빈 글자.
String prefsQuery(Preferences? p) =>
    p == null ? '' : '?${Uri(queryParameters: p.toJson().map((k, v) => MapEntry(k, '$v'))).query}';

/// 세 축 (키, 이름, 설명)
const matchAxes = [
  ('fit', '맞는 정도', '내가 고른 조건과 맞는지'),
  ('viability', '버틸 가능성', '가게가 계속 잘될 수 있는지'),
  ('feasibility', '성사 가능성', '실제로 넘겨받기 쉬운지'),
];

String _n(int? v) => v == null ? '-' : '$v';

/// 목록: 가게마다 몇 점을 받았는지 받은 순서대로
void logRanking(List<Listing> listings, Preferences? prefs) {
  debugPrint('[잇-자리 점수] 가게 ${listings.length}곳 ${prefs?.toJson() ?? '(조건 없음)'}');
  for (var i = 0; i < listings.length; i++) {
    final l = listings[i];
    final m = l.match;
    if (m == null) continue;
    debugPrint('  ${i + 1}. #${l.id} ${l.alias}${l.featured ? ' (광고)' : ''} — 종합 ${_n(m.overall)} · '
        '맞는 정도 ${_n(m.fit?.score)} · 버틸 가능성 ${m.viability.score} · 성사 가능성 ${m.feasibility.score}');
  }
}

/// 리포트: 가게 한 곳의 축별 점수와 항목별 값
void logMatch(Listing l) {
  final m = l.match;
  if (m == null) return;
  debugPrint('[잇-자리 점수] #${l.id} ${l.alias} — 종합 ${_n(m.overall)}');
  for (final (key, label, _) in matchAxes) {
    final a = m.axis(key);
    if (a == null) continue;
    debugPrint('  $label ${a.score}점${a.capped ? ' (상한)' : ''} — ${a.reason}');
    for (final p in a.parts) {
      debugPrint('    ${p.label} [가중치 ${p.weight}] 값 ${p.value ?? '-'}${p.status == null ? '' : ' · ${p.status}'}${p.locked ? ' · 잠김' : ''} — ${p.note}');
    }
  }
}
