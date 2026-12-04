import type {Language} from './model';
const ru={
  mapTab:'Карта',routeTab:'Маршрут',placesTab:'Места',min:'мин',speed:'Оценка при 4,5 км/ч. Время посещений и ожидания добавляется отдельно.',go:'Идти по маршруту',arrived:'Мы на месте',current:'Сейчас',next:'Дальше',done:'Прогулка завершена',newWalk:'Новая прогулка',visited:'Посещено',navigation:'Навигация к остановке',remaining:'Осталось',
  over:'ГОРОДСКОЙ АТЛАС',title:'Астана пешком',intro:'Постройте прогулку между реальными культурными местами Астаны.',
  map:'Карта Астаны', start:'Старт',plus:'Приблизить карту',minus:'Отдалить карту',fit:'Вся карта',fitRoute:'Весь маршрут',
  all:'Все места',architecture:'Архитектура',museum:'Музеи и галереи',music:'Музыка', route:'Ваша прогулка',method:'Длина по пешеходной сети OpenStreetMap между подходами к зданиям.',
  recommend:'Подобрать прогулку',recHelp:'От старта — до двух мест по выбранной теме. Выбираем самый короткий путь пешком.',
  source:'Источник',selected:'Выбранное место',add:'Добавить остановку',remove:'Убрать остановку',makeStart:'Начать отсюда',
  discovery:'Найти место',search:'Название места',zero:'По этому запросу мест нет. Попробуйте другое название или тему.',
  hours:'Расписание и билеты уточняйте перед визитом.', directions:'Открыть в Google Maps',directionsLeg:'Переход в Google Maps',
  walk:'Пешком',distance:'Длина',stops:'Остановки',km:'км',m:'м',offline:'Офлайн-карта',guide:'Спросить гида',water:'Есиль',
  status:'В маршруте', theme:'Тема прогулки', noLegs:'Добавьте место для следующего перехода.', mapError:'Не удалось открыть ссылку.',
  intro2:'Выберите место на карте или найдите его по названию.',places:'Места',startHere:'Старт прогулки', north:'С', fitShort:'Обзор',
};
const kk:typeof ru={
  mapTab:'Карта',routeTab:'Бағыт',placesTab:'Орындар',min:'мин',speed:'4,5 км/сағ жылдамдықпен жүру уақыты. Аялдамалар мен күту уақыты бөлек есептеледі.',go:'Бағытпен жүру',arrived:'Жетіп келдік',current:'Қазір',next:'Келесі',done:'Серуен аяқталды',newWalk:'Жаңа серуен',visited:'Барған жер',navigation:'Аялдамаға бағыт',remaining:'Қалды',
  over:'ҚАЛА АТЛАСЫ',title:'Астананы жаяу аралау',intro:'Астананың мәдени орындары арасында жаяу серуен құрыңыз.',
  map:'Астана картасы',start:'Бастау',plus:'Картаны үлкейту',minus:'Картаны кішірейту',fit:'Бүкіл карта',fitRoute:'Бүкіл бағыт',
  all:'Барлық орын',architecture:'Сәулет',museum:'Музейлер мен галереялар',music:'Музыка',route:'Сіздің серуеніңіз',method:'Ғимараттарға жақын жаяу жүргінші жолдары арасындағы қашықтық OpenStreetMap желісімен есептелген.',
  recommend:'Серуен таңдау',recHelp:'Бастапқы нүктеден таңдаған тақырыпқа сай екі жерге дейінгі ең қысқа жаяу бағытты табамыз.',
  source:'Дереккөз',selected:'Таңдалған орын',add:'Аялдама қосу',remove:'Аялдаманы алып тастау',makeStart:'Осы жерден бастау',
  discovery:'Орын табу',search:'Орын атауы',zero:'Орын табылмады. Басқа атау немесе тақырыпты таңдаңыз.',
  hours:'Барар алдында кесте мен билеттерді нақтылаңыз.',directions:'Google Maps арқылы ашу',directionsLeg:'Google Maps арқылы жүру',
  walk:'Жаяу',distance:'Қашықтық',stops:'Аялдамалар',km:'км',m:'м',offline:'Офлайн карта',guide:'Гидтен сұрау',water:'Есіл',
  status:'Бағытта', theme:'Серуен тақырыбы',noLegs:'Келесі аялдаманы қосыңыз.',mapError:'Сілтеме ашылмады.',
  intro2:'Картадан орын таңдаңыз немесе атауы бойынша іздеңіз.',places:'Орындар',startHere:'Бастапқы нүкте', north:'С', fitShort:'Шолу',
};
const en:typeof ru={
  mapTab:'Map',routeTab:'Walk',placesTab:'Places',min:'min',speed:'Walking estimate at 4.5 km/h. Allow extra time for visits and waiting.',go:'Start this walk',arrived:'We have arrived',current:'Now',next:'Next',done:'Walk complete',newWalk:'New walk',visited:'Visited',navigation:'Directions to next stop',remaining:'Remaining',
  over:'CITY ATLAS',title:'Astana on foot',intro:'Build a walk between real cultural landmarks in Astana.',
  map:'Map of Astana',start:'Start',plus:'Zoom in',minus:'Zoom out',fit:'Show all places',fitRoute:'Fit route',
  all:'All places',architecture:'Architecture',museum:'Museums & galleries',music:'Music',route:'Your walk',method:'Distance along OpenStreetMap walking ways between pedestrian approaches.',
  recommend:'Recommend a walk',recHelp:'From your starting point, visit up to two places matching the theme along the shortest walking route.',
  source:'Source',selected:'Selected place',add:'Add stop',remove:'Remove stop',makeStart:'Start here',
  discovery:'Find a place',search:'Place name',zero:'No places found. Try another name or theme.',
  hours:'Confirm opening hours and tickets before visiting.', directions:'Open in Google Maps',directionsLeg:'Open leg in Google Maps',
  walk:'On foot',distance:'Distance',stops:'Stops',km:'km',m:'m',offline:'Offline map',guide:'Ask the guide',water:'Esil River',
  status:'On your walk',theme:'Walk theme',noLegs:'Add a place for the next leg.',mapError:'Could not open this link.',
  intro2:'Choose a place on the map or search by name.',places:'Places',startHere:'Starting point', north:'N', fitShort:'Overview',
};
export const cityCopy=(lang:Language)=>({ru,kk,en})[lang];
