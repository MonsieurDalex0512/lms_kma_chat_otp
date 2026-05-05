import 'package:flutter/material.dart';
import '../../design_system/components/lms_button.dart';

class AppButton extends StatelessWidget {
  const AppButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.loading = false,
    this.variant = LMSButtonVariant.primary,
  });

  final String label;
  final VoidCallback? onPressed;
  final Widget? icon;
  final bool loading;
  final LMSButtonVariant variant;

  @override
  Widget build(BuildContext context) {
    return LMSButton(
      label: label,
      onPressed: onPressed,
      icon: icon,
      loading: loading,
      variant: variant,
    );
  }
}
