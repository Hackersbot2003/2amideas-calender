import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { CalendarEvent } from '../types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

class NotificationService {
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'AI Calendar',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#6366f1',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  }

  async getPushToken(): Promise<string | null> {
    try {
      const { data } = await Notifications.getExpoPushTokenAsync();
      return data;
    } catch {
      return null;
    }
  }

  async scheduleEventReminder(event: CalendarEvent): Promise<string | null> {
    try {
      const [hours, minutes] = event.startTime.split(':').map(Number);
      const eventDate = new Date(event.startDate);
      eventDate.setHours(hours, minutes, 0, 0);

      const reminderTime = new Date(eventDate.getTime() - (event.reminderBefore || 15) * 60 * 1000);

      if (reminderTime <= new Date()) return null;

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: `⏰ ${event.title}`,
          body: `Starts in ${event.reminderBefore} minutes`,
          data: { eventId: event._id },
          color: event.color || '#6366f1',
        },
        trigger: { date: reminderTime },
      });

      return id;
    } catch (err) {
      console.error('Schedule notification error:', err);
      return null;
    }
  }

  async cancelNotification(id: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(id);
  }

  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  async getScheduledNotifications() {
    return await Notifications.getAllScheduledNotificationsAsync();
  }

  async sendLocalNotification(title: string, body: string, data?: any) {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data },
      trigger: null, // immediate
    });
  }
}

export default new NotificationService();
