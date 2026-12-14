import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

const berlin = { results: [{ id: 2950159, name: 'Берлин', latitude: 52.52, longitude: 13.41 }] };
const paris = { results: [{ id: 2988507, name: 'Париж', latitude: 48.85, longitude: 2.35 }] };

function mockFetch() {
  const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Offline'));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

it('ищет погоду только после отправки формы и использует выбранные единицы', async () => {
  const fetchMock = mockFetch()
    .mockResolvedValueOnce(Response.json(berlin))
    .mockResolvedValueOnce(Response.json({ current: { temperature_2m: 5 } }))
    .mockResolvedValueOnce(Response.json(paris))
    .mockResolvedValueOnce(Response.json({ current: { temperature_2m: 41 } }));
  const user = userEvent.setup();
  render(<App />);

  const city = screen.getByRole('textbox', { name: 'Город' });
  const units = screen.getByRole('combobox', { name: 'Единицы' });
  const submit = screen.getByRole('button', { name: 'Найти' });

  await user.type(city, ' Берлин ');
  expect(fetchMock).not.toHaveBeenCalled();
  await user.click(submit);
  expect(await screen.findByText('Берлин: 5 °C')).toBeInTheDocument();
  expect(String(fetchMock.mock.calls[1][0])).toContain('temperature_unit=celsius');

  await user.clear(city);
  await user.type(city, 'Париж');
  await user.selectOptions(units, 'imperial');
  expect(screen.getByText('Берлин: 5 °C')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(2);
  await user.click(submit);
  expect(await screen.findByText('Париж: 41 °F')).toBeInTheDocument();
  expect(String(fetchMock.mock.calls[3][0])).toContain('temperature_unit=fahrenheit');

  await user.clear(city);
  await user.type(city, '   ');
  await user.click(submit);
  expect(screen.getByText('Париж: 41 °F')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(4);
});

it('показывает ошибку, если город не найден', async () => {
  const fetchMock = mockFetch().mockResolvedValueOnce(Response.json({ results: [] }));
  const user = userEvent.setup();
  render(<App />);

  await user.type(screen.getByRole('textbox', { name: 'Город' }), 'Несуществующий город');
  await user.click(screen.getByRole('button', { name: 'Найти' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Город не найден');
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
