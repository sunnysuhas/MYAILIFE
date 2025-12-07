import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { aiAPI, taskAPI, timetableAPI } from '../../services/api';
import { colors } from '../../theme/colors';
import { format } from 'date-fns';

export default function Dashboard() {
  const [briefing, setBriefing] = useState<any>(null);
  const [todayTasks, setTodayTasks] = useState<any[]>([]);
  const [todayClasses, setTodayClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [briefingRes, tasksRes, classesRes] = await Promise.all([
        aiAPI.getMorningBriefing().catch(() => null),
        taskAPI.getAll().catch(() => ({ data: [] })),
        timetableAPI.getToday().catch(() => ({ data: [] })),
      ]);

      if (briefingRes?.data) setBriefing(briefingRes.data);
      if (tasksRes?.data) {
        const today = new Date();
        const filtered = tasksRes.data.filter((t: any) => {
          const deadline = new Date(t.deadline);
          return deadline.toDateString() === today.toDateString();
        });
        setTodayTasks(filtered);
      }
      if (classesRes?.data) setTodayClasses(classesRes.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading && !briefing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Good Morning!</Text>
        <Text style={styles.date}>{format(new Date(), 'EEEE, MMMM dd')}</Text>
      </View>

      {briefing && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="robot" size={24} color={colors.primary} />
            <Text style={styles.cardTitle}>AI Briefing</Text>
          </View>
          <Text style={styles.briefingText}>{briefing.summary}</Text>
          
          {briefing.risk_flags && briefing.risk_flags.length > 0 && (
            <View style={styles.warningBox}>
              <MaterialCommunityIcons name="alert" size={20} color={colors.warning} />
              <Text style={styles.warningText}>{briefing.risk_flags[0]}</Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="clipboard-check" size={24} color={colors.success} />
          <Text style={styles.cardTitle}>Today's Tasks</Text>
        </View>
        {todayTasks.length === 0 ? (
          <Text style={styles.emptyText}>No tasks for today</Text>
        ) : (
          todayTasks.slice(0, 3).map((task) => (
            <View key={task.task_id} style={styles.taskItem}>
              <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(task.priority) }]} />
              <View style={styles.taskContent}>
                <Text style={styles.taskTitle}>{task.title}</Text>
                <Text style={styles.taskTime}>{task.est_minutes} mins</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="calendar-clock" size={24} color={colors.secondary} />
          <Text style={styles.cardTitle}>Today's Classes</Text>
        </View>
        {todayClasses.length === 0 ? (
          <Text style={styles.emptyText}>No classes today</Text>
        ) : (
          todayClasses.map((cls, index) => (
            <View key={index} style={styles.classItem}>
              <Text style={styles.classTime}>{cls.start_time}</Text>
              <View style={styles.classDetails}>
                <Text style={styles.className}>{cls.subject_name}</Text>
                <Text style={styles.classPeriod}>Period {cls.period}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialCommunityIcons name="plus" size={24} color={colors.white} />
          <Text style={styles.actionText}>Add Task</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialCommunityIcons name="map-marker" size={24} color={colors.white} />
          <Text style={styles.actionText}>Log Activity</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return colors.error;
    case 'normal':
      return colors.warning;
    default:
      return colors.success;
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
  header: {
    padding: 24,
    paddingTop: 16,
  },
  greeting: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text,
  },
  date: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 12,
  },
  briefingText: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  warningText: {
    fontSize: 14,
    color: colors.warning,
    marginLeft: 8,
    flex: 1,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '500',
  },
  taskTime: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  classItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  classTime: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    width: 60,
  },
  classDetails: {
    flex: 1,
  },
  className: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '500',
  },
  classPeriod: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
  quickActions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  actionText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
});
