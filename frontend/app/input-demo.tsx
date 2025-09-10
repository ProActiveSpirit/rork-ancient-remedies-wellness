import React, { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  SafeAreaView,
} from 'react-native';
import { Mail, Lock, User, Search, Phone } from 'lucide-react-native';
import Input from '@/components/Input';
import EnhancedTextInput from '@/components/EnhancedTextInput';
import SearchBar from '@/components/SearchBar';
import ModernHeader from '@/components/ModernHeader';
import colors from '@/constants/colors';
import typography from '@/constants/typography';

export default function InputDemoScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <ModernHeader title="Beautiful Inputs Demo" />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Section: Enhanced Input Component */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Enhanced Input Component</Text>
          <Text style={styles.sectionDescription}>
            Beautiful, animated inputs with focus states and brand colors
          </Text>
          
          <EnhancedTextInput
            label="Email Address"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            leftIcon={<Mail size={20} color={colors.text.secondary} />}
            keyboardType="email-address"
            autoCapitalize="none"
            required
          />
          
          <EnhancedTextInput
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            leftIcon={<Lock size={20} color={colors.text.secondary} />}
            showPasswordToggle
            required
          />
          
          <EnhancedTextInput
            label="Full Name"
            placeholder="Enter your full name"
            value={name}
            onChangeText={setName}
            leftIcon={<User size={20} color={colors.text.secondary} />}
            success={name.length > 2}
            helperText={name.length > 2 ? "Looks good!" : "Enter at least 3 characters"}
          />
        </View>

        {/* Section: Input Variants */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Input Variants</Text>
          
          <EnhancedTextInput
            label="Default Variant"
            placeholder="Default input style"
            variant="default"
            leftIcon={<User size={20} color={colors.text.secondary} />}
          />
          
          <EnhancedTextInput
            label="Outlined Variant"
            placeholder="Outlined input style"
            variant="outlined"
            leftIcon={<Mail size={20} color={colors.primary} />}
          />
          
          <EnhancedTextInput
            label="Filled Variant"
            placeholder="Filled input style"
            variant="filled"
            leftIcon={<Phone size={20} color={colors.text.secondary} />}
          />
          
          <EnhancedTextInput
            label="Underlined Variant"
            placeholder="Underlined input style"
            variant="underlined"
          />
        </View>

        {/* Section: Input Sizes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Input Sizes</Text>
          
          <EnhancedTextInput
            label="Small Size"
            placeholder="Small input"
            size="small"
            leftIcon={<User size={16} color={colors.text.secondary} />}
          />
          
          <EnhancedTextInput
            label="Medium Size (Default)"
            placeholder="Medium input"
            size="medium"
            leftIcon={<User size={20} color={colors.text.secondary} />}
          />
          
          <EnhancedTextInput
            label="Large Size"
            placeholder="Large input"
            size="large"
            leftIcon={<User size={24} color={colors.text.secondary} />}
          />
        </View>

        {/* Section: Input States */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Input States</Text>
          
          <EnhancedTextInput
            label="Normal State"
            placeholder="Normal input"
            leftIcon={<User size={20} color={colors.text.secondary} />}
          />
          
          <EnhancedTextInput
            label="Error State"
            placeholder="Input with error"
            error="This field is required"
            leftIcon={<Mail size={20} color={colors.accent.error} />}
          />
          
          <EnhancedTextInput
            label="Success State"
            placeholder="Input with success"
            success
            helperText="Perfect! This looks great."
            leftIcon={<User size={20} color={colors.accent.success} />}
          />
          
          <EnhancedTextInput
            label="Disabled State"
            placeholder="Disabled input"
            editable={false}
            value="Cannot edit this"
            leftIcon={<Lock size={20} color={colors.text.light} />}
          />
        </View>

        {/* Section: Search Bar */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Search Bar</Text>
          <Text style={styles.sectionDescription}>
            Enhanced search bar with beautiful focus animations
          </Text>
          
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search for anything..."
          />
        </View>

        {/* Section: Multiline Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Multiline Input</Text>
          
          <EnhancedTextInput
            label="Message"
            placeholder="Type your message here..."
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
            style={{ height: 100 }}
            helperText="Share your thoughts with us"
          />
        </View>

        {/* Section: Original Input (for comparison) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Original Input Component</Text>
          <Text style={styles.sectionDescription}>
            Updated with better styling and animations
          </Text>
          
          <Input
            label="Email"
            placeholder="Enter email"
            leftIcon={<Mail size={20} color={colors.text.secondary} />}
          />
          
          <Input
            label="Phone Number"
            placeholder="Enter phone number"
            value={phone}
            onChangeText={setPhone}
            leftIcon={<Phone size={20} color={colors.text.secondary} />}
            keyboardType="phone-pad"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 8,
    fontWeight: '700',
  },
  sectionDescription: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 20,
    lineHeight: 22,
  },
});
