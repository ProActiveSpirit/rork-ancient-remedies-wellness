const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Enable ES modules support
config.resolver.sourceExts.push('mjs', 'cjs');

// Configure for React 19 and newer React Native with size optimization
config.transformer = {
  ...config.transformer,
  minifierConfig: {
    keep_fnames: false,
    mangle: {
      keep_fnames: false,
    },
    compress: {
      drop_console: true,
      drop_debugger: true,
      pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.warn'],
    },
  },
};

// Handle import.meta for web builds
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Add explicit resolver for expo-constants to fix bundling issues
config.resolver.alias = {
  'expo-constants': path.resolve(__dirname, 'node_modules/expo-constants'),
};

module.exports = config;