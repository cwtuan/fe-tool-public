import { useEffect, useOptimistic, useActionState, useState } from 'react'
import './App.css'

let nextId = 0

async function greetAction(_previousState, formData) {
  const name = String(formData.get('name') ?? '').trim()
  await new Promise(resolve => setTimeout(resolve, 600))

  if (!name) {
    return { error: 'Please enter a name.', name: '', at: 0 }
  }

  return { error: '', name, at: Date.now() }
}

function GreetingDemo() {
  const [state, formAction, isPending] = useActionState(greetAction, {
    error: '',
    name: '',
    at: 0
  })
  const [greetings, setGreetings] = useState([])
  const [optimisticGreetings, addOptimisticGreeting] = useOptimistic(
    greetings,
    (current, greeting) => [...current, greeting]
  )

  useEffect(() => {
    if (!state.name) return

    setGreetings(current => [
      ...current,
      {
        id: `saved-${nextId++}`,
        label: `Hello, ${state.name}!`,
        optimistic: false
      }
    ])
  }, [state])

  const handleAction = formData => {
    const name = String(formData.get('name') ?? '').trim()

    if (name) {
      addOptimisticGreeting({
        id: `optimistic-${nextId++}`,
        label: `Hello, ${name}! (saving...)`,
        optimistic: true
      })
    }

    formAction(formData)
  }

  return (
    <section>
      <h2>useActionState + useOptimistic</h2>
      <form action={handleAction}>
        <label htmlFor="greeting-name">Your name: </label>
        <input id="greeting-name" name="name" placeholder="Ada" />
        <button type="submit" disabled={isPending}>
          {isPending ? 'Saving...' : 'Greet'}
        </button>
      </form>
      {state.error && <p role="alert">{state.error}</p>}
      <ul>
        {optimisticGreetings.map(greeting => (
          <li key={greeting.id} style={{ opacity: greeting.optimistic ? 0.6 : 1 }}>
            {greeting.label}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function App() {
  return (
    <div className="App">
      <h1>React 19 Simple Demo</h1>
      <GreetingDemo />
    </div>
  )
}
