/**
 * Babel configuration for Expo with expo-router support.
 * @see https://docs.expo.dev/guides/customizing-babel/
 */
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Required for expo-router
      'expo-router/babel',
      // Module resolver for path aliases
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
            '@/components': './src/components',
            '@/features': './src/features',
            '@/lib': './src/lib',
            '@/types': './src/types',
          },
        },
      ],
    ],
  };
};
