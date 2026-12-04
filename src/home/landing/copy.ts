// Copy for the redesigned homepage. Venue names, hours, tags and schedules
// come from the existing datasets and planners, never from this file.
import type { Language } from '../../i18n';

type Copy = {
  eyebrow: string;
  title: string;
  intro: string;
  primary: string; // Must stay equal to workspaceCopy.build: the web QA clicks it.
  primaryNote: string;
  secondary: string;
  facts: [string, string, string];
  stub: string;
  stubLabel: string;
  stubSlack: string;
  photo: string;
  credit: string;
  continueTitle: string;
  continueCase: string;
  continueCity: string;
  continueOpen: string;
  howEyebrow: string;
  howTitle: string;
  howIntro: string;
  steps: { title: string; text: string }[];
  arrival: string;
  wait: string;
  min: string;
  otherTheme: string;
  exitAt: string;
  slack: string;
  overBy: string;
  venuesEyebrow: string;
  venuesTitle: string;
  venuesIntro: string;
  all: string;
  openToday: string;
  outdoors: string;
  closedToday: string;
  bySession: string;
  toConfirm: string;
  checked: string;
  onMap: string;
  allPlaces: string;
  miniature: string;
  walksEyebrow: string;
  walksTitle: string;
  walksIntro: string;
  walks: { title: string; text: string }[];
  from: string;
  finish: string;
  walking: string;
  km: string;
  openWalk: string;
  walkBusy: string;
  noWalk: string;
  estimate: string;
  labEyebrow: string;
  labTitle: string;
  labText: string;
  reach: string;
  optimal: string;
  modes: [string, string, string];
  openLab: string;
  lateDemo: string;
  casePlanner: string;
  report: string;
  footerAbout: string;
  footerNav: string;
  footerData: string;
  footerProject: string;
  nav: [string, string, string, string, string, string];
  osm: string;
  photoCredit: string;
  hoursCredit: string;
  repo: string;
  team: string;
  version: string;
};

