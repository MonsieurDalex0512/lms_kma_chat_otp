import 'package:flutter/material.dart';
import '../lms_tokens.dart';

enum LMSButtonVariant { primary, secondary, ghost, danger }
enum LMSButtonSize { md, lg }

class LMSButton extends StatelessWidget {
  const LMSButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = LMSButtonVariant.primary,
    this.size = LMSButtonSize.md,
    this.icon,
    this.loading = false,
    this.fullWidth = true,
  });

  final String label;
  final VoidCallback? onPressed;
  final LMSButtonVariant variant;
  final LMSButtonSize size;
  final Widget? icon;
  final bool loading;
  final bool fullWidth;

  @override
  Widget build(BuildContext context) {
    final bool enabled = onPressed != null && !loading;
    final (Color bg, Color fg, BorderSide side) = _resolveColors();
    final double height = size == LMSButtonSize.lg ? 50 : 42;

    final child = SizedBox(
      width: fullWidth ? double.infinity : null,
      height: height,
      child: ElevatedButton(
        onPressed: enabled ? onPressed : null,
        style: ElevatedButton.styleFrom(
          elevation: 0,
          backgroundColor: bg,
          foregroundColor: fg,
          disabledBackgroundColor: LMSColors.surfaceMuted,
          disabledForegroundColor: LMSColors.textTertiary,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(LMSRadius.md),
            side: side,
          ),
          padding: const EdgeInsets.symmetric(horizontal: LMSSpacing.lg),
        ),
        child: Row(
          mainAxisSize: fullWidth ? MainAxisSize.max : MainAxisSize.min,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            if (loading) ...[
              SizedBox(
                width: 16,
                height: 16,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  valueColor: AlwaysStoppedAnimation<Color>(fg),
                ),
              ),
              const SizedBox(width: LMSSpacing.xs),
            ] else if (icon != null) ...[
              icon!,
              const SizedBox(width: LMSSpacing.xs),
            ],
            Text(label, style: LMSTypography.bodyStrong.copyWith(color: fg, letterSpacing: 0.1)),
          ],
        ),
      ),
    );

    return Semantics(
      button: true,
      enabled: enabled,
      label: label,
      child: child,
    );
  }

  (Color, Color, BorderSide) _resolveColors() {
    switch (variant) {
      case LMSButtonVariant.secondary:
        return (
          LMSColors.surface,
          LMSColors.primary,
          const BorderSide(color: LMSColors.divider),
        );
      case LMSButtonVariant.ghost:
        return (
          Colors.transparent,
          LMSColors.primary,
          const BorderSide(color: Colors.transparent),
        );
      case LMSButtonVariant.danger:
        return (
          LMSColors.danger,
          LMSColors.onPrimary,
          const BorderSide(color: LMSColors.danger),
        );
      case LMSButtonVariant.primary:
        return (
          LMSColors.primary,
          LMSColors.onPrimary,
          const BorderSide(color: LMSColors.primary),
        );
    }
  }
}
