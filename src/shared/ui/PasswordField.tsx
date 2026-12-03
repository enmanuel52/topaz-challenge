import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { IconButton } from './IconButton';
import { TextField } from './TextField';

type PasswordFieldProps = Omit<
  React.ComponentProps<typeof TextField>,
  'secureTextEntry' | 'trailing' | 'multiline'
>;

export function PasswordField(props: PasswordFieldProps) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      autoComplete="current-password"
      textContentType="password"
      {...props}
      secureTextEntry={!isVisible}
      trailing={
        <IconButton
          icon={isVisible ? 'eyeOff' : 'eye'}
          color="textSecondary"
          label={t(isVisible ? 'password.hide' : 'password.show')}
          onPress={() => setIsVisible((visible) => !visible)}
        />
      }
    />
  );
}
