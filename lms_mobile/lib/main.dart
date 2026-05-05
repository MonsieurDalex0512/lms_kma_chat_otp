import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'features/auth/auth_provider.dart';
import 'features/auth/login_screen.dart';
import 'features/lecturer/lecturer_provider.dart';
import 'features/student/student_provider.dart';
import 'features/lecturer/lecturer_dashboard.dart';
import 'features/student/reports_screen.dart';
import 'features/student/create_report_screen.dart';
import 'features/student/report_detail_screen.dart';
import 'features/student/notifications_screen.dart';
import 'features/student/student_home_screen.dart';
import 'features/student/student_classes_screen.dart';
import 'features/student/timetable_screen.dart';
import 'features/chat/chat_provider.dart';
import 'features/chat/screens/chat_groups_screen.dart';
import 'shared/profile_screen.dart';
import 'design_system/lms_theme.dart';
import 'design_system/lms_tokens.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        ChangeNotifierProvider(create: (_) => LecturerProvider()),
        ChangeNotifierProvider(create: (_) => StudentProvider()),
        ChangeNotifierProvider(create: (_) => ChatProvider()),
      ],
      child: const MyApp(),
    ),
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    final authProvider = context.watch<AuthProvider>();

    final router = GoRouter(
      refreshListenable: authProvider,
      redirect: (context, state) {
        final loggedIn = authProvider.status == AuthStatus.authenticated;
        final isLoggingIn = state.uri.toString() == '/login';

        if (!loggedIn) return '/login';
        
        if (loggedIn && (isLoggingIn || state.uri.toString() == '/')) {
          if (authProvider.role == UserRole.lecturer) return '/lecturer';
          if (authProvider.role == UserRole.student) return '/app';
        }
        
        return null;
      },
      routes: [
        GoRoute(
          path: '/login',
          builder: (context, state) => const LoginScreen(),
        ),
        GoRoute(
          path: '/app',
          builder: (context, state) => const LMSMobileShell(),
        ),
        GoRoute(
          path: '/lecturer',
          builder: (context, state) => const LecturerDashboard(),
        ),
        GoRoute(
          path: '/reports',
          builder: (context, state) => const ReportsScreen(),
        ),
        GoRoute(
          path: '/create-report',
          builder: (context, state) => const CreateReportScreen(),
        ),
        GoRoute(
          path: '/report-detail',
          builder: (context, state) {
            final reportId = state.extra as int;
            return ReportDetailScreen(reportId: reportId);
          },
        ),
        GoRoute(
          path: '/notifications',
          builder: (context, state) => const NotificationsScreen(),
        ),
        GoRoute(
          path: '/profile',
          builder: (context, state) => const ProfileScreen(),
        ),
        GoRoute(
          path: '/chat-groups',
          builder: (context, state) => const ChatGroupsScreen(),
        ),
      ],
    );

    return MaterialApp.router(
      title: 'LMS Mobile',
      theme: LMSTheme.lightTheme.copyWith(
        textTheme: GoogleFonts.interTextTheme(
          LMSTheme.lightTheme.textTheme,
        ),
      ),
      routerConfig: router,
    );
  }
}

class LMSMobileShell extends StatefulWidget {
  const LMSMobileShell({super.key});

  @override
  State<LMSMobileShell> createState() => _LMSMobileShellState();
}

class _LMSMobileShellState extends State<LMSMobileShell> {
  int _currentIndex = 0;

  static const List<String> _titles = <String>[
    'Home',
    'Courses',
    'Schedule',
    'Profile',
  ];

  final List<Widget> _screens = const <Widget>[
    StudentHomeScreen(),
    StudentClassesScreen(embedded: true),
    TimetableScreen(embedded: true),
    ProfileScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    final authProvider = context.read<AuthProvider>();

    return Scaffold(
      appBar: AppBar(
        title: Text(_titles[_currentIndex]),
        backgroundColor: LMSColors.background,
        foregroundColor: LMSColors.textPrimary,
        elevation: 0,
        actions: <Widget>[
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Logout',
            onPressed: () => authProvider.logout(),
          ),
        ],
      ),
      body: IndexedStack(
        index: _currentIndex,
        children: _screens,
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (int index) {
          setState(() {
            _currentIndex = index;
          });
        },
        items: const <BottomNavigationBarItem>[
          BottomNavigationBarItem(
            icon: Icon(Icons.home_outlined),
            activeIcon: Icon(Icons.home),
            label: 'Home',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.menu_book_outlined),
            activeIcon: Icon(Icons.menu_book),
            label: 'Courses',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.calendar_today_outlined),
            activeIcon: Icon(Icons.calendar_today),
            label: 'Schedule',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.person_outline),
            activeIcon: Icon(Icons.person),
            label: 'Profile',
          ),
        ],
      ),
    );
  }
}
