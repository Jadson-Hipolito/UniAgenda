
import * as Notifications from 'expo-notifications';

export async function solicitarPermissaoNotificacoes(): Promise<boolean> {
  const { status: atual } = await Notifications.getPermissionsAsync();

  if (atual === 'granted') {
    return true;
  }

  const { status } = await Notifications.requestPermissionsAsync();

  return status === 'granted';
}

export async function agendarNotificacao(
  titulo: string,
  mensagem: string,
  data: Date
): Promise<string> {
  const permitido = await solicitarPermissaoNotificacoes();

  if (!permitido) {
    throw new Error('Permissão para notificações não concedida.');
  }

  if (data.getTime() <= Date.now()) {
    throw new Error('A data da notificação deve estar no futuro.');
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: titulo,
      body: mensagem,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: data,
    },
  });

  return id;
}

export async function cancelarNotificacao(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}
