export function localDate(offset = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

const shortDate = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short' });

export function dateLabel(date: string, today: string) {
  if (date === today) {
    return 'Сегодня';
  }

  if (date === localDate(1)) {
    return 'Завтра';
  }

  return shortDate.format(new Date(`${date}T12:00:00`)).replace('.', '');
}
