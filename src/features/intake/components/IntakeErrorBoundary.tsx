import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export default class IntakeErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="flex min-h-screen items-center justify-center p-6">
          <div className="text-center">
            <p className="text-lg font-semibold text-gray-900">Une erreur inattendue s'est produite.</p>
            <p className="mt-2 text-sm text-gray-500">Rechargez la page pour réessayer.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-full bg-ark-primary px-4 py-2 text-sm font-medium text-white hover:bg-ark-primary-hover"
            >
              Recharger
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
