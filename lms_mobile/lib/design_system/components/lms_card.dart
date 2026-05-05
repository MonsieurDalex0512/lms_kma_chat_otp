import 'package:flutter/material.dart';
import '../lms_tokens.dart';

class LMSCard extends StatelessWidget {
  const LMSCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(LMSSpacing.md),
    this.onTap,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final content = Container(
      decoration: BoxDecoration(
        color: LMSColors.surface,
        borderRadius: BorderRadius.circular(LMSRadius.lg),
        border: Border.all(color: LMSColors.divider),
        boxShadow: LMSElevation.level1,
      ),
      child: Padding(
        padding: padding,
        child: child,
      ),
    );

    if (onTap == null) return content;
    return InkWell(
      borderRadius: BorderRadius.circular(LMSRadius.lg),
      onTap: onTap,
      child: content,
    );
  }
}
