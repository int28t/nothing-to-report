const plurals = new Intl.PluralRules('ru');

function count(value, one, few, many) {
  const forms = { one, few, many };
  return value + ' ' + forms[plurals.select(value)];
}

function duration(ms) {
  if (ms < 1000) return 'меньше секунды';
  const seconds = Math.floor(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [
    hours && count(hours, 'час', 'часа', 'часов'),
    minutes && count(minutes, 'минуту', 'минуты', 'минут'),
    seconds % 60 && count(seconds % 60, 'секунду', 'секунды', 'секунд'),
  ].filter(Boolean).join(' ');
}

const observations = [
  'вы ждали окончания сборки. Разработчик тоже. Вам за это хотя бы платят.',
  'вы изучали первый слайд. По итогам встречи назначили встречу по второму.',
  'вы ждали, пока прогреется кофемашина. За это время сотрудник успел согреть кружку руками.',
  'вы наблюдали за работой охранника. Охранник подтвердил, что всё это время наблюдал за вами.',
];

export function formatReport({ elapsedMs, switches, viewMs }) {
  if (!switches && elapsedMs < 1000) return 'Вы успели только сесть.';
  if (!switches) return 'Вы следили за всеми сразу. Никто не решился.';

  const longest = Math.max(...viewMs);
  const changes = count(switches, 'раз', 'раза', 'раз');
  const summary = `За ${duration(elapsedMs)} вы переключили камеры ${changes}.`;
  return summary + '\n\n' + duration(longest) + ' ' + observations[viewMs.indexOf(longest)];
}
