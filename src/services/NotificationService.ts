import { LocalNotifications, ScheduleOptions } from '@capacitor/local-notifications';
import { Appointment } from '../firebase/appointments';

export class NotificationService {
  // Solicitar permisos para notificaciones
  static async requestPermissions(): Promise<boolean> {
    try {
      const result = await LocalNotifications.requestPermissions();
      return result.display === 'granted';
    } catch (error) {
      console.error('Error al solicitar permisos de notificación:', error);
      return false;
    }
  }

  // Programar notificación para una cita (optimizado)
  static async scheduleAppointmentReminder(appointment: Appointment): Promise<void> {
    try {
      // Verificar permisos de forma no bloqueante
      const hasPermission = await this.requestPermissions().catch(() => false);
      if (!hasPermission) {
        console.warn('No se tienen permisos para notificaciones');
        return;
      }

      // Calcular la fecha de notificación (15 minutos antes)
      const appointmentDateTime = new Date(appointment.date);
      const [hours, minutes] = appointment.time.split(':');
      appointmentDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      const notificationTime = new Date(appointmentDateTime.getTime() - 15 * 60 * 1000);
      
      // Solo programar si la notificación es en el futuro
      if (notificationTime <= new Date()) {
        console.warn('La cita es muy pronto para programar notificación');
        return;
      }

      const notificationId = Date.now(); // Usar timestamp como ID simple

      const notification: ScheduleOptions = {
        notifications: [
          {
            title: '🏥 Recordatorio de Cita Médica',
            body: `Tu cita es en 15 minutos. Motivo: ${appointment.reason}`,
            id: notificationId,
            schedule: { at: notificationTime },
            sound: 'beep.wav',
            smallIcon: 'ic_stat_icon_config_sample',
            iconColor: '#1976d2',
            attachments: undefined,
            actionTypeId: '',
            extra: {
              appointmentId: appointment.id,
              type: 'appointment_reminder'
            }
          }
        ]
      };

      await LocalNotifications.schedule(notification);
      console.log('Notificación programada para:', notificationTime);
      
    } catch (error) {
      console.error('Error al programar notificación:', error);
      // No lanzar error para no afectar el guardado principal
    }
  }

  // Cancelar notificación de una cita
  static async cancelAppointmentReminder(appointmentId: string): Promise<void> {
    try {
      const notificationId = parseInt(appointmentId.replace(/[^0-9]/g, '') || '1');
      await LocalNotifications.cancel({
        notifications: [{ id: notificationId }]
      });
      console.log('Notificación cancelada para la cita:', appointmentId);
    } catch (error) {
      console.error('Error al cancelar notificación:', error);
    }
  }

  // Mostrar notificación inmediata (para confirmaciones)
  static async showImmediateNotification(title: string, body: string): Promise<void> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return;

      const notification: ScheduleOptions = {
        notifications: [
          {
            title,
            body,
            id: Date.now(),
            schedule: { at: new Date(Date.now() + 1000) }, // 1 segundo después
            sound: 'beep.wav',
            smallIcon: 'ic_stat_icon_config_sample',
            iconColor: '#4caf50',
            attachments: undefined,
            actionTypeId: '',
            extra: {
              type: 'immediate'
            }
          }
        ]
      };

      await LocalNotifications.schedule(notification);
    } catch (error) {
      console.error('Error al mostrar notificación inmediata:', error);
    }
  }

  // Obtener notificaciones pendientes
  static async getPendingNotifications(): Promise<any[]> {
    try {
      const result = await LocalNotifications.getPending();
      return result.notifications;
    } catch (error) {
      console.error('Error al obtener notificaciones pendientes:', error);
      return [];
    }
  }

  // Limpiar todas las notificaciones
  static async clearAllNotifications(): Promise<void> {
    try {
      await LocalNotifications.cancel({ notifications: [] });
      console.log('Todas las notificaciones han sido canceladas');
    } catch (error) {
      console.error('Error al limpiar notificaciones:', error);
    }
  }
}
