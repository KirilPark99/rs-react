import { Component, useState, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Ошибка рендера:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main role="alert">
          <h1>Что-то пошло не так</h1>
          <p>Перезагрузите страницу, чтобы вернуться к погоде.</p>
        </main>
      );
    }

    return this.props.children;
  }
}

export function ErrorDemo() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) throw new Error('Тестовая ошибка рендера');

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Проверить Error Boundary
    </button>
  );
}
