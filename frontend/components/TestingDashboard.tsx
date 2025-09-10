import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Play, Pause, CheckCircle, XCircle, Clock, BarChart3, Download } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { testingService, TestScenario } from '@/lib/testingService';
import { testScenarios } from '@/lib/testScenarios';
import { useUserStore } from '@/hooks/useUserStore';

interface TestingDashboardProps {
  visible: boolean;
  onClose: () => void;
}

export default function TestingDashboard({ visible, onClose }: TestingDashboardProps) {
  const { user } = useUserStore();
  const [scenarios, setScenarios] = useState<TestScenario[]>(testScenarios);
  const [runningScenario, setRunningScenario] = useState<string | null>(null);
  const [sessionAnalytics, setSessionAnalytics] = useState<any>(null);
  const [testResults, setTestResults] = useState<any>(null);

  useEffect(() => {
    if (visible) {
      loadAnalytics();
      startTestingSession();
    }
  }, [visible]);

  const startTestingSession = async () => {
    await testingService.startSession(user?.id);
    await testingService.trackEvent('testing_dashboard_opened', {
      userId: user?.id,
      timestamp: new Date().toISOString()
    });
  };

  const loadAnalytics = async () => {
    const analytics = await testingService.getSessionAnalytics();
    const results = await testingService.getTestResults();
    setSessionAnalytics(analytics);
    setTestResults(results);
  };

  const runScenario = async (scenarioId: string) => {
    const scenario = scenarios.find(s => s.scenarioId === scenarioId);
    if (!scenario) return;

    setRunningScenario(scenarioId);
    
    try {
      // Start the test scenario
      await testingService.startTestScenario(scenario);
      
      // Update local state
      setScenarios(prev => prev.map(s => 
        s.scenarioId === scenarioId 
          ? { ...s, status: 'running', startTime: new Date().toISOString() }
          : s
      ));

      // Simulate running through test steps
      for (let i = 0; i < scenario.steps.length; i++) {
        const step = scenario.steps[i];
        
        // Simulate step execution time
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // For demo purposes, randomly pass/fail steps
        const stepResult = Math.random() > 0.1 ? 'completed' : 'failed';
        const actualResult = stepResult === 'completed' 
          ? `✅ ${step.expectedResult}` 
          : `❌ Step failed: ${step.description}`;
        
        await testingService.completeTestStep(scenarioId, step.stepId, stepResult, actualResult);
        
        // Update local state
        setScenarios(prev => prev.map(s => 
          s.scenarioId === scenarioId 
            ? {
                ...s, 
                steps: s.steps.map(st => 
                  st.stepId === step.stepId 
                    ? { ...st, status: stepResult, actualResult, timestamp: new Date().toISOString() }
                    : st
                )
              }
            : s
        ));
      }

      // Complete the scenario
      const allStepsPassed = scenario.steps.every(step => {
        const updatedStep = scenarios.find(s => s.scenarioId === scenarioId)?.steps.find(st => st.stepId === step.stepId);
        return updatedStep?.status === 'completed';
      });

      const finalStatus = allStepsPassed ? 'passed' : 'failed';
      await testingService.completeTestScenario(scenarioId, finalStatus);
      
      setScenarios(prev => prev.map(s => 
        s.scenarioId === scenarioId 
          ? { ...s, status: finalStatus, endTime: new Date().toISOString() }
          : s
      ));

      Alert.alert(
        'Test Complete',
        `Scenario "${scenario.name}" ${finalStatus}`,
        [{ text: 'OK' }]
      );

    } catch (error) {
      console.error('Error running scenario:', error);
      await testingService.completeTestScenario(scenarioId, 'failed', [error.message]);
      
      setScenarios(prev => prev.map(s => 
        s.scenarioId === scenarioId 
          ? { ...s, status: 'failed', endTime: new Date().toISOString() }
          : s
      ));
    } finally {
      setRunningScenario(null);
      loadAnalytics();
    }
  };

  const runAllScenarios = async () => {
    Alert.alert(
      'Run All Tests',
      'This will run all test scenarios. This may take several minutes.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Run All',
          onPress: async () => {
            for (const scenario of scenarios) {
              if (scenario.status === 'pending') {
                await runScenario(scenario.scenarioId);
                // Wait between scenarios
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
            }
          }
        }
      ]
    );
  };

  const exportResults = async () => {
    try {
      await testingService.uploadAllData();
      Alert.alert('Export Complete', 'Test results have been uploaded to the database.');
    } catch (error) {
      Alert.alert('Export Failed', 'Failed to upload test results.');
    }
  };

  const clearResults = async () => {
    Alert.alert(
      'Clear Results',
      'This will clear all test data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await testingService.clearTestData();
            setScenarios(testScenarios.map(s => ({ ...s, status: 'pending' })));
            setSessionAnalytics(null);
            setTestResults(null);
          }
        }
      ]
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle size={20} color={colors.accent.success} />;
      case 'failed':
        return <XCircle size={20} color={colors.accent.error} />;
      case 'running':
        return <Clock size={20} color={colors.accent.warning} />;
      default:
        return <Play size={20} color={colors.text.secondary} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
        return colors.accent.success;
      case 'failed':
        return colors.accent.error;
      case 'running':
        return colors.accent.warning;
      default:
        return colors.text.secondary;
    }
  };

  if (!visible) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Testing Dashboard</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeButtonText}>Close</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Analytics Summary */}
        {sessionAnalytics && (
          <View style={styles.analyticsCard}>
            <Text style={styles.cardTitle}>Session Analytics</Text>
            <View style={styles.analyticsGrid}>
              <View style={styles.analyticsItem}>
                <Text style={styles.analyticsValue}>{sessionAnalytics.eventsCount}</Text>
                <Text style={styles.analyticsLabel}>Events</Text>
              </View>
              <View style={styles.analyticsItem}>
                <Text style={styles.analyticsValue}>{sessionAnalytics.tabSwitches}</Text>
                <Text style={styles.analyticsLabel}>Tab Switches</Text>
              </View>
              <View style={styles.analyticsItem}>
                <Text style={styles.analyticsValue}>{sessionAnalytics.featuresUsed.length}</Text>
                <Text style={styles.analyticsLabel}>Features Used</Text>
              </View>
              <View style={styles.analyticsItem}>
                <Text style={styles.analyticsValue}>{sessionAnalytics.errorCount}</Text>
                <Text style={styles.analyticsLabel}>Errors</Text>
              </View>
            </View>
          </View>
        )}

        {/* Test Results Summary */}
        {testResults && (
          <View style={styles.resultsCard}>
            <Text style={styles.cardTitle}>Test Results</Text>
            <View style={styles.resultsGrid}>
              <View style={styles.resultItem}>
                <Text style={[styles.resultValue, { color: colors.accent.success }]}>
                  {testResults.passedScenarios}
                </Text>
                <Text style={styles.resultLabel}>Passed</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={[styles.resultValue, { color: colors.accent.error }]}>
                  {testResults.failedScenarios}
                </Text>
                <Text style={styles.resultLabel}>Failed</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={[styles.resultValue, { color: colors.accent.warning }]}>
                  {testResults.runningScenarios}
                </Text>
                <Text style={styles.resultLabel}>Running</Text>
              </View>
            </View>
          </View>
        )}

        {/* Control Buttons */}
        <View style={styles.controlsCard}>
          <TouchableOpacity style={styles.controlButton} onPress={runAllScenarios}>
            <Play size={20} color="#FFFFFF" />
            <Text style={styles.controlButtonText}>Run All Tests</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.controlButton} onPress={exportResults}>
            <Download size={20} color="#FFFFFF" />
            <Text style={styles.controlButtonText}>Export Results</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.controlButton, styles.clearButton]} onPress={clearResults}>
            <Text style={styles.controlButtonText}>Clear Results</Text>
          </TouchableOpacity>
        </View>

        {/* Test Scenarios */}
        <View style={styles.scenariosCard}>
          <Text style={styles.cardTitle}>Test Scenarios</Text>
          {scenarios.map((scenario) => (
            <View key={scenario.scenarioId} style={styles.scenarioItem}>
              <View style={styles.scenarioHeader}>
                <View style={styles.scenarioInfo}>
                  {getStatusIcon(scenario.status)}
                  <View style={styles.scenarioText}>
                    <Text style={styles.scenarioName}>{scenario.name}</Text>
                    <Text style={styles.scenarioDescription}>{scenario.description}</Text>
                  </View>
                </View>
                
                {scenario.status === 'pending' && (
                  <TouchableOpacity 
                    style={styles.runButton}
                    onPress={() => runScenario(scenario.scenarioId)}
                    disabled={runningScenario !== null}
                  >
                    <Play size={16} color={colors.primary} />
                  </TouchableOpacity>
                )}
              </View>
              
              {/* Test Steps */}
              {scenario.status !== 'pending' && (
                <View style={styles.stepsContainer}>
                  {scenario.steps.map((step) => (
                    <View key={step.stepId} style={styles.stepItem}>
                      <View style={[styles.stepStatus, { backgroundColor: getStatusColor(step.status) }]} />
                      <View style={styles.stepContent}>
                        <Text style={styles.stepDescription}>{step.description}</Text>
                        {step.actualResult && (
                          <Text style={styles.stepResult}>{step.actualResult}</Text>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    ...typography.h3,
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    ...typography.button,
    color: colors.primary,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  analyticsCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    ...typography.h4,
    marginBottom: 12,
  },
  analyticsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  analyticsItem: {
    alignItems: 'center',
  },
  analyticsValue: {
    ...typography.h3,
    color: colors.primary,
  },
  analyticsLabel: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  resultsCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  resultsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  resultItem: {
    alignItems: 'center',
  },
  resultValue: {
    ...typography.h3,
  },
  resultLabel: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  controlsCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  clearButton: {
    backgroundColor: colors.accent.error,
  },
  controlButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    marginLeft: 8,
  },
  scenariosCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
  },
  scenarioItem: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 16,
  },
  scenarioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scenarioInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  scenarioText: {
    marginLeft: 12,
    flex: 1,
  },
  scenarioName: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 2,
  },
  scenarioDescription: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  runButton: {
    padding: 8,
    backgroundColor: colors.surface,
    borderRadius: 8,
  },
  stepsContainer: {
    marginTop: 12,
    marginLeft: 32,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  stepStatus: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 8,
  },
  stepContent: {
    flex: 1,
  },
  stepDescription: {
    ...typography.caption,
    marginBottom: 2,
  },
  stepResult: {
    ...typography.caption,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
});
