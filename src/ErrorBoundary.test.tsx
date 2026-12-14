import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary, ErrorDemo } from './ErrorBoundary';

it('после ошибки рендера показывает запасной экран и записывает ошибку в консоль', async () => {
  const logError = vi.spyOn(console, 'error').mockImplementation(() => {
    // Не выводим ожидаемую ошибку в отчёт тестов.
  });

  try {
    const user = userEvent.setup();
    render(
      <ErrorBoundary>
        <h1>Погода</h1>
        <ErrorDemo />
      </ErrorBoundary>,
      { onCaughtError: vi.fn() },
    );

    expect(screen.getByRole('heading', { name: 'Погода' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Проверить Error Boundary' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Что-то пошло не так');
    expect(screen.queryByRole('heading', { name: 'Погода' })).not.toBeInTheDocument();
    expect(logError).toHaveBeenCalledWith(
      'Ошибка рендера:',
      expect.objectContaining({ message: 'Тестовая ошибка рендера' }),
      expect.any(String),
    );
  } finally {
    logError.mockRestore();
  }
});
