import { useState, useMemo } from 'react'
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

// Turn single-quoted strings into double-quoted ones without touching apostrophes
// that live inside double-quoted strings (e.g. {"msg": "it's fine"}).
function convertSingleQuotes(text) {
  let out = ''
  let quote = null // current string delimiter: '"', "'" or null
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quote === null) {
      if (ch === '"' || ch === "'") {
        quote = ch
        out += '"'
      } else {
        out += ch
      }
    } else if (ch === '\\') {
      const next = text[i + 1] ?? ''
      i++
      // \' is only an escape in single-quoted strings; JSON has no such escape
      out += quote === "'" && next === "'" ? "'" : ch + next
    } else if (ch === quote) {
      quote = null
      out += '"'
    } else if (quote === "'" && ch === '"') {
      out += '\\"'
    } else {
      out += ch
    }
  }
  return out
}

// Parse the input as JSON. Strict first; if that fails and the text has single
// quotes, retry leniently and report that a conversion happened.
function parseInput(text) {
  if (!text.trim()) return { status: 'empty' }

  try {
    return { status: 'valid', value: JSON.parse(text), convertedQuotes: false }
  } catch (err) {
    if (text.includes("'")) {
      try {
        return { status: 'valid', value: JSON.parse(convertSingleQuotes(text)), convertedQuotes: true }
      } catch {
        // fall through: report the error for what the user actually typed
      }
    }
    return { status: 'invalid', error: err.message }
  }
}

function JsonFormatter({ code = '', theme = 'light', showLineNumbers = false, readOnly = false }) {
  console.log('JsonFormatter rendering with props:', { code, theme, showLineNumbers, readOnly })
  const [input, setInput] = useState(code)
  // The result remembers which input produced it, so we can flag it when it goes stale.
  const [result, setResult] = useState(null) // { text, source } | null
  const [copied, setCopied] = useState(null) // 'input' | 'output' | null

  // Validate in real time; the input itself is never rewritten by Format/Minify
  const parsed = useMemo(() => parseInput(input), [input])
  const isValid = parsed.status === 'empty' ? null : parsed.status === 'valid'
  const error = parsed.status === 'invalid' ? parsed.error : null
  const output = result ? result.text : ''
  const outputIsStale = Boolean(result) && result.source !== input

  // Format / Minify only write to the output panel
  const handleFormat = () => {
    if (parsed.status !== 'valid') return
    setResult({ source: input, text: JSON.stringify(parsed.value, null, 2) })
  }

  const handleMinify = () => {
    if (parsed.status !== 'valid') return
    setResult({ source: input, text: JSON.stringify(parsed.value) })
  }

  // Clear input and output
  const handleClear = () => {
    setInput('')
    setResult(null)
  }

  // Load a sample into the input
  const handleExample = (value) => {
    setInput(value)
  }

  // Copy the input or the formatted output to the clipboard
  const handleCopy = async (target) => {
    const textToCopy = target === 'input' ? input : output
    if (!textToCopy) return

    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopied(target)
      setTimeout(() => setCopied(null), 2000)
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
              title={`Load example: ${example.label}`}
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
            title={
              isValid
                ? 'Format: pretty-print the JSON with 2-space indentation'
                : 'Format: enter valid JSON first'
            }
          >
            ✨ Format
          </button>
          <button
            className="tool-button"
            onClick={handleMinify}
            disabled={!input.trim() || !isValid}
            title={
              isValid
                ? 'Minify: remove all whitespace and line breaks'
                : 'Minify: enter valid JSON first'
            }
          >
            🗜️ Minify
          </button>
          <button
            className="tool-button tool-button-secondary"
            onClick={handleClear}
            disabled={!input.trim()}
            title="Clear: empty the input and the output"
          >
            🗑️ Clear
          </button>
        </div>

        {isValid === true && (
          <div className="tool-message tool-message-success">
            ✓ Valid JSON{parsed.convertedQuotes && ' (single quotes converted to double quotes)'}
          </div>
        )}
        {isValid === false && error && (
          <div className="tool-message tool-message-error">✗ Error: {error}</div>
        )}
      </div>

      {/* Input / Output side by side on desktop */}
      <div className="json-workspace">
        <div className="json-section json-pane">
          <div className="json-pane-header">
            <label className="tool-label" htmlFor="json-input">
              Input JSON
            </label>
            <button
              className="tool-button tool-button-secondary json-copy-button"
              onClick={() => handleCopy('input')}
              disabled={!input.trim()}
              title="Copy the input JSON to the clipboard"
            >
              {copied === 'input' ? '✓ Copied!' : '📋 Copy input'}
            </button>
          </div>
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
          <div className="json-pane-header">
            <span className="tool-label" id="json-output-label">
              Formatted Output
            </span>
            <button
              className="tool-button tool-button-secondary json-copy-button"
              onClick={() => handleCopy('output')}
              disabled={!output}
              title={
                !output
                  ? 'Format or minify the JSON first to copy the output'
                  : outputIsStale
                    ? 'Copy the output (outdated: the input changed after it was generated)'
                    : 'Copy the formatted output to the clipboard'
              }
            >
              {copied === 'output' ? '✓ Copied!' : '📋 Copy output'}
            </button>
          </div>
          <div className="json-output" role="region" aria-labelledby="json-output-label">
            {output ? (
              <>
                {outputIsStale && (
                  <div className="tool-message tool-message-warning json-output-stale" role="status">
                    ⚠ Input changed. Click Format or Minify to update.
                  </div>
                )}
                <pre
                  className={clsx('tool-code', {
                    'show-line-numbers': showLineNumbers,
                    'json-output-dimmed': outputIsStale
                  })}
                  dangerouslySetInnerHTML={{ __html: highlightJson(output) }}
                />
              </>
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
