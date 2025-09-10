import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

export interface TestEvent {
  id: string;
  userId?: string;
  eventType: string;
  eventData: any;
  timestamp: string;
  sessionId: string;
  tabName?: string;
  screenName?: string;
  userAgent?: string;
  appVersion?: string;
}

export interface UserSession {
  sessionId: string;
  userId?: string;
  startTime: string;
  endTime?: string;
  events: TestEvent[];
  tabSwitches: number;
  totalTimeSpent: number;
  featuresUsed: string[];
}

export interface TestScenario {
  scenarioId: string;
  name: string;
  description: string;
  steps: TestStep[];
  expectedResults: string[];
  actualResults?: string[];
  status: 'pending' | 'running' | 'passed' | 'failed';
  startTime?: string;
  endTime?: string;
  errors?: string[];
}

export interface TestStep {
  stepId: string;
  description: string;
  action: string;
  expectedResult: string;
  actualResult?: string;
  status: 'pending' | 'completed' | 'failed';
  timestamp?: string;
  screenshot?: string;
}

class TestingService {
  private currentSession: UserSession | null = null;
  private events: TestEvent[] = [];
  private scenarios: TestScenario[] = [];

  // Session Management
  async startSession(userId?: string): Promise<string> {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    this.currentSession = {
      sessionId,
      userId,
      startTime: new Date().toISOString(),
      events: [],
      tabSwitches: 0,
      totalTimeSpent: 0,
      featuresUsed: []
    };

    await this.saveSessionToStorage();
    return sessionId;
  }

  async endSession(): Promise<void> {
    if (this.currentSession) {
      this.currentSession.endTime = new Date().toISOString();
      this.currentSession.totalTimeSpent = 
        new Date(this.currentSession.endTime).getTime() - 
        new Date(this.currentSession.startTime).getTime();
      
      await this.saveSessionToStorage();
      await this.uploadSessionData();
      this.currentSession = null;
    }
  }

  // Event Tracking
  async trackEvent(eventType: string, eventData: any, tabName?: string, screenName?: string): Promise<void> {
    const event: TestEvent = {
      id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: this.currentSession?.userId,
      eventType,
      eventData,
      timestamp: new Date().toISOString(),
      sessionId: this.currentSession?.sessionId || 'no_session',
      tabName,
      screenName,
      userAgent: 'React Native',
      appVersion: '1.0.0'
    };

    this.events.push(event);
    
    if (this.currentSession) {
      this.currentSession.events.push(event);
      
      // Track unique features used
      if (!this.currentSession.featuresUsed.includes(eventType)) {
        this.currentSession.featuresUsed.push(eventType);
      }
    }

    await this.saveEventToStorage(event);
  }

  // Tab Navigation Tracking
  async trackTabSwitch(fromTab: string, toTab: string): Promise<void> {
    if (this.currentSession) {
      this.currentSession.tabSwitches++;
    }

    await this.trackEvent('tab_switch', {
      fromTab,
      toTab,
      timestamp: new Date().toISOString()
    });
  }

  // Feature Usage Tracking
  async trackFeatureUsage(feature: string, action: string, data?: any): Promise<void> {
    await this.trackEvent('feature_usage', {
      feature,
      action,
      data,
      timestamp: new Date().toISOString()
    });
  }

  // Error Tracking
  async trackError(error: Error, context?: string, additionalData?: any): Promise<void> {
    await this.trackEvent('error', {
      message: error.message,
      stack: error.stack,
      context,
      additionalData,
      timestamp: new Date().toISOString()
    });
  }

  // Performance Tracking
  async trackPerformance(metric: string, value: number, unit: string): Promise<void> {
    await this.trackEvent('performance', {
      metric,
      value,
      unit,
      timestamp: new Date().toISOString()
    });
  }

  // User Flow Tracking
  async trackUserFlow(flowName: string, step: string, data?: any): Promise<void> {
    await this.trackEvent('user_flow', {
      flowName,
      step,
      data,
      timestamp: new Date().toISOString()
    });
  }

  // Test Scenario Management
  async startTestScenario(scenario: Omit<TestScenario, 'status' | 'startTime'>): Promise<string> {
    const testScenario: TestScenario = {
      ...scenario,
      status: 'running',
      startTime: new Date().toISOString(),
      actualResults: [],
      errors: []
    };

    this.scenarios.push(testScenario);
    await this.saveScenarioToStorage(testScenario);
    
    await this.trackEvent('test_scenario_start', {
      scenarioId: scenario.scenarioId,
      name: scenario.name
    });

    return scenario.scenarioId;
  }

