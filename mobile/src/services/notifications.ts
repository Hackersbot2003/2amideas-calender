import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { CalendarEvent } from '../types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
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

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } =
        await Notifications.requestPermissionsAsync();

      finalStatus = status;
    }

    return finalStatus === 'granted';
  }

  async getPushToken(): Promise<string | null> {
    try {
      const { data } =
        await Notifications.getExpoPushTokenAsync();

      return data;
    } catch (error) {
      console.error('Push token error:', error);
      return null;
    }
  }

  async scheduleEventReminder(
    event: CalendarEvent
  ): Promise<string | null> {
    try {
      const [hours, minutes] =
        event.startTime.split(':').map(Number);

      const eventDate = new Date(event.startDate);

      eventDate.setHours(hours, minutes, 0, 0);

      const reminderMinutes =
        event.reminderBefore || 15;

      const reminderTime = new Date(
        eventDate.getTime() -
          reminderMinutes * 60 * 1000
      );

      // Don't schedule past notifications
      if (reminderTime <= new Date()) {
        return null;
      }

      const id =
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `⏰ ${event.title}`,
            body: `Starts in ${reminderMinutes} minutes`,
            data: {
              eventId: event._id,
            },
            color: event.color || '#6366f1',
            sound: true,
          },

          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: reminderTime,
          },
        });

      return id;
    } catch (err) {
      console.error(
        'Schedule notification error:',
        err
      );

      return null;
    }
  }

  async cancelNotification(id: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch (error) {
      console.error('Cancel notification error:', error);
    }
  }

  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error(
        'Cancel all notifications error:',
        error
      );
    }
  }

  async getScheduledNotifications() {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error(
        'Get notifications error:',
        error
      );

      return [];
    }
  }

  async sendLocalNotification(
    title: string,
    body: string,
    data?: any
  ) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
        },

        trigger: null,
      });
    } catch (error) {
      console.error(
        'Local notification error:',
        error
      );
    }
  }
}

export default new NotificationService();