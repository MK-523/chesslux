import { Audio } from "expo-av";
import * as Haptics from "expo-haptics";

export type FeedbackKind = "move" | "success" | "error";
export type FeedbackPreferences = { haptics: boolean; sounds: boolean };

const MOVE_TONE =
  "data:audio/wav;base64,UklGRtwBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YbgBAACAkZ6inpKBb2JdYGx9j5yin5SDcWNdX2p7jZuioJWFc2VdX2l5i5qioZeHdWZdXmd3iZihoZmJd2heXWZ1h5ehopqLeWlfXWRzhJWgopuNfGtgXWNxgpOfop2Pfm1hXWJvgJGeo56RgG9iXWFtfo+dop+TgnFjXWBrfI2boqCVhHNkXV9peYuaoqGXh3VmXV5od4mZoaGYiXdnXl1mdYeXoaKai3lpX11lc4WVoKKbjXtqX11jcYOUn6Kcj31sYF1ib4GSnqKekYBuYV1hbX6QnaKfk4JwY11ga3yOnKKglYRyZF1fanqMmqKgloZ0ZV1eaHiKmaKhmIh2Z15eZnaIl6GimYp4aF5dZXSGlqCim4x7al9dZHKDlJ+inI59bGBdYnCBkp6inZB/bmFdYW5/kJ2inpKBcGJdYGx9jpyin5SDcmRdX2p7jJuioJaGdGVdXmh4ipmioZeIdmZeXmd2iJihopmKeGheXWV0hpagopqMempfXWRyhJWgopyOfGtgXWNwgpOfop2Qfm1hXWFuf5Geop6SgW9iXWBsfY+cop+Ug3FjXV9qe42boqCVhXNlXV9peYuaog==";

async function playHaptic(kind: FeedbackKind): Promise<void> {
  if (kind === "success") {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    return;
  }
  if (kind === "error") {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    return;
  }
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

async function playSound(): Promise<void> {
  const { sound } = await Audio.Sound.createAsync(
    { uri: MOVE_TONE },
    { shouldPlay: true, volume: 0.18 }
  );
  setTimeout(() => sound.unloadAsync().catch(() => undefined), 500);
}

export async function provideFeedback(
  kind: FeedbackKind,
  preferences: FeedbackPreferences
): Promise<void> {
  const tasks: Promise<void>[] = [];
  if (preferences.haptics) tasks.push(playHaptic(kind));
  if (preferences.sounds) tasks.push(playSound());
  await Promise.allSettled(tasks);
}
