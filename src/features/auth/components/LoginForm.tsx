import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, Pressable, View } from 'react-native';

import {
  Button,
  FormMessage,
  Group,
  PasswordField,
  Text,
  TextField,
  type TextFieldHandle,
} from '@/shared/ui';

import { useCountdown } from '../hooks/useCountdown';
import { useSignIn } from '../hooks/useSignIn';
import { credentialsSchema, type Credentials, type CredentialsError } from '../model/credentials';
import { toLoginError, type LoginError } from '../model/loginError';
import { useSessionStore } from '../model/sessionStore';
import { BiometricSignIn } from './BiometricSignIn';

export function LoginForm() {
  const { t } = useTranslation(['auth', 'common']);
  const signIn = useSignIn();
  const passwordRef = useRef<TextFieldHandle>(null);
  const [error, setError] = useState<LoginError | null>(null);
  const { secondsLeft, start: startCountdown } = useCountdown();
  const endReason = useSessionStore((state) => state.endReason);

  const { control, handleSubmit, formState } = useForm<Credentials>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: '', password: '' },
  });
  const { isSubmitting } = formState;
  const isBlocked = secondsLeft > 0;

  const submit = handleSubmit(async (credentials) => {
    setError(null);
    try {
      await signIn(credentials);
    } catch (reason) {
      const loginError = toLoginError(reason);
      setError(loginError);
      if (loginError?.kind === 'blocked') startCountdown(loginError.seconds);
    }
  });

  // The keyboard's button can be pressed while the form's is disabled.
  const submitOnce = () => {
    if (!isSubmitting && !isBlocked) void submit();
  };

  function fieldError(name: keyof Credentials): string | undefined {
    const message = formState.errors[name]?.message as CredentialsError | undefined;
    return message && t(`errors.${message}`);
  }

  function formMessage(): string | undefined {
    switch (error?.kind) {
      case 'credentials':
        return t('errors.credentials');
      case 'blocked':
        // The count on the button changes every second. This text does not, or it would be
        // announced every second.
        return isBlocked ? t('errors.blocked', { count: error.seconds }) : undefined;
      case 'network':
        return t('common:errors.network');
      case 'unexpected':
        return t('common:errors.unexpected');
      default:
        return undefined;
    }
  }

  function endMessage(): string | undefined {
    if (endReason === 'unauthorized') return t('expired');
    if (endReason === 'locked') return t('locked');
    return undefined;
  }

  const endNotice = endMessage();
  const areWrong = error?.kind === 'credentials';
  const clearError = () => setError((current) => (current?.kind === 'blocked' ? current : null));

  return (
    <View className="flex-1 gap-8">
      <View className="gap-2.5">
        <Group>
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <TextField
                label={t(Platform.OS === 'ios' ? 'emailShort' : 'email')}
                value={field.value}
                onChangeText={(text) => {
                  clearError();
                  field.onChange(text);
                }}
                onBlur={field.onBlur}
                error={fieldError('email')}
                invalid={areWrong}
                separator
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="username"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => passwordRef.current?.focus()}
                editable={!isSubmitting}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <PasswordField
                ref={passwordRef}
                label={t('password')}
                value={field.value}
                onChangeText={(text) => {
                  clearError();
                  field.onChange(text);
                }}
                onBlur={field.onBlur}
                error={fieldError('password')}
                invalid={areWrong}
                returnKeyType="go"
                onSubmitEditing={submitOnce}
                editable={!isSubmitting}
              />
            )}
          />
        </Group>
        <FormMessage message={formMessage()} />
        {endNotice && !error ? <FormMessage message={endNotice} tone="secondary" /> : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => Alert.alert(t('forgot.title'), t('forgot.message'))}
          className="min-h-[44px] justify-center px-1 ios:self-end android:min-h-[48px] android:self-start active:opacity-60"
        >
          <Text variant="caption" color="accent" className="android:font-medium">
            {t('forgot.link')}
          </Text>
        </Pressable>
      </View>

      <View className="mt-auto gap-3">
        <Button
          label={isBlocked ? t('submitIn', { count: secondsLeft }) : t('submit')}
          onPress={submitOnce}
          loading={isSubmitting}
          disabled={isBlocked}
        />
        <BiometricSignIn disabled={isSubmitting} />
      </View>
    </View>
  );
}
