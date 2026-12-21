// 아래 탭 — 역할에 따라 칸이 달라요 (웹 TabBar 와 같음)
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../core/session.dart';
import '../ui/theme.dart';
import '../ui/widgets.dart';
import 'admin.dart';
import 'auth.dart';
import 'chats.dart';
import 'home.dart';
import 'match.dart';
import 'my.dart';
import 'owner.dart';
import 'shops.dart';

class Shell extends StatefulWidget {
  const Shell({super.key});
  @override
  State<Shell> createState() => _ShellState();
}

class _Tab {
  final String label;
  final IconData icon;
  final Widget page;
  final int badge;
  const _Tab(this.label, this.icon, this.page, [this.badge = 0]);
}

class _ShellState extends State<Shell> {
  int index = 0;
  String? lastRole = '';

  void go(int i) => setState(() => index = i);

  /// 탭 고르기. '가게 찾기'는 아직 조건을 고르지 않았으면 조건 고르기부터 (웹과 같아요).
  /// 관리자는 조건이 없으니 그냥 목록. 고르지 않고 돌아오면 지금 탭 그대로.
  Future<void> select(int i, String label) async {
    final s = context.read<Session>();
    if (label == shopsLabel && !s.isAdmin && await s.loadPreferences() == null) {
      if (!mounted) return;
      if (await push<bool>(context, const MatchScreen()) != true) return;
    }
    if (mounted) go(i);
  }

  static const shopsLabel = '가게 찾기';
  List<_Tab> tabs = const [];

  @override
  Widget build(BuildContext context) {
    final s = context.watch<Session>();
    if (!s.ready) return const Scaffold(body: Center(child: CircularProgressIndicator(color: C.brand)));

    final role = s.user?.role;
    if (role != lastRole) {
      lastRole = role;
      index = 0; // 로그인·로그아웃하면 홈으로
    }

    // 조건이 바뀌면 키가 달라져서 목록 화면이 새로 만들어지고, 서버에서 다시 받아 와요.
    final shops = ShopsScreen(key: ValueKey('shops-${s.prefsVersion}'));
    tabs = <_Tab>[_Tab('홈', Icons.home_outlined, HomeScreen(onTab: (i) => select(i, tabs[i].label)))];
    if (s.user == null) {
      tabs.addAll([_Tab(shopsLabel, Icons.search, shops), const _Tab('로그인', Icons.person_outline, LoginScreen(embedded: true))]);
    } else {
      tabs.add(s.isOwner ? const _Tab('내 가게', Icons.storefront_outlined, OwnerListingsScreen()) : _Tab(shopsLabel, Icons.search, shops));
      tabs.add(s.isAdmin ? const _Tab('관리', Icons.verified_user_outlined, AdminScreen()) : _Tab('대화', Icons.chat_bubble_outline, const ChatsScreen(), s.unread));
      tabs.add(const _Tab('내 정보', Icons.person_outline, MyScreen()));
    }
    if (index >= tabs.length) index = 0;

    return Scaffold(
      body: IndexedStack(index: index, children: [for (final t in tabs) t.page]),
      bottomNavigationBar: NavigationBar(
        selectedIndex: index,
        onDestinationSelected: (i) => select(i, tabs[i].label),
        height: 64,
        destinations: [
          for (final t in tabs)
            NavigationDestination(
              icon: Badge(isLabelVisible: t.badge > 0, label: Text('${t.badge > 99 ? '99+' : t.badge}'), backgroundColor: C.accent, child: Icon(t.icon)),
              label: t.label,
            ),
        ],
      ),
    );
  }
}
