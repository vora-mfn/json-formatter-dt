import { useState } from 'react'
import './Greeting.css'

function Greeting({ name = 'Guest' }) {
  const [showMessage, setShowMessage] = useState(true)

  return (
    <div className="greeting">
      <h2>Greeting Component</h2>
      {showMessage && <p className="message">Hello, {name}! 👋</p>}
      <button onClick={() => setShowMessage(!showMessage)}>
        {showMessage ? 'Hide' : 'Show'} Greeting
      </button>
    </div>
  )
}

export default Greeting
