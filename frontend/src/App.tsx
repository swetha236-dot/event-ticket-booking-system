import { Link } from 'react-router-dom'

function App() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between">
        <Link className="text-lg font-semibold tracking-tight" to="/">
          Event Ticket Booking
        </Link>
        <span className="text-sm text-slate-500">Frontend foundation</span>
      </header>

      <section className="mx-auto max-w-6xl py-24 sm:py-32">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.16em] text-indigo-700">
          Project setup
        </p>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          A better way to find your next event.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
          The frontend foundation is ready. Event discovery, booking, and
          administration will be added in the next implementation milestones.
        </p>
      </section>
    </main>
  )
}

export default App
