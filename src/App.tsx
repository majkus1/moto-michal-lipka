import { ReportForm } from './features/report/components/ReportForm'

const App = () => {
  return (
    <main className="page">
      <header>
        <h1>Formularz raportu opon</h1>
        <p>Publiczny formularz do zapisu zgłoszenia oceny stanu technicznego opon.</p>
      </header>
      <ReportForm />
    </main>
  )
}

export default App
