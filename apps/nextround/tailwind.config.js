const { content: coreContent } = require('@base-app/core/tailwind');
const {
  content: uiContent,
  createTailwindPreset,
} = require('@base-app/ui/tailwind');

const appTheme = require('./src/theme/app-theme');

const token = (name) => ({
  [name]: appTheme.light[name],
  [`${name}-dark`]: appTheme.dark[name],
});

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', uiContent, coreContent],
  presets: [createTailwindPreset(appTheme)],
  theme: {
    extend: {
      colors: {
        ...token('success'),
        ...token('warning'),
        'success-soft': appTheme.light.successSoft,
        'success-soft-dark': appTheme.dark.successSoft,
        'danger-soft': appTheme.light.dangerSoft,
        'danger-soft-dark': appTheme.dark.dangerSoft,
        'warning-soft': appTheme.light.warningSoft,
        'warning-soft-dark': appTheme.dark.warningSoft,
        'primary-soft': appTheme.light.primarySoft,
        'primary-soft-dark': appTheme.dark.primarySoft,
        'on-primary': appTheme.light.onPrimary,
        'on-primary-dark': appTheme.dark.onPrimary,
      },
    },
  },
  plugins: [],
};
