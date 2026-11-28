import { Alert, Platform } from 'react-native';

/**
 * Dialog konfirmasi lintas platform.
 * React Native Web tidak menampilkan Alert.alert, sehingga di web
 * otomatis memakai window.confirm agar aksi penting (seperti hapus) tetap bekerja.
 */
export function confirmDialog({
  title,
  message,
  confirmText = 'Ya',
  cancelText = 'Batal',
  destructive = false,
  onConfirm,
}) {
  if (Platform.OS === 'web') {
    const promptText = message ? `${title}\n\n${message}` : title;
    if (typeof window !== 'undefined' && window.confirm(promptText)) {
      onConfirm?.();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: cancelText, style: 'cancel' },
    {
      text: confirmText,
      style: destructive ? 'destructive' : 'default',
      onPress: onConfirm,
    },
  ]);
}

/**
 * Notifikasi sederhana lintas platform (web & mobile).
 */
export function notifyDialog({ title, message, buttonText = 'OK', onDismiss }) {
  if (Platform.OS === 'web') {
    const text = message ? `${title}\n\n${message}` : title;
    if (typeof window !== 'undefined') {
      window.alert(text);
    }
    onDismiss?.();
    return;
  }

  Alert.alert(title, message, [{ text: buttonText, onPress: onDismiss }]);
}
