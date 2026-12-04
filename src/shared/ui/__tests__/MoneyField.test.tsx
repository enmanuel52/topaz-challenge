import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';

import { i18n } from '@/shared/i18n';

import { Chip } from '../Chip';
import { MoneyField } from '../MoneyField';

beforeEach(() => i18n.changeLanguage('es'));

function Field({ initial = 0 }: { initial?: number }) {
  const [cents, setCents] = useState(initial);
  return <MoneyField label="Monto" currency="BRL" cents={cents} onChange={setCents} />;
}
const value = () => screen.getByLabelText('Monto').props.value;
const type = (text: string) => fireEvent.changeText(screen.getByLabelText('Monto'), text);

it('fills in from the cents', async () => {
  await render(<Field />);
  expect(value()).toBe('');
  await type('1');
  expect(value()).toBe('R$ 0,01');
  await type('R$ 0,0125');
  expect(value()).toBe('R$ 1,25');
});

it('removes the last digit, down to empty', async () => {
  await render(<Field initial={125} />);
  await type('R$ 1,2');
  expect(value()).toBe('R$ 0,12');
  await type('R$ 0,1');
  await type('R$ 0,0');
  expect(value()).toBe('');
});

it('keeps opening and removing a chip apart', async () => {
  const open = jest.fn();
  const remove = jest.fn();
  await render(
    <Chip label="Hoy" selected onPress={open} remove={{ label: 'Quitar', onPress: remove }} />,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Quitar' }));
  expect([open.mock.calls.length, remove.mock.calls.length]).toEqual([0, 1]);
  await fireEvent.press(screen.getByRole('button', { name: 'Hoy' }));
  expect(open).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Hoy' })).toBeSelected();
});
