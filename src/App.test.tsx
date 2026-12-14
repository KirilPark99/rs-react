import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

it('показывает город и единицы только после отправки формы', async () => {
  const user = userEvent.setup();
  render(<App />);

  const city = screen.getByRole('textbox', { name: 'Город' });
  const units = screen.getByRole('combobox', { name: 'Единицы' });
  const submit = screen.getByRole('button', { name: 'Найти' });
  const result = screen.getByRole('status');

  await user.type(city, ' Берлин ');
  await user.click(submit);
  expect(result).toHaveTextContent('Берлин, °C');

  await user.clear(city);
  await user.type(city, 'Париж');
  await user.selectOptions(units, 'imperial');
  expect(result).toHaveTextContent('Берлин, °C');

  await user.click(submit);
  expect(result).toHaveTextContent('Париж, °F');

  await user.clear(city);
  await user.type(city, '   ');
  await user.click(submit);
  expect(result).toHaveTextContent('Париж, °F');
});
