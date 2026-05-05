import 'package:flutter/material.dart';
import 'lms_tokens.dart';

class LMSTheme {
  LMSTheme._();

  static ThemeData get lightTheme {
    final base = ThemeData(
      useMaterial3: true,
      fontFamily: LMSTypography.fontFamily,
      scaffoldBackgroundColor: LMSColors.background,
      colorScheme: const ColorScheme.light(
        primary: LMSColors.primary,
        secondary: LMSColors.secondary,
        surface: LMSColors.surface,
        error: LMSColors.danger,
      ),
    );

    return base.copyWith(
      appBarTheme: const AppBarTheme(
        centerTitle: false,
        elevation: 0,
        backgroundColor: LMSColors.background,
        surfaceTintColor: Colors.transparent,
        foregroundColor: LMSColors.textPrimary,
        titleTextStyle: TextStyle(
          fontFamily: LMSTypography.fontFamily,
          fontSize: 21,
          fontWeight: FontWeight.w600,
          color: LMSColors.textPrimary,
          letterSpacing: -0.2,
        ),
      ),
      textTheme: const TextTheme(
        displaySmall: LMSTypography.h1,
        headlineMedium: LMSTypography.h2,
        headlineSmall: LMSTypography.h3,
        titleLarge: LMSTypography.title,
        bodyLarge: LMSTypography.body,
        bodyMedium: LMSTypography.body,
        labelLarge: LMSTypography.bodyStrong,
        bodySmall: LMSTypography.caption,
        labelSmall: LMSTypography.label,
      ),
      cardTheme: CardThemeData(
        color: LMSColors.surface,
        elevation: 0,
        shadowColor: Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(LMSRadius.lg),
          side: const BorderSide(color: LMSColors.divider),
        ),
        margin: const EdgeInsets.all(LMSSpacing.xs),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: LMSColors.surfaceMuted,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: LMSSpacing.md,
          vertical: LMSSpacing.sm,
        ),
        hintStyle: LMSTypography.body.copyWith(color: LMSColors.textTertiary),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(LMSRadius.md),
          borderSide: const BorderSide(color: LMSColors.border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(LMSRadius.md),
          borderSide: const BorderSide(color: LMSColors.border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(LMSRadius.md),
          borderSide: const BorderSide(color: LMSColors.primary, width: 1.4),
        ),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: LMSColors.background,
        selectedItemColor: LMSColors.primary,
        unselectedItemColor: LMSColors.textTertiary,
        type: BottomNavigationBarType.fixed,
        elevation: 0,
        selectedLabelStyle: TextStyle(
          fontFamily: LMSTypography.fontFamily,
          fontWeight: FontWeight.w600,
          fontSize: 12,
        ),
        unselectedLabelStyle: TextStyle(
          fontFamily: LMSTypography.fontFamily,
          fontWeight: FontWeight.w500,
          fontSize: 12,
        ),
      ),
      dividerTheme: const DividerThemeData(
        color: LMSColors.divider,
        thickness: 1,
        space: 1,
      ),
    );
  }
}
