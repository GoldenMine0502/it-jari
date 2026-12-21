// 요금·표시 규칙이 웹(shared/domain.ts)과 같은 결과인지, 서버가 보낸 추천 점수를 제대로 읽는지
import 'package:flutter_test/flutter_test.dart';
import 'package:itjari/core/domain.dart';
import 'package:itjari/core/match.dart';
import 'package:itjari/core/models.dart';

Listing listing(Map<String, dynamic> over) => Listing.fromJson({
      'id': 1,
      'alias': '가게',
      'category': 'food',
      'convertibleTo': ['food'],
      'years': 10,
      'area': '강화읍',
      'areaDetail': '',
      'revenueBand': '1억~1억 5천만 원',
      'modes': ['keep'],
      'transferMin': 1500,
      'transferMax': 2500,
      'handoverWhen': '1y',
      'ownerNote': '',
      'reason': '',
      'assets': {},
      'allowedUse': '',
      'place': null,
      'verification': {},
      'status': 'active',
      'featured': false,
      ...over,
    });

void main() {
  test('중개료: 양도대금 × 3%, 쪽마다, 최소 30만 원, 천 원 반올림', () {
    final fees = brokerageFees(2000);
    expect(fees.map((f) => f.payer).toSet(), {'owner', 'seeker'});
    expect(fees.every((f) => f.amountWon == 600000), isTrue);
    expect(brokerageFees(100).first.amountWon, 300000);
    expect(brokerageFees(3333).first.amountWon, 1000000);
  });

  test('금액 표시', () {
    expect(formatManwon(30), '30만 원');
    expect(formatManwon(3000), '3,000만 원');
    expect(formatManwon(12400), '1억 2,400만 원');
    expect(formatManwon(20000), '2억 원');
    expect(formatWon(30000), '3만 원');
    expect(formatWon(125000), '12만 5,000원');
    expect(formatWon(900), '900원');
  });

  test('정보 공개 이후 단계만', () {
    expect(stageAtLeast('inquiry', 'disclosed'), isFalse);
    expect(stageAtLeast('trial', 'disclosed'), isTrue);
    expect(stageAtLeast('cancelled', 'disclosed'), isFalse);
    expect(stageAtLeast(null, 'disclosed'), isFalse);
  });

  test('비밀번호 규칙', () {
    expect(passwordOk('pass1234'), isTrue);
    expect(passwordOk('password'), isFalse);
    expect(passwordOk('12345678'), isFalse);
    expect(passwordOk('a1'), isFalse);
  });

  test('조건을 주소 뒤에 붙여요', () {
    const p = Preferences(category: 'cafe', mode: 'change', budget: 'mid', residence: 'moving');
    expect(prefsQuery(p), '?category=cafe&mode=change&budget=mid&residence=moving');
    expect(prefsQuery(null), '');
  });

  test('서버가 보낸 점수를 그대로 읽어요', () {
    final l = listing({
      'match': {
        'fit': {
          'score': 91,
          'capped': false,
          'reason': '카페·디저트로 바꿔 잇기가 가능한 자리예요',
          'parts': [
            {'key': 'category', 'label': '업종', 'weight': 35, 'value': 0.75, 'status': 'verified', 'locked': false, 'note': ''},
          ],
        },
        'viability': {
          'score': 84,
          'capped': false,
          'reason': '32년째 하고 있는 가게예요',
          'parts': [
            {'key': 'trend', 'label': '매출 추세', 'weight': 15, 'value': null, 'status': null, 'locked': true, 'note': '사장님이 정보를 공개하면 계산해요'},
          ],
        },
        'feasibility': {'score': 87, 'capped': false, 'reason': '', 'parts': []},
        'overall': 88,
      },
    });
    final m = l.match!;
    expect(m.fit!.score, 91);
    expect(m.fit!.parts.single.value, 0.75);
    expect(m.axis('viability')!.parts.single.locked, isTrue);
    expect(m.axis('viability')!.parts.single.value, isNull);
    expect(m.overall, 88);
  });

  test('조건 없이 받은 목록에는 맞는 정도가 없어요', () {
    final l = listing({
      'match': {
        'fit': null,
        'viability': {'score': 72, 'capped': false, 'reason': '', 'parts': []},
        'feasibility': {'score': 70, 'capped': false, 'reason': '', 'parts': []},
        'overall': null,
      },
    });
    expect(l.match!.fit, isNull);
    expect(l.match!.overall, isNull);
    expect(listing({}).match, isNull); // 내 매물·관리자 목록에는 점수가 없어요
  });
}