export const landingCopy: Record<Language, Copy> = {
  ru: {
    eyebrow: 'Астана · Казахстан',
    title: 'Город,\nрасписанный\nпо минутам',
    intro:
      'SAPAR собирает музеи, театры и площади Астаны в прогулку, которая действительно помещается в ваше время: с часами работы, дорогой и ожиданием.',
    primary: 'Построить маршрут',
    primaryNote: 'Учебный квартал по правилам кейса',
    secondary: 'Исследовать Астану',
    facts: ['мест в каталоге', 'с проверенными часами', 'тем для прогулки'],
    stub: 'Пример расчёта',
    stubLabel: '10:00 · музыка · 60 мин',
    stubSlack: 'запас',
    photo: 'Вид от Дворца мира и согласия на Ак Орду',
    credit: 'Фото: Jjm2311, CC BY-SA 4.0',
    continueTitle: 'Прогулка продолжается',
    continueCase: 'Учебный квартал',
    continueCity: 'Астана',
    continueOpen: 'Вернуться к прогулке',
    howEyebrow: 'Как это работает',
    howTitle: 'Три шага от свободного часа до точного маршрута',
    howIntro:
      'Ниже — настоящий расчёт планировщика на данных учебного квартала, а не иллюстрация.',
    steps: [
      {
        title: 'Скажите, сколько у вас времени',
        text: 'Время старта, бюджет в минутах и интересы. Можно выбрать несколько тем.',
      },
      {
        title: 'SAPAR проверяет каждую минуту',
        text: 'Часы работы, переходы и ожидание. Визит должен целиком поместиться до закрытия.',
      },
      {
        title: 'Идите и пересчитывайте на ходу',
        text: 'Задержались? Отметьте фактический выход — продолжение построится от текущего места.',
      },
    ],
    arrival: 'прибытие',
    wait: 'ожидание',
    min: 'мин',
    otherTheme: 'другая тема',
    exitAt: 'Выход из C в 10:29',
    slack: 'запас',
    overBy: 'Выход в 10:31 — A уже не помещается',
    venuesEyebrow: 'Реальная Астана',
    venuesTitle: 'Куда пойти',
    venuesIntro:
      'Часы проверены по официальным источникам. Статус рассчитан на выбранную дату.',
    all: 'Все',
    openToday: 'Открыто',
    outdoors: 'Под открытым небом',
    closedToday: 'Закрыто в этот день',
    bySession: 'По билету на сеанс',
    toConfirm: 'Часы нужно уточнить',
    checked: 'проверено',
    onMap: 'Показать на карте',
    allPlaces: 'Все места на карте',
    miniature: 'Город в 3D-миниатюре',
    walksEyebrow: 'Готовые прогулки',
    walksTitle: 'Маршруты, рассчитанные на этот день',
    walksIntro:
      'Каждый маршрут заново рассчитан планировщиком по календарю мест и пешеходной сети OpenStreetMap.',
    walks: [
      {
        title: 'Левый берег: архитектура',
        text: 'Монументы и святыни вокруг площади Независимости.',
      },
      {
        title: 'Музейное утро',
        text: 'Залы, рукописи и галереи недалеко от Байтерека.',
      },
      {
        title: 'День в парках',
        text: 'Президентский парк и памятники на открытом воздухе.',
      },
    ],
    from: 'Старт',
    finish: 'финиш',
    walking: 'пешком',
    km: 'км',
    openWalk: 'Открыть на карте',
    walkBusy: 'Сначала завершите текущую прогулку',
    noWalk: 'В этот день подходящих мест нет.',
    estimate: 'Время в пути — оценка при 4,5 км/ч',
    labEyebrow: 'IT FEST 2026 · Culture & TravelTech · для жюри',
    labTitle: 'Лаборатория: как мы проверяем расчёт',
    labText:
      'Четыре учебные карты, по три условия на каждой и три метода — 36 расчётов сверены с независимым полным перебором.',
    reach: 'достижимость билета',
    optimal: 'оптимальные расписания',
    modes: ['обход по ID', 'ранний выход', 'точный поиск'],
    openLab: 'Открыть лабораторию',
    lateDemo: 'Демо опоздания',
    casePlanner: 'Планировщик кейса',
    report: 'Отчёт эксперимента',
    footerAbout:
      'Культурный путеводитель по Астане команды SE sila. Расписание считается на устройстве.',
    footerNav: 'Разделы',
    footerData: 'Данные и авторы',
    footerProject: 'Проект',
    nav: ['Карта и план', 'Маршрут', 'Площадки', 'Лаборатория', 'Демо опоздания', 'ИИ-гид'],
    osm: 'Карта и пешеходная сеть: © участники OpenStreetMap, ODbL',
    photoCredit: 'Фотография: Jjm2311, Wikimedia Commons, CC BY-SA 4.0',
    hoursCredit: 'Часы работы — официальные сайты площадок',
    repo: 'Исходный код на GitHub',
    team: 'Команда SE sila',
    version: 'Версия 1.2.0 · превью главной',
  },
  kk: {
    eyebrow: 'Астана · Қазақстан',
    title: 'Минутына дейін\nжоспарланған\nқала',
    intro:
      'SAPAR Астананың мұражайлары, театрлары мен алаңдарын уақытыңызға шынымен сыятын серуенге жинайды: жұмыс уақыты, жол және күту ескеріледі.',
    primary: 'Бағыт құру',
    primaryNote: 'Кейс ережелері бойынша оқу орамы',
    secondary: 'Астананы аралау',
    facts: ['каталогтағы орын', 'жұмыс уақыты тексерілген', 'серуен тақырыбы'],
    stub: 'Есептеу мысалы',
    stubLabel: '10:00 · музыка · 60 мин',
    stubSlack: 'қор',
    photo: 'Бейбітшілік және келісім сарайынан Ақордаға қарай көрініс',
    credit: 'Фото: Jjm2311, CC BY-SA 4.0',
    continueTitle: 'Серуен жалғасуда',
    continueCase: 'Оқу орамы',
    continueCity: 'Астана',
    continueOpen: 'Серуенге оралу',
    howEyebrow: 'Қалай жұмыс істейді',
    howTitle: 'Бос уақыттан нақты бағытқа дейін үш қадам',
    howIntro:
      'Төменде — оқу орамы деректеріндегі жоспарлаушының нақты есебі, сурет емес.',
    steps: [
      {
        title: 'Қанша уақытыңыз барын айтыңыз',
        text: 'Бастау уақыты, минуттағы уақыт және қызығушылықтар. Бірнеше тақырып таңдауға болады.',
      },
      {
        title: 'SAPAR әр минутты тексереді',
        text: 'Жұмыс уақыты, жол және күту. Сапар жабылғанға дейін толық сыюы керек.',
      },
      {
        title: 'Жүре отырып қайта есептеңіз',
        text: 'Кешіктіңіз бе? Нақты шығу уақытын белгілеңіз — жалғасы қазіргі орыннан құрылады.',
      },
    ],
    arrival: 'жету',
    wait: 'күту',
    min: 'мин',
    otherTheme: 'басқа тақырып',
    exitAt: 'C-дан 10:29-да шығу',
    slack: 'қор',
    overBy: '10:31-де шықсаңыз, A енді сыймайды',
    venuesEyebrow: 'Нақты Астана',
    venuesTitle: 'Қайда баруға болады',
    venuesIntro:
      'Жұмыс уақыты ресми дереккөздер бойынша тексерілген. Мәртебе таңдалған күнге есептелген.',
    all: 'Барлығы',
    openToday: 'Ашық',
    outdoors: 'Ашық аспан астында',
    closedToday: 'Бұл күні жабық',
    bySession: 'Сеанс билетімен',
    toConfirm: 'Жұмыс уақытын нақтылау керек',
    checked: 'тексерілді',
    onMap: 'Картада көрсету',
    allPlaces: 'Барлық орын картада',
    miniature: 'Қала 3D-үлгіде',
    walksEyebrow: 'Дайын серуендер',
    walksTitle: 'Осы күнге есептелген бағыттар',
    walksIntro:
      'Әр бағытты жоспарлаушы орындар күнтізбесі мен OpenStreetMap жаяу жолдары бойынша қайта есептейді.',
    walks: [
      {
        title: 'Сол жағалау: сәулет',
        text: 'Тәуелсіздік алаңы маңындағы монументтер мен киелі орындар.',
      },
      {
        title: 'Мұражай таңы',
        text: 'Бәйтерекке жақын залдар, қолжазбалар және галереялар.',
      },
      {
        title: 'Саябақтағы күн',
        text: 'Президенттік саябақ және ашық аспан астындағы ескерткіштер.',
      },
    ],
    from: 'Бастау',
    finish: 'мәре',
    walking: 'жаяу',
    km: 'км',
    openWalk: 'Картада ашу',
    walkBusy: 'Алдымен қазіргі серуенді аяқтаңыз',
    noWalk: 'Бұл күні сәйкес орын жоқ.',
    estimate: 'Жол уақыты — 4,5 км/сағ бойынша бағалау',
    labEyebrow: 'IT FEST 2026 · Culture & TravelTech · қазылар үшін',
    labTitle: 'Зертхана: есепті қалай тексереміз',
    labText:
      'Төрт оқу картасы, әрқайсысында үш шарт және үш әдіс — 36 есеп тәуелсіз толық іріктеумен салыстырылды.',
    reach: 'билетке жету',
    optimal: 'оңтайлы кесте',
    modes: ['ID реті', 'ерте шығу', 'нақты іздеу'],
    openLab: 'Зертхананы ашу',
    lateDemo: 'Кешігу мысалы',
    casePlanner: 'Кейс жоспарлаушысы',
    report: 'Эксперимент есебі',
    footerAbout:
      'SE sila командасының Астанаға арналған мәдени жолсілтемесі. Кесте құрылғыда есептеледі.',
    footerNav: 'Бөлімдер',
    footerData: 'Деректер мен авторлар',
    footerProject: 'Жоба',
    nav: ['Карта және жоспар', 'Бағыт', 'Орындар', 'Зертхана', 'Кешігу мысалы', 'ЖИ-гид'],
    osm: 'Карта және жаяу жолдар: © OpenStreetMap қатысушылары, ODbL',
    photoCredit: 'Фото: Jjm2311, Wikimedia Commons, CC BY-SA 4.0',
    hoursCredit: 'Жұмыс уақыты — орындардың ресми сайттары',
    repo: 'GitHub-тағы бастапқы код',
    team: 'SE sila командасы',
    version: '1.2.0 нұсқасы · басты бет превьюі',
  },
  en: {
    eyebrow: 'Astana · Kazakhstan',
    title: 'A city,\nscheduled to\nthe minute',
    intro:
      'SAPAR turns Astana’s museums, theatres and squares into a walk that actually fits your time — opening hours, walking and waiting included.',
    primary: 'Build route',
    primaryNote: 'Learning district under the case rules',
    secondary: 'Explore real Astana',
    facts: ['places in the catalogue', 'with verified hours', 'interests to choose from'],
    stub: 'Worked example',
    stubLabel: '10:00 · music · 60 min',
    stubSlack: 'slack',
    photo: 'Ak Orda, seen from the Palace of Peace and Reconciliation',
    credit: 'Photo: Jjm2311, CC BY-SA 4.0',
    continueTitle: 'Your walk is in progress',
    continueCase: 'Learning district',
    continueCity: 'Astana',
    continueOpen: 'Back to your walk',
    howEyebrow: 'How it works',
    howTitle: 'Three steps from a free hour to an exact route',
    howIntro:
      'What you see below is the planner’s real output on the learning-district data, not an illustration.',
    steps: [
      {
        title: 'Say how much time you have',
        text: 'Start time, a budget in minutes and your interests. Pick as many as you like.',
      },
      {
        title: 'SAPAR checks every minute',
        text: 'Opening hours, walking and waiting. Each visit must fit completely before closing.',
      },
      {
        title: 'Walk, and replan as you go',
        text: 'Running late? Log your actual departure and the rest of the route is rebuilt from where you are.',
      },
    ],
    arrival: 'arrive',
    wait: 'wait',
    min: 'min',
    otherTheme: 'different interest',
    exitAt: 'Leave C at 10:29',
    slack: 'slack',
    overBy: 'Leave at 10:31 and A no longer fits',
    venuesEyebrow: 'Real Astana',
    venuesTitle: 'Where to go',
    venuesIntro:
      'Hours checked against official sources. Status is calculated for the date shown.',
    all: 'All',
    openToday: 'Open',
    outdoors: 'Outdoors',
    closedToday: 'Closed on this date',
    bySession: 'By ticketed session',
    toConfirm: 'Hours to be confirmed',
    checked: 'checked',
    onMap: 'Show on the map',
    allPlaces: 'All places on the map',
    miniature: 'The city in 3D miniature',
    walksEyebrow: 'Ready-made walks',
    walksTitle: 'Walks calculated for this day',
    walksIntro:
      'Each route is recalculated by the planner from the venue calendar and the OpenStreetMap footpath network.',
    walks: [
      {
        title: 'Left Bank architecture',
        text: 'Monuments and sacred places around Independence Square.',
      },
      {
        title: 'A museum morning',
        text: 'Halls, manuscripts and galleries close to Baiterek.',
      },
      {
        title: 'An afternoon in the parks',
        text: 'Presidential Park and open-air monuments.',
      },
    ],
    from: 'Start',
    finish: 'finish',
    walking: 'on foot',
    km: 'km',
    openWalk: 'Open on the map',
    walkBusy: 'Finish your current walk first',
    noWalk: 'No matching places on this date.',
    estimate: 'Walking times are estimates at 4.5 km/h',
    labEyebrow: 'IT FEST 2026 · Culture & TravelTech · for the jury',
    labTitle: 'The Lab: how we check the planner',
    labText:
      'Four learning maps, three conditions each, three methods — 36 runs checked against an independent exhaustive search.',
    reach: 'ticket reachability',
    optimal: 'optimal schedules',
    modes: ['ID order', 'earliest finish', 'exact search'],
    openLab: 'Open the Lab',
    lateDemo: 'Delay demo',
    casePlanner: 'Case planner',
    report: 'Experiment report',
    footerAbout:
      'A cultural guide to Astana by team SE sila. Schedules are calculated on your device.',
    footerNav: 'Sections',
    footerData: 'Data and credits',
    footerProject: 'Project',
    nav: ['Map & plan', 'Itinerary', 'Venues', 'Lab', 'Delay demo', 'AI guide'],
    osm: 'Map and footpaths: © OpenStreetMap contributors, ODbL',
    photoCredit: 'Photo: Jjm2311, Wikimedia Commons, CC BY-SA 4.0',
    hoursCredit: 'Opening hours from official venue websites',
    repo: 'Source code on GitHub',
    team: 'Team SE sila',
    version: 'Version 1.2.0 · homepage preview',
  },
};
