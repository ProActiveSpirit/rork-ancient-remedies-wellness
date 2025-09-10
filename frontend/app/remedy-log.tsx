import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  FlatList, 
  SafeAreaView 
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Plus, Calendar, Clock, Star, ArrowLeft } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import Card from '@/components/Card';
import TabBar from '@/components/TabBar';
import { useRemedyLogStore } from '@/hooks/useRemedyLogStore';
import { RemedyLog, RemedyReminder } from '@/types';

type LogTab = 'logs' | 'reminders';

export default function RemedyLogScreen() {
  const router = useRouter();
  const { logs, reminders, toggleReminderActive } = useRemedyLogStore();
  const [activeTab, setActiveTab] = useState<LogTab>('logs');

  const tabs = [
    { key: 'logs', title: 'Remedy Log', icon: <Calendar size={16} color={activeTab === 'logs' ? colors.primary : colors.text.secondary} /> },
    { key: 'reminders', title: 'Reminders', icon: <Clock size={16} color={activeTab === 'reminders' ? colors.primary : colors.text.secondary} /> },
  ];

  const handleTabPress = (tabKey: string) => {
    setActiveTab(tabKey as LogTab);
  };

  const handleAddLog = () => {
    router.push('/remedy-log/add');
  };

  const handleAddReminder = () => {
    router.push('/remedy-log/add-reminder');
  };

  const handleToggleReminder = (id: string) => {
    toggleReminderActive(id);
  };

  const renderLogItem = ({ item }: { item: RemedyLog }) => (
    <Card style={styles.logCard}>
      <View style={styles.logHeader}>
        <Text style={styles.logType}>{item.remedyType}</Text>
        <Text style={styles.logDate}>{new Date(item.date).toLocaleDateString()}</Text>
      </View>
      <Text style={styles.logName}>{item.remedyId}</Text>
      <View style={styles.ratingContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star}
            size={16}
            color={star <= item.rating ? colors.secondary : colors.border}
            fill={star <= item.rating ? colors.secondary : 'none'}
          />
        ))}
        <Text style={styles.effectivenessText}>{item.effectiveness}</Text>
      </View>
      {item.notes && (
        <Text style={styles.logNotes} numberOfLines={2}>
          {item.notes}
        </Text>
      )}
      {item.symptoms.length > 0 && (
        <View style={styles.symptomsContainer}>
          {item.symptoms.map((symptom, index) => (
            <View key={index} style={styles.symptomTag}>
              <Text style={styles.symptomText}>{symptom}</Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  );

  const renderReminderItem = ({ item }: { item: RemedyReminder }) => (
    <Card style={styles.reminderCard}>
      <View style={styles.reminderHeader}>
        <Text style={styles.reminderType}>{item.remedyType}</Text>
        <TouchableOpacity
          style={[
            styles.reminderToggle,
            item.isActive ? styles.reminderToggleActive : styles.reminderToggleInactive,
          ]}
          onPress={() => handleToggleReminder(item.id)}
        >
          <Text style={styles.reminderToggleText}>
            {item.isActive ? 'Active' : 'Inactive'}
          </Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.reminderName}>{item.remedyName}</Text>
      <View style={styles.reminderDetails}>
        <View style={styles.reminderDetailItem}>
          <Clock size={16} color={colors.text.secondary} />
          <Text style={styles.reminderDetailText}>{item.time}</Text>
        </View>
        <View style={styles.reminderDetailItem}>
          <Calendar size={16} color={colors.text.secondary} />
          <Text style={styles.reminderDetailText}>{item.frequency}</Text>
        </View>
      </View>
    </Card>
  );

  const renderEmptyLogs = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No Remedy Logs Yet</Text>
      <Text style={styles.emptyText}>
        Start tracking the remedies you've tried and how they made you feel.
      </Text>
      <TouchableOpacity 
        style={styles.emptyButton}
        onPress={handleAddLog}
      >
        <Plus size={20} color="#FFFFFF" />
        <Text style={styles.emptyButtonText}>Add First Log</Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmptyReminders = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No Reminders Set</Text>
      <Text style={styles.emptyText}>
        Set reminders for remedies you want to take regularly.
      </Text>
      <TouchableOpacity 
        style={styles.emptyButton}
        onPress={handleAddReminder}
      >
        <Plus size={20} color="#FFFFFF" />
        <Text style={styles.emptyButtonText}>Add First Reminder</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Remedy Log',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.text.primary} />
            </TouchableOpacity>
          ),
        }} 
      />

      <View style={styles.header}>
        <TabBar 
          tabs={tabs} 
          activeTab={activeTab} 
          onTabPress={handleTabPress} 
        />
      </View>

      <View style={styles.content}>
        {activeTab === 'logs' && (
          <>
            <FlatList
              data={logs}
              renderItem={renderLogItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContainer}
              ListEmptyComponent={renderEmptyLogs}
            />
            {logs.length > 0 && (
              <View style={styles.floatingButtonContainer}>
                <TouchableOpacity 
                  style={styles.floatingButton}
                  onPress={handleAddLog}
                >
                  <Plus size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {activeTab === 'reminders' && (
          <>
            <FlatList
              data={reminders}
              renderItem={renderReminderItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContainer}
              ListEmptyComponent={renderEmptyReminders}
            />
            {reminders.length > 0 && (
              <View style={styles.floatingButtonContainer}>
                <TouchableOpacity 
                  style={styles.floatingButton}
                  onPress={handleAddReminder}
                >
                  <Plus size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  content: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  logCard: {
    marginBottom: 16,
    padding: 16,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  logType: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  logDate: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  logName: {
    ...typography.h4,
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  effectivenessText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginLeft: 8,
    textTransform: 'capitalize',
  },
  logNotes: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 12,
  },
  symptomsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  symptomTag: {
    backgroundColor: `${colors.primary}15`,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  symptomText: {
    ...typography.caption,
    color: colors.primary,
  },
  reminderCard: {
    marginBottom: 16,
    padding: 16,
  },
  reminderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  reminderType: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  reminderToggle: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  reminderToggleActive: {
    backgroundColor: `${colors.accent.success}20`,
  },
  reminderToggleInactive: {
    backgroundColor: `${colors.text.light}20`,
  },
  reminderToggleText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.accent.success,
  },
  reminderName: {
    ...typography.h4,
    marginBottom: 12,
  },
  reminderDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  reminderDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderDetailText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    minHeight: 400,
  },
  emptyTitle: {
    ...typography.h3,
    marginBottom: 8,
  },
  emptyText: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  emptyButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    marginLeft: 8,
  },
  floatingButtonContainer: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  floatingButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
});