// ====== КОНСТАНТЫ ======
// Игровое время в базовом (зимнем) режиме: UTC+1
// При включённой галочке «Зимнее время (+1 час)» игра переходит на UTC+2
const GAME_UTC_WINTER = 1; // базовое (как сейчас, зима)
const GAME_UTC_SUMMER = 2; // после перевода часов (лето)

/**
 * Пересчёт игрового времени в локальное для выбранного пояса.
 * @param {string} gameTimeStr - "HH:MM" или "HH:MM-HH:MM"
 * @param {number} targetOffset - смещение пояса от UTC (Москва = 3)
 * @param {boolean} winterTime - true = зима (игра UTC+1), false = лето (игра UTC+2)
 */

// Часовые пояса (смещение от UTC)
const timezones = [
    { id: 'UTC-12', city: 'Киритимати (UTC-12)', offset: -12 },
    { id: 'UTC-11', city: 'Паго-Паго (UTC-11)', offset: -11 },
    { id: 'UTC-10', city: 'Гонолулу (UTC-10)', offset: -10 },
    { id: 'UTC-9', city: 'Анкоридж (UTC-9)', offset: -9 },
    { id: 'UTC-8', city: 'Лос-Анджелес (UTC-8)', offset: -8 },
    { id: 'UTC-7', city: 'Денвер (UTC-7)', offset: -7 },
    { id: 'UTC-6', city: 'Чикаго (UTC-6)', offset: -6 },
    { id: 'UTC-5', city: 'Нью-Йорк (UTC-5)', offset: -5 },
    { id: 'UTC-4', city: 'Каракас (UTC-4)', offset: -4 },
    { id: 'UTC-3', city: 'Буэнос-Айрес (UTC-3)', offset: -3 },
    { id: 'UTC-2', city: 'Фернанду-ди-Норонья (UTC-2)', offset: -2 },
    { id: 'UTC-1', city: 'Азорские острова (UTC-1)', offset: -1 },
    { id: 'UTC+0', city: 'Лондон (UTC+0)', offset: 0 },
    { id: 'UTC+1', city: 'Париж (UTC+1)', offset: 1 },
    { id: 'UTC+2', city: 'Афины (UTC+2)', offset: 2 },
    { id: 'UTC+3', city: 'Москва (UTC+3)', offset: 3 },
    { id: 'UTC+4', city: 'Дубай (UTC+4)', offset: 4 },
    { id: 'UTC+5', city: 'Ташкент (UTC+5)', offset: 5 },
    { id: 'UTC+6', city: 'Астана (UTC+6)', offset: 6 },
    { id: 'UTC+7', city: 'Бангкок (UTC+7)', offset: 7 },
    { id: 'UTC+8', city: 'Пекин (UTC+8)', offset: 8 },
    { id: 'UTC+9', city: 'Токио (UTC+9)', offset: 9 },
    { id: 'UTC+10', city: 'Сидней (UTC+10)', offset: 10 },
    { id: 'UTC+11', city: 'Нумеа (UTC+11)', offset: 11 },
    { id: 'UTC+12', city: 'Окленд (UTC+12)', offset: 12 }
];

// Расписание в игровом времени (без учёта сезона)
const schedule = [
    {
        day: 'Понедельник',
        icon: '📅',
        events: [
            { time: '00:00-23:59', name: 'День настройки на новую неделю', desc: 'Свободный день, никаких забот.' }
        ]
    },
    {
        day: 'Вторник',
        icon: '⚔️',
        events: [
            { time: '20:00-21:00', name: 'KVM', desc: 'Обязательное участие для всех 40+', mandatory: true },
            { time: '00:00-23:59', name: 'Бесконечная Башня', desc: 'Можно пройти в любое время в течение дня.', optional: true }
        ]
    },
    {
        day: 'Среда',
        icon: '🧙‍♂️',
        events: [
            { time: 'В течение дня', name: 'Иллюзия Испытания (Бафомет)', desc: 'Лидеры гильдии помогают пройти все этапы.', optional: true },
            { time: '20:00-20:30', name: 'Адская аркада', desc: 'По желанию. Говорят, можно набрать ресурсов на 150к кристаллов.', optional: true }
        ]
    },
    {
        day: 'Четверг',
        icon: '⚔️',
        events: [
            { time: '20:00-21:00', name: 'KVM', desc: 'Обязательное участие для всех 40+', mandatory: true },
            { time: '00:00-23:59', name: 'Бесконечная Башня', desc: 'Можно пройти в любое время в течение дня.', optional: true }
        ]
    },
    {
        day: 'Пятница',
        icon: '🔥',
        events: [
            { time: '20:00-20:30', name: 'Адская аркада', desc: 'По желанию. Говорят, можно набрать ресурсов на 150к кристаллов.', optional: true }
        ]
    },
    {
        day: 'Суббота',
        icon: '🏰',
        events: [
            { time: '20:30-21:15', name: 'GVG', desc: 'По желанию. Самостоятельно набираете 600+ очков.', optional: true },
            { time: '00:00-23:59', name: 'Бесконечная Башня', desc: 'Можно пройти в любое время в течение дня.', optional: true }
        ]
    },
    {
        day: 'Воскресенье',
        icon: '🌍',
        events: [
            { time: '19:00-19:20', name: 'Иномир', desc: 'Ивент в другом мире.', mandatory: true },
            { time: '20:00-21:00', name: 'KVM', desc: 'Обязательное участие для всех 40+', mandatory: true },
            { time: '00:00-23:59', name: 'Бесконечная Башня', desc: 'Можно пройти в любое время в течение дня.', optional: true }
        ]
    }
];

