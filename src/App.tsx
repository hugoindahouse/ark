import { BrowserRouter, Routes, Route } from 'react-router-dom'
import IntakeQuestionnaire from './features/intake/components/IntakeQuestionnaire'
import IntakeErrorBoundary from './features/intake/components/IntakeErrorBoundary'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/intake"
          element={
            <IntakeErrorBoundary>
              <IntakeQuestionnaire />
            </IntakeErrorBoundary>
          }
        />
        <Route path="/" element={<div className="p-8 text-center text-gray-500">Ark — Escalade</div>} />
      </Routes>
    </BrowserRouter>
  )
}
