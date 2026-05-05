import 'package:flutter/material.dart';
import '../../design_system/components/lms_card.dart';

class AppCard extends StatelessWidget {
  const AppCard({
    super.key,
    required this.child,
    this.padding,
    this.onTap,
  });

  final Widget child;
  final EdgeInsetsGeometry? padding;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return LMSCard(
      onTap: onTap,
      padding: padding ?? const EdgeInsets.all(16),
      child: child,
    );
  }
}
