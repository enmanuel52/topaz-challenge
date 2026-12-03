import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { parseIsoDate } from '@/shared/dates';
import { i18n } from '@/shared/i18n';

import { DateField as AndroidDateField } from '../DateField.android';
import { DateField as IosDateField } from '../DateField.ios';
import { clampDate } from '../DateField.types';
import { SegmentedControl as AndroidSegmentedControl } from '../SegmentedControl.android';
import { SegmentedControl as IosSegmentedControl } from '../SegmentedControl.ios';
import { Switch as AndroidSwitch } from '../Switch.android';
import { Switch as IosSwitch } from '../Switch.ios';

const mockProps: Record<string, Record<string, unknown>> = {};

function mockNative(name: string) {
  return function Native(props: Record<string, unknown>) {
    mockProps[name] = props;
    return (props.children as React.ReactNode) ?? null;
  };
}

jest.mock('@expo/ui/jetpack-compose', () => {
  const SegmentedButton = Object.assign(
    (props: { onClick: () => void; children: React.ReactNode }) => {
      const { Pressable } = jest.requireActual('react-native');
      return <Pressable onPress={props.onClick}>{props.children}</Pressable>;
    },
    { Label: ({ children }: { children: React.ReactNode }) => children },
  );
  const { Text } = jest.requireActual('react-native');
  return {
    Host: ({ children }: { children: React.ReactNode }) => children,
    SingleChoiceSegmentedButtonRow: ({ children }: { children: React.ReactNode }) => children,
    SegmentedButton,
    Text,
    DatePickerDialog: mockNative('dialog'),
    Switch: mockNative('androidSwitch'),
  };
});
jest.mock('@expo/ui/swift-ui', () => ({
  Host: ({ children }: { children: React.ReactNode }) => children,
  Text: () => null,
  Picker: mockNative('picker'),
  DatePicker: mockNative('datePicker'),
  Toggle: mockNative('toggle'),
}));
jest.mock('@expo/ui/jetpack-compose/modifiers', () => ({
  fillMaxWidth: jest.fn(),
  weight: jest.fn(),
  semantics: jest.fn(),
}));
jest.mock('@expo/ui/swift-ui/modifiers', () => ({
  accessibilityLabel: jest.fn(),
  environment: (key: string, value: string) => ({ key, value }),
  labelsHidden: jest.fn(),
  pickerStyle: jest.fn(),
  tag: jest.fn(),
  tint: jest.fn(),
}));

async function call(name: string, handler: string, ...args: unknown[]) {
  await act(() => (mockProps[name]?.[handler] as (...values: unknown[]) => void)(...args));
}

const DAY = parseIsoDate('2026-12-16');
const MIN = parseIsoDate('2026-12-04');
const MAX = parseIsoDate('2027-12-03');
const field = { label: 'Fecha', placeholder: 'Elegir', min: MIN, max: MAX };

beforeEach(async () => {
  await i18n.changeLanguage('es');
  for (const name of Object.keys(mockProps)) delete mockProps[name];
});

describe('clampDate', () => {
  it('keeps days inside the limits', () => {
    expect(clampDate(DAY, MIN, MAX)).toBe(DAY);
    expect(clampDate(parseIsoDate('2026-12-01'), MIN, MAX)).toBe(MIN);
    expect(clampDate(parseIsoDate('2028-01-01'), MIN, MAX)).toBe(MAX);
    expect(clampDate(DAY)).toBe(DAY);
  });
});

describe('DateField on Android', () => {
  async function open(onChange = jest.fn()) {
    await render(<AndroidDateField {...field} value={DAY} onChange={onChange} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Fecha' }));
    return onChange;
  }

  it('shows the placeholder until there is a value', async () => {
    await render(<AndroidDateField {...field} value={null} onChange={jest.fn()} />);
    expect(screen.getByText('Elegir')).toBeOnTheScreen();
    expect(mockProps.dialog).toBeUndefined();
  });

  it('gives the dialog the value in UTC and the limits as local days', async () => {
    await open();
    expect(mockProps.dialog?.initialDate).toBe('2026-12-16T00:00:00.000Z');
    const limits = mockProps.dialog?.selectableDates as { start: Date; end: Date };
    expect([limits.start.getMonth(), limits.start.getDate()]).toEqual([11, 4]);
    expect([limits.end.getFullYear(), limits.end.getDate()]).toEqual([2027, 3]);
    expect(mockProps.dialog?.confirmButtonLabel).toBe(i18n.t('actions.accept'));
  });

  it('reads the selected UTC midnight as that same day in any time zone', async () => {
    const onChange = await open();
    await call('dialog', 'onDateSelected', new Date('2026-12-16T00:00:00.000Z'));
    expect(onChange).toHaveBeenCalledWith('2026-12-16');
  });

  it('changes nothing when dismissed', async () => {
    const onChange = await open();
    await call('dialog', 'onDismissRequest');
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('DateField on iOS', () => {
  it('works in local days, in the app language', async () => {
    const onChange = jest.fn();
    await render(<IosDateField {...field} value={DAY} onChange={onChange} />);
    expect((mockProps.datePicker?.selection as Date).getDate()).toBe(16);
    expect(mockProps.datePicker?.modifiers).toContainEqual({ key: 'locale', value: 'es' });
    await call('datePicker', 'onDateChange', new Date(2026, 11, 17, 23, 30));
    expect(onChange).toHaveBeenCalledWith('2026-12-17');
  });

  it('fills an empty field with a day inside the limits', async () => {
    const onChange = jest.fn();
    const future = parseIsoDate('2999-01-01');
    await render(
      <IosDateField {...field} min={future} max={undefined} value={null} onChange={onChange} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Fecha' }));
    expect(onChange).toHaveBeenCalledWith(future);
  });
});

describe('SegmentedControl', () => {
  const options = [
    { value: 'now', label: 'Ahora' },
    { value: 'later', label: 'Programar' },
  ] as const;

  it('reports the chosen option on Android', async () => {
    const onChange = jest.fn();
    await render(
      <AndroidSegmentedControl
        label="¿Cuándo?"
        options={options}
        value="now"
        onChange={onChange}
      />,
    );
    await fireEvent.press(screen.getByText('Programar'));
    expect(onChange).toHaveBeenCalledWith('later');
  });

  it('reports the chosen option on iOS', async () => {
    const onChange = jest.fn();
    await render(
      <IosSegmentedControl label="¿Cuándo?" options={options} value="now" onChange={onChange} />,
    );
    expect(mockProps.picker?.selection).toBe('now');
    await call('picker', 'onSelectionChange', 'later');
    expect(onChange).toHaveBeenCalledWith('later');
  });
});

describe('Switch', () => {
  it('reports changes on both platforms', async () => {
    const onChange = jest.fn();
    await render(
      <>
        <AndroidSwitch label="Huella" value={false} onChange={onChange} />
        <IosSwitch label="Face ID" value={false} onChange={onChange} />
      </>,
    );
    await call('androidSwitch', 'onCheckedChange', true);
    await call('toggle', 'onIsOnChange', true);
    expect(onChange.mock.calls).toEqual([[true], [true]]);
  });
});