// ====== ЛОГИКА ПЕРЕСЧЁТА ======
/**
 * Пересчитывает игровое время в целевой часовой пояс.
 * @param {string} gameTimeStr - время в формате "HH:MM" или "HH:MM-HH:MM" (игровое)
 * @param {number} targetOffset - смещение целевого пояса от UTC (например, Москва = 3)
 * @param {boolean} winterTime - если true, игровое время = GMT+3, иначе GMT+2
 * @returns {string} пересчитанное время или исходная строка, если это текстовое описание
 */
function convertGameTime(gameTimeStr, targetOffset, winterTime) {
    // Текстовые описания ("В течение дня") не трогаем
    if (/[А-Яа-я]/.test(gameTimeStr)) return gameTimeStr;

    // Игровое смещение от UTC
    const gameUtc = winterTime ? GAME_UTC_WINTER : GAME_UTC_SUMMER;
    // Итоговый сдвиг: локальное = игровое - gameUtc + targetOffset
    const totalShift = targetOffset - gameUtc;

    const parts = gameTimeStr.split('-');
    const converted = parts.map(part => {
        const [h, m] = part.trim().split(':').map(Number);
        let local = h + totalShift;
        local = ((local % 24) + 24) % 24;
        return `${String(local).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    });

    return converted.join(' - ');
}

// ====== ОТРИСОВКА ======
function renderSchedule(targetOffset, winterTime) {
    const container = document.getElementById('scheduleContainer');
    container.innerHTML = '';

    schedule.forEach(day => {
        const dayCard = document.createElement('div');
        dayCard.className = 'day-card';

        const dayHeader = document.createElement('div');
        dayHeader.className = 'day-header';
        dayHeader.innerHTML = `
            <span class="day-icon">${day.icon}</span>
            <span class="day-title">${day.day}</span>
        `;
        dayCard.appendChild(dayHeader);

        const eventsContainer = document.createElement('div');
        eventsContainer.className = 'day-events';

        day.events.forEach(event => {
            const eventRow = document.createElement('div');
            eventRow.className = 'event-row';

            const convertedTime = convertGameTime(event.time, targetOffset, winterTime);

            let badge = '';
            if (event.mandatory) badge = '<span class="badge-mandatory">Обязательно</span>';
            else if (event.optional) badge = '<span class="badge-optional">По желанию</span>';

            eventRow.innerHTML = `
                <div class="event-time">${convertedTime}</div>
                <div class="event-info">
                    <span class="event-name">${event.name} ${badge}</span>
                    <span class="event-desc">${event.desc}</span>
                </div>
            `;
            eventsContainer.appendChild(eventRow);
        });

        dayCard.appendChild(eventsContainer);
        container.appendChild(dayCard);
    });
}

function updateTimezoneInfo(offset, winterTime) {
    const infoElement = document.getElementById('timezoneInfo');
    const gameUtc = winterTime ? GAME_UTC_WINTER : GAME_UTC_SUMMER;
    const moscowOffset = 3;

    const diffMoscow = offset - moscowOffset;
    let diffMoscowText;
    if (diffMoscow > 0) diffMoscowText = `+${diffMoscow} ч. к Москве`;
    else if (diffMoscow < 0) diffMoscowText = `${diffMoscow} ч. к Москве`;
    else diffMoscowText = 'как в Москве';

    const diffGame = offset - gameUtc;
    let diffGameText;
    if (diffGame > 0) diffGameText = `+${diffGame} ч. к игровому`;
    else if (diffGame < 0) diffGameText = `${diffGame} ч. к игровому`;
    else diffGameText = 'совпадает с игровым';

    const modeText = winterTime
        ? 'Зимнее время: игра UTC+1 (разница с Москвой 2 ч)'
        : 'Летнее время: игра UTC+2 (разница с Москвой 1 ч)';

    infoElement.innerHTML = `${modeText} · Ваше время ${diffMoscowText} (${diffGameText})`;
}


// ====== РАСКРЫВАЮЩИЕСЯ БЛОКИ ======
function setupToggle(buttonId, detailsId, defaultText) {
    const btn = document.getElementById(buttonId);
    const details = document.getElementById(detailsId);
    if (!btn || !details) return;

    btn.addEventListener('click', () => {
        details.classList.toggle('show');
        const isOpen = details.classList.contains('show');
        btn.textContent = isOpen ? '❌ Скрыть подробности' : defaultText;
    });
}

// ====== ИНИЦИАЛИЗАЦИЯ ======
document.addEventListener('DOMContentLoaded', () => {
    const select = document.getElementById('timezoneSelect');
    const winterCheckbox = document.getElementById('winterTimeCheckbox');

    timezones.forEach(tz => {
        const option = document.createElement('option');
        option.value = tz.offset;
        option.textContent = `${tz.city} (GMT${tz.offset >= 0 ? '+' : ''}${tz.offset})`;
        select.appendChild(option);
    });

    select.value = 3; // Москва по умолчанию
    winterCheckbox.checked = true; // Зимнее время по умолчанию

    const refresh = () => {
        const offset = parseInt(select.value);
        const winter = winterCheckbox.checked;
        renderSchedule(offset, winter);
        updateTimezoneInfo(offset, winter);
    };

    refresh();

    select.addEventListener('change', refresh);
    winterCheckbox.addEventListener('change', refresh);

    setupToggle('kvmToggle', 'kvmDetails', '❓ Подробнее про KVM');
    setupToggle('illusionToggle', 'illusionDetails', '❓ Подробнее про Иллюзию Испытания');
    setupToggle('gvgToggle', 'gvgDetails', '❓ Подробнее про GVG');
});