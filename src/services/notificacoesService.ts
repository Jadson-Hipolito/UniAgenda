
import * as Notifications from 'expo-notifications';

export async function solicitarPermissaoNotificacoes(): Promise<boolean> {
  console.log('[NOTIFICAÇÃO] Verificando permissões');

  const { status: atual } = await Notifications.getPermissionsAsync();

  console.log('[NOTIFICAÇÃO] Status atual:', atual);

  if (atual === 'granted') {
    return true;
  }

  const { status } = await Notifications.requestPermissionsAsync();

  console.log('[NOTIFICAÇÃO] Status solicitado:', status);

  return status === 'granted';
}

export async function agendarNotificacao(
  titulo: string,
  mensagem: string,
  data: Date
): Promise<string> {
  console.log('[NOTIFICAÇÃO] Entrou no serviço');

  const permitido = await solicitarPermissaoNotificacoes();

  console.log('[NOTIFICAÇÃO] Permissão:', permitido);

  if (!permitido) {
    throw new Error('Permissão para notificações não concedida.');
  }

  if (data.getTime() <= Date.now()) {
    throw new Error('A data da notificação deve estar no futuro.');
  }

  console.log('[NOTIFICAÇÃO] Chamando scheduleNotificationAsync');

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

  console.log('[NOTIFICAÇÃO] Agendada:', id);

  return id;
}
