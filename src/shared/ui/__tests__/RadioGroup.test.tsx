import { fireEvent, render, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';

import { RadioGroup } from '../RadioGroup';

const ios = Platform.OS;
afterEach(() => {
  Platform.OS = ios;
});

const options = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
] as const;

it.each(['ios', 'android'] as const)(
  'on %s says which one is chosen and reports another',
  async (os) => {
    Platform.OS = os;
    const onChange = jest.fn();
    await render(<RadioGroup label="Idioma" options={options} value="es" onChange={onChange} />);
    expect(screen.getByRole('radio', { name: 'Español' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'English' })).not.toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'English' }));
    expect(onChange).toHaveBeenCalledWith('en');
  },
);
