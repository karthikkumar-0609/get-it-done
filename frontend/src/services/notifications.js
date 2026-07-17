const firedReminders = new Set();

export async function requestPermission() {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  const result = await Notification.requestPermission();
  return result === 'granted';
}

export function checkReminders(tasks) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const now = new Date();
  const currentMinute = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    now.getHours(),
    now.getMinutes()
  ).getTime();

  tasks.forEach((task) => {
    if (!task.reminder_time || task.status === 'completed') return;
    if (firedReminders.has(task.id)) return;

    const reminderTime = new Date(task.reminder_time);
    const reminderMinute = new Date(
      reminderTime.getFullYear(),
      reminderTime.getMonth(),
      reminderTime.getDate(),
      reminderTime.getHours(),
      reminderTime.getMinutes()
    ).getTime();

    if (currentMinute === reminderMinute) {
      firedReminders.add(task.id);
      new Notification('Task Reminder', {
        body: task.title,
        icon: '/favicon.ico',
        tag: `reminder-${task.id}`,
      });
    }
  });
}

export function clearFiredReminders() {
  firedReminders.clear();
}
