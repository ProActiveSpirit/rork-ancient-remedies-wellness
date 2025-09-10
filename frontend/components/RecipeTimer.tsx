import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { Play, Pause, RotateCcw, Clock } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { Audio } from 'expo-av';

interface RecipeTimerProps {
  duration: number; // Duration in minutes
  stepIndex: number;
  stepTitle: string;
  onTimerComplete?: (stepIndex: number) => void;
  onTimerUpdate?: (stepIndex: number, remaining: number, isActive: boolean) => void;
  initialRemaining?: number;
  initialIsActive?: boolean;
  style?: any;
}

export default function RecipeTimer({
  duration,
  stepIndex,
  stepTitle,
  onTimerComplete,
  onTimerUpdate,
  initialRemaining,
  initialIsActive = false,
  style
}: RecipeTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(initialRemaining || duration * 60); // Convert to seconds
  const [isActive, setIsActive] = useState(initialIsActive);
  const [isCompleted, setIsCompleted] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    // Load timer completion sound
    loadTimerSound();
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  useEffect(() => {
    if (isActive && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          const newTime = prev - 1;
          
          // Notify parent of timer update
          if (onTimerUpdate) {
            onTimerUpdate(stepIndex, newTime, true);
          }
          
          if (newTime <= 0) {
            handleTimerComplete();
            return 0;
          }
          
          return newTime;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeRemaining]);

  const loadTimerSound = async () => {
    try {
      // For now, we'll use a system sound or create a simple beep
      // In production, you would add a timer-complete.mp3 file to assets/sounds/
      const { sound } = await Audio.Sound.createAsync(
        { uri: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' }, // Fallback online sound
        { shouldPlay: false }
      );
      soundRef.current = sound;
    } catch (error) {
      console.log('Could not load timer sound, using system notification:', error);
      // Fallback to system notification sound
      soundRef.current = null;
    }
  };

  const handleTimerComplete = async () => {
    setIsActive(false);
    setIsCompleted(true);
    
    // Play completion sound
    try {
      if (soundRef.current) {
        await soundRef.current.replayAsync();
      }
    } catch (error) {
      console.log('Could not play timer sound:', error);
    }
    
    // Show completion alert
    Alert.alert(
      'Timer Complete!',
      `Step ${stepIndex + 1}: ${stepTitle}`,
      [{ text: 'OK' }]
    );
    
    // Notify parent
    if (onTimerComplete) {
      onTimerComplete(stepIndex);
    }
    
    if (onTimerUpdate) {
      onTimerUpdate(stepIndex, 0, false);
    }
  };

  const handlePlayPause = () => {
    const newIsActive = !isActive;
    setIsActive(newIsActive);
    
    if (onTimerUpdate) {
      onTimerUpdate(stepIndex, timeRemaining, newIsActive);
    }
  };

  const handleReset = () => {
    setIsActive(false);
    setIsCompleted(false);
    const resetTime = duration * 60;
    setTimeRemaining(resetTime);
    
    if (onTimerUpdate) {
      onTimerUpdate(stepIndex, resetTime, false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (isCompleted) return colors.accent.success;
    if (timeRemaining <= 60) return colors.accent.error; // Last minute warning
    if (timeRemaining <= 300) return colors.accent.warning; // Last 5 minutes warning
    return colors.primary;
  };

  const getProgressPercentage = () => {
    const totalSeconds = duration * 60;
    return ((totalSeconds - timeRemaining) / totalSeconds) * 100;
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Clock size={16} color={colors.text.secondary} />
        <Text style={styles.stepTitle} numberOfLines={1}>
          Step {stepIndex + 1}: {stepTitle}
        </Text>
      </View>
      
      <View style={styles.timerContainer}>
        {/* Progress Ring */}
        <View style={styles.progressRing}>
          <View 
            style={[
              styles.progressFill,
              {
                backgroundColor: getTimerColor(),
                transform: [{ rotate: `${(getProgressPercentage() * 3.6)}deg` }]
              }
            ]}
          />
          <View style={styles.timerDisplay}>
            <Text style={[styles.timeText, { color: getTimerColor() }]}>
              {formatTime(timeRemaining)}
            </Text>
            <Text style={styles.durationText}>
              / {formatTime(duration * 60)}
            </Text>
          </View>
        </View>
        
        {/* Timer Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.controlButton, styles.resetButton]}
            onPress={handleReset}
            disabled={timeRemaining === duration * 60 && !isActive}
          >
            <RotateCcw size={20} color={colors.text.secondary} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.controlButton,
              styles.playPauseButton,
              { backgroundColor: getTimerColor() }
            ]}
            onPress={handlePlayPause}
            disabled={isCompleted}
          >
            {isActive ? (
              <Pause size={24} color="#FFFFFF" />
            ) : (
              <Play size={24} color="#FFFFFF" />
            )}
          </TouchableOpacity>
          
          <View style={styles.spacer} />
        </View>
      </View>
      
      {/* Status Indicator */}
      <View style={styles.statusContainer}>
        <View style={[styles.statusDot, { backgroundColor: getTimerColor() }]} />
        <Text style={[styles.statusText, { color: getTimerColor() }]}>
          {isCompleted ? 'Completed' : isActive ? 'Running' : 'Paused'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepTitle: {
    ...typography.body,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  progressRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 16,
  },
  progressFill: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 60,
    opacity: 0.2,
  },
  timerDisplay: {
    alignItems: 'center',
  },
  timeText: {
    ...typography.h3,
    fontWeight: 'bold',
    fontSize: 24,
  },
  durationText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  resetButton: {
    backgroundColor: colors.surface,
  },
  playPauseButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  spacer: {
    width: 48,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '600',
  },
});
