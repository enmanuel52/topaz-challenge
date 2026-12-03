import { Platform } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { i18n } from '@/shared/i18n';

import { Avatar, initials } from '../Avatar';
import { Button } from '../Button';
import { ErrorState, StateMessage } from '../StateMessage';
import { TextField } from '../TextField';

describe('initials', () => {
  it.each([
    ['María Fernández', 'MF'],
    ['Ana Paula Souza', 'AS'],
    ['  lucas  ', 'L'],
    ['', ''],
  ])('%j → %j', (name, expected) => expect(initials(name)).toBe(expected));
});

describe('Button', () => {
  it('calls onPress', async () => {
    const onPress = jest.fn();
    await render(<Button label="Transferir" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Transferir' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it.each([{ loading: true }, { disabled: true }])('ignores presses when %j', async (props) => {
    const onPress = jest.fn();
    await render(<Button label="Transferir" onPress={onPress} {...props} />);
    const button = screen.getByRole('button', { name: 'Transferir' });
    await fireEvent.press(button);
    expect(button).toBeDisabled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it('is busy while loading', async () => {
    await render(<Button label="Transferir" onPress={jest.fn()} loading />);
    expect(screen.getByRole('button', { name: 'Transferir' })).toBeBusy();
  });
});

describe('TextField', () => {
  it('is found by its label and reports typing', async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="Correo" onChangeText={onChangeText} />);
    await fireEvent.changeText(screen.getByLabelText('Correo'), 'a@b.co');
    expect(onChangeText).toHaveBeenCalledWith('a@b.co');
  });

  it('announces its error', async () => {
    await render(<TextField label="Correo" error="Correo inválido" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Correo inválido');
  });

  it('keeps its own focus state and still calls onFocus and onBlur', async () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    await render(<TextField label="Correo" onFocus={onFocus} onBlur={onBlur} />);
    await fireEvent(screen.getByLabelText('Correo'), 'focus', {});
    await fireEvent(screen.getByLabelText('Correo'), 'blur', {});
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });
});

describe('TextField on Android', () => {
  const ios = Platform.OS;
  beforeEach(() => void (Platform.OS = 'android'));
  afterEach(() => void (Platform.OS = ios));

  it('is found by its label, announces its error and reports typing', async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="Correo" error="Correo inválido" onChangeText={onChangeText} />);
    await fireEvent.changeText(screen.getByLabelText('Correo'), 'a@b.co');
    expect(onChangeText).toHaveBeenCalledWith('a@b.co');
    expect(screen.getByRole('alert')).toHaveTextContent('Correo inválido');
  });
});

describe('Avatar', () => {
  it('is hidden from screen readers, which already read the name', async () => {
    await render(<Avatar name="María Fernández" />);
    expect(screen.queryByText('MF')).not.toBeOnTheScreen();
    expect(screen.getByText('MF', { includeHiddenElements: true })).toBeOnTheScreen();
  });
});

describe('StateMessage', () => {
  it('has no button without an action', async () => {
    await render(<StateMessage icon="search" title="Sin resultados" message="Prueba otro" />);
    expect(screen.getByText('Prueba otro')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });
});

describe('ErrorState', () => {
  it('retries in the app language', async () => {
    const onRetry = jest.fn();
    await i18n.changeLanguage('pt-BR');
    await render(<ErrorState onRetry={onRetry} />);
    await fireEvent.press(screen.getByRole('button', { name: i18n.t('actions.retry') }));
    expect(i18n.t('actions.retry')).toBe('Tentar novamente');
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
