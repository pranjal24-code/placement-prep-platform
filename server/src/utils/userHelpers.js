export function sanitizeUser(userDoc) {
  const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  return obj;
}

export function updateActivityStreak(user) {
  const today = new Date().toISOString().slice(0, 10);
  if (user.lastActiveDate === today) return;

  const prev = new Date(user.lastActiveDate || today);
  const curr = new Date(today);
  const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    user.streakDays = (user.streakDays || 0) + 1;
  } else if (diffDays > 1) {
    user.streakDays = 1;
  }
  user.lastActiveDate = today;
}
