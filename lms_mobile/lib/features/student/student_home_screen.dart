import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/api_client.dart';
import '../../design_system/lms_tokens.dart';
import '../chat/screens/chat_groups_screen.dart';
import '../chat/chat_provider.dart';
import 'academic_results_screen.dart';
import 'student_classes_screen.dart';
import 'timetable_screen.dart';
import 'projects_screen.dart';
import 'reports_screen.dart';
import 'notifications_screen.dart';
import 'tuition_screen.dart';
import 'other_features_screen.dart';

class StudentHomeScreen extends StatefulWidget {
  const StudentHomeScreen({super.key});

  @override
  State<StudentHomeScreen> createState() => _StudentHomeScreenState();
}

class _StudentHomeScreenState extends State<StudentHomeScreen> {
  String _studentName = "Sinh viên";
  final ApiClient _apiClient = ApiClient();

  @override
  void initState() {
    super.initState();
    _fetchStudentName();
  }

  Future<void> _fetchStudentName() async {
    try {
      final response = await _apiClient.client.get('/students/me');
      if (response.data != null && response.data['full_name'] != null) {
        if (mounted) {
          setState(() {
            _studentName = response.data['full_name'];
          });
        }
      }
    } catch (e) {
      debugPrint("Error fetching student name: $e");
    }
  }

  @override
  Widget build(BuildContext context) {
    final menuItems = <_MenuItem>[
      _MenuItem("Thời khóa biểu", Icons.calendar_today_rounded, () => Navigator.push(context, MaterialPageRoute(builder: (_) => const TimetableScreen()))),
      _MenuItem("Kết quả học tập", Icons.school_rounded, () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AcademicResultsScreen()))),
      _MenuItem("Đồ án", Icons.assignment_rounded, () => Navigator.push(context, MaterialPageRoute(builder: (_) => const ProjectsScreen()))),
      _MenuItem("Thông báo", Icons.notifications_rounded, () => Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsScreen()))),
      _MenuItem("Lớp sinh viên", Icons.people_rounded, () => Navigator.push(context, MaterialPageRoute(builder: (_) => const StudentClassesScreen()))),
      _MenuItem("Biểu mẫu online", Icons.description_rounded, () => Navigator.push(context, MaterialPageRoute(builder: (_) => const ReportsScreen()))),
      _MenuItem("Học phí", Icons.monetization_on_rounded, () => Navigator.push(context, MaterialPageRoute(builder: (_) => const TuitionScreen()))),
      _MenuItem("Chat", Icons.chat_bubble_rounded, () {
        final chatProvider = context.read<ChatProvider>();
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => ChangeNotifierProvider.value(
              value: chatProvider,
              child: const ChatGroupsScreen(),
            ),
          ),
        );
      }),
      _MenuItem("Khác", Icons.more_horiz_rounded, () => Navigator.push(context, MaterialPageRoute(builder: (_) => const OtherFeaturesScreen()))),
    ];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: LMSColors.surface,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: LMSColors.border),
            boxShadow: const [
              BoxShadow(
                color: Color(0x120A2540),
                blurRadius: 12,
                offset: Offset(0, 4),
              )
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text("Xin chào", style: Theme.of(context).textTheme.bodySmall),
              const SizedBox(height: 6),
              Text(_studentName, style: Theme.of(context).textTheme.headlineSmall),
              const SizedBox(height: 8),
              Text(
                "Chúc bạn một ngày học tập hiệu quả.",
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: LMSColors.textSecondary),
              ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        Text("Danh mục", style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 12),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: menuItems.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 3,
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
            childAspectRatio: 0.92,
          ),
          itemBuilder: (BuildContext context, int index) {
            final item = menuItems[index];
            return _buildMenuItem(context, item.title, item.icon, item.onTap);
          },
        ),
      ],
    );
  }

  Widget _buildMenuItem(
    BuildContext context,
    String title,
    IconData icon,
    VoidCallback onTap,
  ) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Container(
          decoration: BoxDecoration(
            color: LMSColors.surface,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: LMSColors.border),
            boxShadow: const [
              BoxShadow(
                color: Color(0x120A2540),
                blurRadius: 10,
                offset: Offset(0, 3),
              ),
            ],
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFFEFF6FF),
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  icon,
                  color: LMSColors.primary,
                  size: 24,
                ),
              ),
              const SizedBox(height: 10),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 8),
                child: Text(
                  title,
                  textAlign: TextAlign.center,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontWeight: FontWeight.w600,
                    fontSize: 12,
                    color: LMSColors.textPrimary,
                    height: 1.2,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _MenuItem {
  const _MenuItem(this.title, this.icon, this.onTap);

  final String title;
  final IconData icon;
  final VoidCallback onTap;
}
