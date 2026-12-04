import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export type BiometricMethod = 'faceId' | 'touchId' | 'fingerprint';

export const iconOf = (method: BiometricMethod) => (method === 'faceId' ? 'faceId' : 'fingerprint');

/** How this device can check who the user is, or null when it cannot. */
export async function biometricMethod(): Promise<BiometricMethod | null> {
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (level !== LocalAuthentication.SecurityLevel.BIOMETRIC_STRONG) return null;
    if (Platform.OS === 'android') return 'fingerprint';
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    return types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
      ? 'faceId'
      : 'touchId';
  } catch {
    return null;
  }
}

export type BiometricResult = 'success' | 'cancelled' | 'failed' | 'locked_out' | 'unavailable';

type Prompt = { message: string; cancelLabel: string };

/** Biometrics only: the device's PIN is not accepted instead. */
export async function authenticate({ message, cancelLabel }: Prompt): Promise<BiometricResult> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: message,
      cancelLabel,
      disableDeviceFallback: true,
      fallbackLabel: '',
      biometricsSecurityLevel: 'strong',
    });
    return result.success ? 'success' : toResult(result.error);
  } catch {
    return 'failed';
  }
}

function toResult(error: LocalAuthentication.LocalAuthenticationError): BiometricResult {
  switch (error) {
    case 'user_cancel':
    case 'app_cancel':
    case 'system_cancel':
    case 'user_fallback':
      return 'cancelled';
    case 'lockout':
      return 'locked_out';
    case 'not_enrolled':
    case 'not_available':
    case 'passcode_not_set':
      return 'unavailable';
    default:
      return 'failed';
  }
}
