import 'package:flutter/material.dart';
import '../lms_tokens.dart';

class LMSShellDestination {
  const LMSShellDestination({
    required this.label,
    required this.icon,
    required this.page,
  });

  final String label;
  final IconData icon;
  final Widget page;
}

class LMSShell extends StatelessWidget {
  const LMSShell({
    super.key,
    required this.title,
    required this.destinations,
    required this.currentIndex,
    required this.onDestinationSelected,
    this.actions = const [],
  });

  final String title;
  final List<LMSShellDestination> destinations;
  final int currentIndex;
  final ValueChanged<int> onDestinationSelected;
  final List<Widget> actions;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(title),
        actions: actions,
      ),
      body: SafeArea(
        child: IndexedStack(
          index: currentIndex,
          children: destinations.map((d) => d.page).toList(),
        ),
      ),
      bottomNavigationBar: DecoratedBox(
        decoration: const BoxDecoration(
          color: LMSColors.surface,
          border: Border(top: BorderSide(color: LMSColors.border)),
        ),
        child: BottomNavigationBar(
          currentIndex: currentIndex,
          onTap: onDestinationSelected,
          items: destinations
              .map(
                (d) => BottomNavigationBarItem(
                  icon: Icon(d.icon),
                  label: d.label,
                ),
              )
              .toList(),
        ),
      ),
    );
  }
}
