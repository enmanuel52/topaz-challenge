import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { useAnnounce } from '@/shared/hooks/useAnnounce';

import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type StateMessageProps = {
  icon: IconName;
  title: string;
  message?: string;
  action?: { label: string; onPress: () => void };
};

/** Empty states, announced to screen readers when they appear. */
export function StateMessage({ icon, title, message, action }: StateMessageProps) {
  useAnnounce(message ? `${title}. ${message}` : title);

  return (
    <View className="items-center gap-2 px-6 py-10" accessibilityLiveRegion="polite">
      <Icon name={icon} color="textSecondary" size={32} />
      <Text variant="headline" className="text-center">
        {title}
      </Text>
      {message ? (
        <Text variant="caption" color="secondary" className="text-center">
          {message}
        </Text>
      ) : null}
      {action ? <Button variant="plain" label={action.label} onPress={action.onPress} /> : null}
    </View>
  );
}

type ErrorStateProps = { message?: string; onRetry: () => void };

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <StateMessage
      icon="error"
      title={t('errors.title')}
      message={message ?? t('errors.unexpected')}
      action={{ label: t('actions.retry'), onPress: onRetry }}
    />
  );
}
