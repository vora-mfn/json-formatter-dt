/**
 * JSON Formatter Component Configuration
 */

export default {
  name: 'json-formatter',
  displayName: 'JSON Formatter',
  category: 'code-tools',
  description: 'Format, validate, and minify JSON with syntax highlighting',
  props: {
    code: {
      type: 'string',
      default: '',
      description: 'Initial JSON code to display'
    },
    theme: {
      type: 'string',
      default: 'light',
      options: ['light', 'dark'],
      description: 'Color theme for the component'
    },
    showLineNumbers: {
      type: 'boolean',
      default: false,
      description: 'Show line numbers in output'
    },
    readOnly: {
      type: 'boolean',
      default: false,
      description: 'Make the input read-only'
    }
  },
  tags: ['json', 'formatter', 'validator', 'syntax', 'minify'],
  version: '1.0.0'
};
