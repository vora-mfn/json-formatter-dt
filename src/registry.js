/**
 * Component Registry
 * Central registry for all web components
 * Add new components here to auto-register them
 */

export const componentRegistry = [
  {
    name: 'json-formatter',
    category: 'code-tools',
    component: () => import('./components/code-tools/JsonFormatter/JsonFormatter'),
    props: {
      code: 'string',
      theme: 'string',
      showLineNumbers: 'boolean',
      readOnly: 'boolean'
    },
    description: 'Format, validate, and minify JSON with syntax highlighting'
  },
  // Add more components here as they are created
  // Example:
  // {
  //   name: 'base64-encoder',
  //   category: 'encoding-decoding',
  //   component: () => import('./components/encoding-decoding/Base64Encoder/Base64Encoder'),
  //   props: { value: 'string', mode: 'string' },
  //   description: 'Encode and decode base64 strings'
  // },
];
