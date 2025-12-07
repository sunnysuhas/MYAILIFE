import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { attendanceAPI, timetableAPI } from '../../services/api';
import { colors } from '../../theme/colors';
import { format } from 'date-fns';

export default function Attendance() {
  const [stats, setStats] = useState<any>(null);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [statsRes, attendanceRes, timetableRes] = await Promise.all([
        attendanceAPI.getStats().catch(() => ({ data: null })),
        attendanceAPI.getAll().catch(() => ({ data: [] })),
        timetableAPI.getToday().catch(() => ({ data: [] })),
      ]);

      if (statsRes?.data) setStats(statsRes.data);
      if (attendanceRes?.data) setAttendance(attendanceRes.data);
      if (timetableRes?.data) setTimetable(timetableRes.data);
    } catch (error) {
      console.error('Error loading attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const markAttendance = async (classInfo: any, status: string) => {
    try {
      await attendanceAPI.create({
        subject_id: classInfo.subject_id,
        subject_name: classInfo.subject_name,
        period: classInfo.period,
        date: format(new Date(), 'yyyy-MM-dd'),
        status,
        method: 'manual',
      });
      loadData();
    } catch (error) {
      console.error('Error marking attendance:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Overall Attendance</Text>
        <View style={styles.percentageContainer}>
          <Text style={styles.percentage}>
            {stats?.percentage || 0}%
          </Text>
          <Text style={styles.percentageLabel}>Attendance Rate</Text>
        </View>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats?.total_classes || 0}</Text>
            <Text style={styles.statLabel}>Total Classes</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.success }]}>
              {stats?.present || 0}
            </Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.error }]}>
              {stats?.absent || 0}
            </Text>
            <Text style={styles.statLabel}>Absent</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.warning }]}>
              {stats?.late || 0}
            </Text>
            <Text style={styles.statLabel}>Late</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Classes</Text>
        {timetable.length === 0 ? (
          <Text style={styles.emptyText}>No classes today</Text>
        ) : (
          timetable.map((classInfo, index) => {
            const todayAttendance = attendance.find(
              (a) =>
                a.subject_id === classInfo.subject_id &&
                a.date === format(new Date(), 'yyyy-MM-dd')
            );

            return (
              <View key={index} style={styles.classCard}>
                <View style={styles.classHeader}>
                  <View>
                    <Text style={styles.className}>{classInfo.subject_name}</Text>
                    <Text style={styles.classTime}>
                      {classInfo.start_time} - {classInfo.end_time}
                    </Text>
                  </View>
                  {todayAttendance && (
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(todayAttendance.status) },
                      ]}
                    >
                      <Text style={styles.statusText}>{todayAttendance.status}</Text>
                    </View>
                  )}
                </View>

                {!todayAttendance && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: colors.success }]}
                      onPress={() => markAttendance(classInfo, 'present')}
                    >
                      <MaterialCommunityIcons name="check" size={18} color={colors.white} />
                      <Text style={styles.actionButtonText}>Present</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: colors.error }]}
                      onPress={() => markAttendance(classInfo, 'absent')}
                    >
                      <MaterialCommunityIcons name="close" size={18} color={colors.white} />
                      <Text style={styles.actionButtonText}>Absent</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Attendance</Text>
        {attendance.slice(0, 10).map((record) => (
          <View key={record.attendance_id} style={styles.recordCard}>
            <View style={styles.recordLeft}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: getStatusColor(record.status) },
                ]}
              />
              <View>
                <Text style={styles.recordSubject}>{record.subject_name}</Text>
                <Text style={styles.recordDate}>
                  {format(new Date(record.date), 'MMM dd, yyyy')} • Period {record.period}
                </Text>
              </View>
            </View>
            <Text style={[styles.recordStatus, { color: getStatusColor(record.status) }]}>
              {record.status}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'present':
      return colors.success;
    case 'absent':
      return colors.error;
    case 'late':
      return colors.warning;
    default:
      return colors.textSecondary;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsCard: {
    backgroundColor: colors.primary,
    margin: 16,
    borderRadius: 16,
    padding: 24,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 16,
  },
  percentageContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  percentage: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.white,
  },
  percentageLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  classCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  className: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  classTime: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
    textTransform: 'capitalize',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
  recordCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  recordLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  recordSubject: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  recordDate: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  recordStatus: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 40,
  },
});
