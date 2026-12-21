// 화면 흐름 — 가짜 서버(MockClient)로 홈 → 조건 고르기 → 가게 찾기 → 로그인 → 탭이 청년용으로 바뀌는지
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:itjari/core/api.dart';
import 'package:itjari/core/session.dart';
import 'package:itjari/main.dart';
import 'package:shared_preferences/shared_preferences.dart';

http.Response j(int status, Object body) => http.Response.bytes(utf8.encode(jsonEncode(body)), status, headers: {'content-type': 'application/json'});

final listingJson = {
  'id': 7,
  'alias': '강화읍 떡집 A',
  'category': 'food',
  'convertibleTo': ['food', 'cafe'],
  'years': 32,
  'area': '강화읍',
  'areaDetail': '풍물시장 근처',
  'revenueBand': '1억~1억 5천만 원',
  'modes': ['keep', 'change'],
  'transferMin': 1500,
  'transferMax': 2500,
  'handoverWhen': '1y',
  'ownerNote': '단골을 잘 부탁해요',
  'reason': '손목이 안 좋아졌어요',
  'assets': {'place': '12평', 'regulars': '', 'equipment': '', 'knowhow': ''},
  'allowedUse': '',
  'place': null,
  'verification': {'reason': 'stated', 'assets': 'stated', 'allowedUse': 'stated', 'revenue': 'stated', 'rent': 'stated', 'landlord': 'stated'},
  'status': 'active',
  'featured': false,
};

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  testWidgets('홈 → 조건 고르기 → 가게 찾기 → 로그인 → 청년 탭', (tester) async {
    final user = {'id': 3, 'email': 'seeker@itjari.test', 'name': '예시 청년', 'role': 'seeker', 'phone': null};
    final client = MockClient((req) async {
      final path = req.url.path;
      final authed = req.headers['Authorization'] == 'Bearer A';
      if (path.endsWith('/me')) return j(200, {'user': authed ? user : null, 'unread': authed ? 2 : 0});
      if (path.endsWith('/listings')) return j(200, {'listings': [listingJson]});
      if (path.endsWith('/me/preferences')) return j(200, {'preferences': null});
      if (path.endsWith('/auth/login')) {
        final b = jsonDecode(req.body);
        if (b['password'] != 'itjari1234') return j(401, {'error': 'bad_credentials', 'message': '이메일이나 비밀번호가 맞지 않아요.'});
        return j(200, {'user': user, 'accessToken': 'A', 'refreshToken': 'R', 'expiresIn': 3600});
      }
      if (path.endsWith('/conversations')) return j(200, {'conversations': []});
      if (path.endsWith('/track')) return j(200, {'ok': true});
      return j(404, {'error': 'not_found', 'message': '없는 주소예요.'});
    });
    final session = Session(Api(base: 'http://t/api', client: client, store: MemoryTokenStore()), realtimeEnabled: false);
    await session.init();
    // 조건 네 개가 한 화면에 다 보이도록 긴 화면으로
    tester.view.physicalSize = const Size(1080, 4200);
    tester.view.devicePixelRatio = 2;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(ItjariApp(session: session));
    await tester.pumpAndSettle();

    expect(find.text('잇-자리'), findsOneWidget);
    expect(find.text('가게를 이어받고 싶어요'), findsOneWidget);

    // 아래 탭 '가게 찾기' — 아직 조건을 안 골랐으면 조건 고르기부터. 고르지 않고 돌아오면 홈 그대로
    await tester.tap(find.text('가게 찾기'));
    await tester.pumpAndSettle();
    expect(find.text('내 조건 알려 주기'), findsOneWidget);
    await tester.tap(find.byType(BackButton));
    await tester.pumpAndSettle();
    expect(find.text('가게를 이어받고 싶어요'), findsOneWidget);
    expect(find.text('강화읍 떡집 A'), findsNothing);

    // 홈에서 들어오면 조건 고르기부터 — 아무것도 고르지 않은 상태
    await tester.tap(find.text('가게를 이어받고 싶어요'));
    await tester.pumpAndSettle();
    expect(find.text('내 조건 알려 주기'), findsOneWidget);
    expect(find.text('4개만 더 골라 주세요'), findsOneWidget);

    for (final choice in ['카페·디저트', '바꿔 잇기', '1,000만~3,000만 원', '이사할 생각이에요']) {
      await tester.tap(find.text(choice));
      await tester.pump();
    }
    await tester.tap(find.text('맞는 가게 보기'));
    await tester.pumpAndSettle();

    // 고르고 나면 '가게 찾기' 탭 — 방금 고른 조건으로 다시 불러온 목록
    expect(find.text('강화읍 떡집 A'), findsOneWidget);
    expect(find.text('조건 바꾸기'), findsOneWidget);
    expect(find.text('내 조건을 알려 주세요'), findsNothing);

    // 조건을 고른 뒤에는 탭이 바로 목록으로 가요
    await tester.tap(find.text('홈'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('가게 찾기'));
    await tester.pumpAndSettle();
    expect(find.text('내 조건 알려 주기'), findsNothing);
    expect(find.text('강화읍 떡집 A'), findsOneWidget);

    // 아래 탭 '로그인'
    await tester.tap(find.text('로그인').last);
    await tester.pumpAndSettle();
    await tester.enterText(find.byKey(const Key('login-email')), 'seeker@itjari.test');
    await tester.enterText(find.byKey(const Key('login-password')), 'wrong');
    await tester.tap(find.byKey(const Key('login-submit')));
    await tester.pumpAndSettle();
    expect(find.text('이메일이나 비밀번호가 맞지 않아요.'), findsOneWidget);

    await tester.enterText(find.byKey(const Key('login-password')), 'itjari1234');
    await tester.tap(find.byKey(const Key('login-submit')));
    await tester.pumpAndSettle();

    // 청년 탭: 홈 / 가게 찾기 / 대화(안 읽음 2) / 내 정보
    expect(find.text('대화'), findsWidgets);
    expect(find.text('내 정보'), findsOneWidget);
    expect(find.descendant(of: find.byType(Badge), matching: find.text('2')), findsOneWidget);
    expect(find.text('예시 청년 님 · 청년'), findsOneWidget);
  });
}
