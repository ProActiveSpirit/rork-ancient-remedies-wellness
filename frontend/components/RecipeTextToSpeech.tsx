import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { Volume2, VolumeX, Play, Pause, SkipForward, SkipBack } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import * as Speech from 'expo-speech';
import { RecipeInstruction } from '@/types';

interface RecipeTextToSpeechProps {
  instructions: RecipeInstruction[];
  currentStep: number;
  onStepChange?: (stepIndex: number) => void;
  style?: any;
}

export default function RecipeTextToSpeech({
  instructions,
  currentStep,
  onStepChange,
  style
}: RecipeTextToSpeechProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentlyReading, setCurrentlyReading] = useState<number | null>(null);
  const [speechRate, setSpeechRate] = useState(0.8); // Slightly slower for cooking instructions

  useEffect(() => {
    // Stop speech when component unmounts
    return () => {
      Speech.stop();
    };
  }, []);

  useEffect(() => {
    // Stop current speech if step changes
    if (currentlyReading !== null && currentlyReading !== currentStep) {
      Speech.stop();
      setIsPlaying(false);
      setCurrentlyReading(null);
    }
  }, [currentStep]);

  const speakInstruction = async (stepIndex: number) => {
    if (isMuted) return;

    const instruction = instructions[stepIndex];
    if (!instruction) return;

    try {
      // Stop any current speech
      await Speech.stop();
      
      setCurrentlyReading(stepIndex);
      setIsPlaying(true);

      // Prepare the text to speak
      let textToSpeak = `Step ${stepIndex + 1}. ${instruction.instruction}`;
      
      // Add duration information if available
      if (instruction.duration) {
        textToSpeak += `. This step takes approximately ${instruction.duration} minutes.`;
      }
      
      // Add temperature information if available
      if (instruction.temperature) {
        textToSpeak += `. Temperature: ${instruction.temperature}.`;
      }

      // Add tips if available
      if (instruction.tips && instruction.tips.length > 0) {
        textToSpeak += ` Tip: ${instruction.tips[0]}`;
      }

      const speechOptions = {
        rate: speechRate,
        pitch: 1.0,
        language: 'en-US',
        onStart: () => {
          setIsPlaying(true);
          setCurrentlyReading(stepIndex);
        },
        onDone: () => {
          setIsPlaying(false);
          setCurrentlyReading(null);
        },
        onStopped: () => {
          setIsPlaying(false);
          setCurrentlyReading(null);
        },
        onError: (error: any) => {
          console.error('Speech error:', error);
          setIsPlaying(false);
          setCurrentlyReading(null);
          Alert.alert('Speech Error', 'Unable to read the instruction aloud.');
        }
      };

      await Speech.speak(textToSpeak, speechOptions);
    } catch (error) {
      console.error('Error with text-to-speech:', error);
      setIsPlaying(false);
      setCurrentlyReading(null);
      Alert.alert('Error', 'Text-to-speech is not available on this device.');
    }
  };

  const handlePlayPause = async () => {
    if (isPlaying) {
      // Pause/Stop current speech
      await Speech.stop();
      setIsPlaying(false);
      setCurrentlyReading(null);
    } else {
      // Start reading current step
      await speakInstruction(currentStep);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      const newStep = currentStep - 1;
      if (onStepChange) {
        onStepChange(newStep);
      }
      // Auto-read the new step if currently playing
      if (isPlaying) {
        speakInstruction(newStep);
      }
    }
  };

  const handleNextStep = () => {
    if (currentStep < instructions.length - 1) {
      const newStep = currentStep + 1;
      if (onStepChange) {
        onStepChange(newStep);
      }
      // Auto-read the new step if currently playing
      if (isPlaying) {
        speakInstruction(newStep);
      }
    }
  };

  const handleMuteToggle = async () => {
    if (isPlaying) {
      await Speech.stop();
      setIsPlaying(false);
      setCurrentlyReading(null);
    }
    setIsMuted(!isMuted);
  };

  const handleSpeedChange = () => {
    const speeds = [0.6, 0.8, 1.0, 1.2];
    const currentIndex = speeds.indexOf(speechRate);
    const nextIndex = (currentIndex + 1) % speeds.length;
    setSpeechRate(speeds[nextIndex]);
  };

  const getSpeedLabel = () => {
    switch (speechRate) {
      case 0.6: return '0.6x';
      case 0.8: return '0.8x';
      case 1.0: return '1.0x';
      case 1.2: return '1.2x';
      default: return '1.0x';
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Volume2 size={20} color={colors.primary} />
          <Text style={styles.title}>Hands-Free Reading</Text>
        </View>
        
        <TouchableOpacity
          style={[styles.muteButton, isMuted && styles.mutedButton]}
          onPress={handleMuteToggle}
        >
          {isMuted ? (
            <VolumeX size={16} color={colors.text.secondary} />
          ) : (
            <Volume2 size={16} color={colors.primary} />
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.currentStep}>
        <Text style={styles.stepNumber}>Step {currentStep + 1} of {instructions.length}</Text>
        <Text style={styles.stepText} numberOfLines={2}>
          {instructions[currentStep]?.instruction}
        </Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, currentStep === 0 && styles.disabledButton]}
          onPress={handlePreviousStep}
          disabled={currentStep === 0}
        >
          <SkipBack size={20} color={currentStep === 0 ? colors.text.secondary : colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.playButton,
            isPlaying && styles.playingButton,
            isMuted && styles.disabledButton
          ]}
          onPress={handlePlayPause}
          disabled={isMuted}
        >
          {isPlaying ? (
            <Pause size={24} color="#FFFFFF" />
          ) : (
            <Play size={24} color="#FFFFFF" />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.controlButton,
            currentStep === instructions.length - 1 && styles.disabledButton
          ]}
          onPress={handleNextStep}
          disabled={currentStep === instructions.length - 1}
        >
          <SkipForward 
            size={20} 
            color={currentStep === instructions.length - 1 ? colors.text.secondary : colors.primary} 
          />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.speedButton} onPress={handleSpeedChange}>
          <Text style={styles.speedText}>Speed: {getSpeedLabel()}</Text>
        </TouchableOpacity>
        
        <Text style={styles.statusText}>
          {isMuted ? 'Muted' : isPlaying ? 'Reading...' : 'Ready to read'}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    ...typography.h5,
    marginLeft: 8,
  },
  muteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  mutedButton: {
    backgroundColor: colors.accent.error,
  },
  currentStep: {
    marginBottom: 16,
  },
  stepNumber: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  stepText: {
    ...typography.body,
    lineHeight: 20,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  playingButton: {
    backgroundColor: colors.accent.warning,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  speedButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: colors.surface,
  },
  speedText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  statusText: {
    ...typography.caption,
    color: colors.text.secondary,
  },
});