  async completeTestStep(scenarioId: string, stepId: string, result: 'completed' | 'failed', actualResult?: string): Promise<void> {
    const scenario = this.scenarios.find(s => s.scenarioId === scenarioId);
    if (scenario) {
      const step = scenario.steps.find(s => s.stepId === stepId);
      if (step) {
        step.status = result;
        step.actualResult = actualResult;
        step.timestamp = new Date().toISOString();
        
        await this.saveScenarioToStorage(scenario);
        
        await this.trackEvent('test_step_complete', {
          scenarioId,
          stepId,
          result,
          actualResult
        });
      }
    }
  }

  async completeTestScenario(scenarioId: string, status: 'passed' | 'failed', errors?: string[]): Promise<void> {
    const scenario = this.scenarios.find(s => s.scenarioId === scenarioId);
    if (scenario) {
      scenario.status = status;
      scenario.endTime = new Date().toISOString();
      scenario.errors = errors;
      
      await this.saveScenarioToStorage(scenario);
      
      await this.trackEvent('test_scenario_complete', {
        scenarioId,
        status,
        errors
      });
    }
  }

  // Data Persistence
  private async saveSessionToStorage(): Promise<void> {
    if (this.currentSession) {
      await AsyncStorage.setItem(
        `session_${this.currentSession.sessionId}`,
        JSON.stringify(this.currentSession)
      );
    }
  }

  private async saveEventToStorage(event: TestEvent): Promise<void> {
    const existingEvents = await AsyncStorage.getItem('test_events') || '[]';
    const events = JSON.parse(existingEvents);
    events.push(event);
    await AsyncStorage.setItem('test_events', JSON.stringify(events));
  }

  private async saveScenarioToStorage(scenario: TestScenario): Promise<void> {
    await AsyncStorage.setItem(
      `scenario_${scenario.scenarioId}`,
      JSON.stringify(scenario)
    );
  }

  // Data Upload
  private async uploadSessionData(): Promise<void> {
    if (!this.currentSession) return;

    try {
      const { error } = await supabase
        .from('test_sessions')
        .insert([this.currentSession]);

      if (error) {
        console.error('Error uploading session data:', error);
      }
    } catch (error) {
      console.error('Error uploading session data:', error);
    }
  }

  async uploadAllData(): Promise<void> {
    try {
      // Upload events
      if (this.events.length > 0) {
        const { error: eventsError } = await supabase
          .from('test_events')
          .insert(this.events);

        if (eventsError) {
          console.error('Error uploading events:', eventsError);
        }
      }

      // Upload scenarios
      if (this.scenarios.length > 0) {
        const { error: scenariosError } = await supabase
          .from('test_scenarios')
          .insert(this.scenarios);

        if (scenariosError) {
          console.error('Error uploading scenarios:', scenariosError);
        }
      }
    } catch (error) {
      console.error('Error uploading test data:', error);
    }
  }

  // Analytics and Reporting
  async getSessionAnalytics(): Promise<any> {
    if (!this.currentSession) return null;

    return {
      sessionDuration: this.currentSession.totalTimeSpent,
      eventsCount: this.currentSession.events.length,
      tabSwitches: this.currentSession.tabSwitches,
      featuresUsed: this.currentSession.featuresUsed,
      errorCount: this.currentSession.events.filter(e => e.eventType === 'error').length
    };
  }

  async getTestResults(): Promise<any> {
    return {
      totalScenarios: this.scenarios.length,
      passedScenarios: this.scenarios.filter(s => s.status === 'passed').length,
      failedScenarios: this.scenarios.filter(s => s.status === 'failed').length,
      runningScenarios: this.scenarios.filter(s => s.status === 'running').length,
      scenarios: this.scenarios
    };
  }

  // Cleanup
  async clearTestData(): Promise<void> {
    this.events = [];
    this.scenarios = [];
    this.currentSession = null;
    
    await AsyncStorage.removeItem('test_events');
    const keys = await AsyncStorage.getAllKeys();
    const sessionKeys = keys.filter(key => key.startsWith('session_') || key.startsWith('scenario_'));
    await AsyncStorage.multiRemove(sessionKeys);
  }
}

export const testingService = new TestingService();
export default testingService;
