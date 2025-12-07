import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { activityAPI } from '../../services/api';
import { colors } from '../../theme/colors';
import { format } from 'date-fns';

const ACTIVITY_TYPES = [
  { value: 'location', label: 'Location', icon: 'map-marker' },
  { value: 'meet', label: 'Meeting', icon: 'account-group' },
  { value: 'note', label: 'Note', icon: 'note-text' },
  { value: 'call', label: 'Call', icon: 'phone' },
  { value: 'task_update', label: 'Task Update', icon: 'update' },
];

export default function Activities() {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newActivity, setNewActivity] = useState({
    type: 'note',
    summary: '',
    place_name: '',
    tags: [],
  });

  const loadActivities = async () => {
    try {
      const response = await activityAPI.getAll();
      if (response.data) {
        setActivities(response.data);
      }
    } catch (error) {
      console.error('Error loading activities:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, []);

  const createActivity = async () => {
    if (!newActivity.summary.trim()) return;

    try {
      await activityAPI.create(newActivity);
      setModalVisible(false);
      setNewActivity({
        type: 'note',
        summary: '',
        place_name: '',
        tags: [],
      });
      loadActivities();
    } catch (error) {
      console.error('Error creating activity:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const getActivityIcon = (type: string) => {
    const activityType = ACTIVITY_TYPES.find((t) => t.value === type);
    return activityType?.icon || 'note';
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {activities.length === 0 ? (
          <Text style={styles.emptyText}>No activities logged yet</Text>
        ) : (
          activities.map((activity) => (
            <View key={activity.entry_id} style={styles.activityCard}>
              <View style={styles.activityHeader}>
                <View style={styles.iconContainer}>
                  <MaterialCommunityIcons
                    name={getActivityIcon(activity.type) as any}
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activitySummary}>{activity.summary}</Text>
                  <View style={styles.activityMeta}>
                    <Text style={styles.metaText}>
                      {format(new Date(activity.timestamp), 'MMM dd, HH:mm')}
                    </Text>
                    {activity.place_name && (
                      <>
                        <Text style={styles.metaSeparator}>•</Text>
                        <MaterialCommunityIcons
                          name="map-marker"
                          size={12}
                          color={colors.textSecondary}
                        />
                        <Text style={styles.metaText}>{activity.place_name}</Text>
                      </>
                    )}
                  </View>
                  {activity.tags && activity.tags.length > 0 && (
                    <View style={styles.tagsContainer}>
                      {activity.tags.map((tag: string, index: number) => (
                        <View key={index} style={styles.tag}>
                          <Text style={styles.tagText}>{tag}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <MaterialCommunityIcons name="plus" size={28} color={colors.white} />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Activity</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Activity Type</Text>
            <View style={styles.typeSelector}>
              {ACTIVITY_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.typeButton,
                    newActivity.type === type.value && styles.typeButtonActive,
                  ]}
                  onPress={() => setNewActivity({ ...newActivity, type: type.value })}
                >
                  <MaterialCommunityIcons
                    name={type.icon as any}
                    size={20}
                    color={
                      newActivity.type === type.value ? colors.white : colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.typeButtonText,
                      newActivity.type === type.value && styles.typeButtonTextActive,
                    ]}
                  >
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="What happened?"
              placeholderTextColor={colors.textSecondary}
              value={newActivity.summary}
              onChangeText={(text) => setNewActivity({ ...newActivity, summary: text })}
              multiline
              numberOfLines={4}
            />

            <TextInput
              style={styles.input}
              placeholder="Place name (optional)"
              placeholderTextColor={colors.textSecondary}
              value={newActivity.place_name}
              onChangeText={(text) => setNewActivity({ ...newActivity, place_name: text })}
            />

            <TouchableOpacity style={styles.createButton} onPress={createActivity}>
              <Text style={styles.createButtonText}>Log Activity</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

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
  scrollView: {
    flex: 1,
    padding: 16,
  },
  activityCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  activityHeader: {
    flexDirection: 'row',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activitySummary: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
    marginBottom: 8,
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  metaSeparator: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  tag: {
    backgroundColor: colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 12,
    color: colors.primary,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 60,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    minHeight: 500,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  typeButtonActive: {
    backgroundColor: colors.primary,
  },
  typeButtonText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  typeButtonTextActive: {
    color: colors.white,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: colors.text,
    marginBottom: 16,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  createButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
});
