import 'package:flutter/material.dart';
import '../lms_tokens.dart';

class LMSListItem extends StatelessWidget {
  const LMSListItem({
    super.key,
    required this.title,
    this.subtitle,
    this.leading,
    this.trailing,
    this.onTap,
  });

  final String title;
  final String? subtitle;
  final Widget? leading;
  final Widget? trailing;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: onTap != null,
      label: title,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(LMSRadius.md),
        child: Container(
          padding: const EdgeInsets.symmetric(
            horizontal: LMSSpacing.md,
            vertical: LMSSpacing.sm,
          ),
          decoration: BoxDecoration(
            color: LMSColors.surface,
            borderRadius: BorderRadius.circular(LMSRadius.md),
            border: Border.all(color: LMSColors.divider),
          ),
          child: Row(
            children: [
              if (leading != null) ...[
                leading!,
                const SizedBox(width: LMSSpacing.sm),
              ],
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: LMSTypography.bodyStrong),
                    if (subtitle != null) ...[
                      const SizedBox(height: LMSSpacing.xxs),
                      Text(subtitle!, style: LMSTypography.caption),
                    ],
                  ],
                ),
              ),
              if (trailing != null) ...[
                const SizedBox(width: LMSSpacing.xs),
                trailing!,
              ],
            ],
          ),
        ),
      ),
    );
  }
}
