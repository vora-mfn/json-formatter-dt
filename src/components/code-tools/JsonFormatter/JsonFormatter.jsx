import { useState, useEffect } from 'react'
import clsx from 'clsx'
import '../../../styles/variables.css'
import '../../../styles/common.css'
import './JsonFormatter.css'

// Ready-made samples to try the formatter/validator without typing.
const EXAMPLES = [
  { label: 'Simple object', value: '{"name":"Developer","active":true}' },
  { label: 'Nested', value: '{"user":{"id":1,"name":"Alice","roles":["admin","dev"],"address":{"city":"Berlin","zip":"10115"}}}' },
  { label: 'Array of objects', value: '[{"id":1,"name":"Item 1","price":9.99},{"id":2,"name":"Item 2","price":19.5,"tags":null}]' },
  { label: "Single quotes (converted)", value: "{'name': 'Bob', 'tags': ['a', 'b'], 'ok': true}" },
  { label: 'Invalid: trailing comma', value: '{"name": "Alice", "age": 30,}' },
  { label: 'Invalid: missing quotes', value: '{name: "Alice", "age": 30}' }
]

function JsonFormatter({ code = '', theme = 'light', showLineNumbers = false, readOnly = false }) {
  console.log('JsonFormatter rendering with props:', { code, theme, showLineNumbers, readOnly })
  const [input, setInput] = useState(code)
  const [output, setOutput] = useState('')
  const [error, setError] = useState(null)
  const [isValid, setIsValid] = useState(null)
  const [copied, setCopied] = useState(false)

  // Validate JSON in real-time
  useEffect(() => {
    if (!input.trim()) {
      setError(null)
      setIsValid(null)
      setOutput('')
      return
    }

    try {
      // Convert single quotes to double quotes for more lenient parsing
      const normalizedInput = input.replace(/'/g, '"')
      JSON.parse(normalizedInput)
      setIsValid(true)
      setError(null)
    } catch (err) {
      setIsValid(false)
      setError(err.message)
    }
  }, [input])

  // Format JSON
  const handleFormat = () => {
    try {
      // Convert single quotes to double quotes for more lenient parsing
      const normalizedInput = input.replace(/'/g, '"')
      const parsed = JSON.parse(normalizedInput)
      const formatted = JSON.stringify(parsed, null, 2)
      setOutput(formatted)
      setInput(formatted)
      setError(null)
      setIsValid(true)
    } catch (err) {
      setError(err.message)
      setIsValid(false)
    }
  }

  // Minify JSON
  const handleMinify = () => {
    try {
      // Convert single quotes to double quotes for more lenient parsing
      const normalizedInput = input.replace(/'/g, '"')
      const parsed = JSON.parse(normalizedInput)
      const minified = JSON.stringify(parsed)
      setOutput(minified)
      setInput(minified)
      setError(null)
      setIsValid(true)
    } catch (err) {
      setError(err.message)
      setIsValid(false)
    }
  }

  // Clear input
  const handleClear = () => {
    setInput('')
    setOutput('')
    setError(null)
    setIsValid(null)
  }

  // Load a sample into the input
  const handleExample = (value) => {
    setInput(value)
    setOutput('')
  }

  // Copy to clipboard
  const handleCopy = async () => {
    const textToCopy = output || input
    if (!textToCopy) return

    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  // Syntax highlight JSON
  const highlightJson = (json) => {
    if (!json) return ''

    return json
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (match) => {
        let cls = 'json-number'
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            cls = 'json-key'
          } else {
            cls = 'json-string'
          }
        } else if (/true|false/.test(match)) {
          cls = 'json-boolean'
        } else if (/null/.test(match)) {
          cls = 'json-null'
        }
        return `<span class="${cls}">${match}</span>`
      })
  }

  return (
    <div className={clsx('json-formatter-container', `theme-${theme}`)}>
      <h2>JSON Formatter & Validator</h2>

      {/* Examples */}
      {!readOnly && (
        <div className="json-examples">
          <span className="json-examples-label">Examples:</span>
          {EXAMPLES.map((example) => (
            <button
              key={example.label}
              type="button"
              className="tool-button tool-button-secondary json-example-button"
              onClick={() => handleExample(example.value)}
            >
              {example.label}
            </button>
          ))}
        </div>
      )}

      {/* Action Buttons + status */}
      <div className="json-toolbar">
        <div className="tool-button-group">
          <button
            className="tool-button"
            onClick={handleFormat}
            disabled={!input.trim() || !isValid}
          >
            ✨ Format
          </button>
          <button
            className="tool-button"
            onClick={handleMinify}
            disabled={!input.trim() || !isValid}
          >
            🗜️ Minify
          </button>
          <button
            className="tool-button tool-button-secondary"
            onClick={handleClear}
            disabled={!input.trim()}
          >
            🗑️ Clear
          </button>
          <button
            className="tool-button tool-button-secondary"
            onClick={handleCopy}
            disabled={!input.trim()}
          >
            {copied ? '✓ Copied!' : '📋 Copy'}
          </button>
        </div>

        {isValid === true && (
          <div className="tool-message tool-message-success">✓ Valid JSON</div>
        )}
        {isValid === false && error && (
          <div className="tool-message tool-message-error">✗ Error: {error}</div>
        )}
      </div>

      {/* Input / Output side by side on desktop */}
      <div className="json-workspace">
        <div className="json-section json-pane">
          <label className="tool-label" htmlFor="json-input">
            Input JSON
          </label>
          <textarea
            id="json-input"
            className="tool-textarea"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onInput={(e) => setInput(e.target.value)}
            placeholder='Enter JSON here... e.g. {"name": "value", "items": [1, 2, 3]}'
            readOnly={readOnly}
            spellCheck="false"
          />
        </div>

        <div className="json-section json-pane">
          <label className="tool-label">Formatted Output</label>
          <div className="json-output">
            {output && isValid ? (
              <pre
                className={clsx('tool-code', { 'show-line-numbers': showLineNumbers })}
                dangerouslySetInnerHTML={{ __html: highlightJson(output) }}
              />
            ) : (
              <div className="json-output-empty">
                Click Format or Minify to see the result here.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default JsonFormatter
