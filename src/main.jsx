import { r2wc } from 'r2wc'
import { componentRegistry } from './registry'
import './styles/variables.css'
import './styles/common.css'

// Auto-register all components from the registry
componentRegistry.forEach(async ({ name, component, props }) => {
  try {
    const Component = (await component()).default
    const WebComponent = r2wc(Component, { props })
    customElements.define(name, WebComponent)
    console.log(`✓ Registered: ${name}`)
  } catch (error) {
    console.error(`✗ Failed to register ${name}:`, error)
  }
})

console.log(`🚀 ${componentRegistry.length} component(s) registered successfully!`)

