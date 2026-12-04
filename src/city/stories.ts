// Short editorial texts for each real venue: a one-line preview and a longer story.
// Written by the SAPAR team from widely published facts; they carry no source link of
// their own, so the interface labels them as a SAPAR note, unlike the verified hours.
import type { Language } from '../i18n';

type Text = Record<Language, string>;
export type Story = { short: Text; story: Text };

export const stories: Record<string, Story> = {
  bayterek: {
    short: {
      ru: 'Символ новой столицы: золотой шар на «древе жизни» и смотровая площадка над Нуржолом.',
      kk: 'Жаңа астананың символы: «өмір ағашының» басындағы алтын шар және Нұржолға қарайтын шолу алаңы.',
      en: 'The emblem of the new capital: a golden sphere on a “tree of life” above Nurzhol Boulevard.',
    },
    story: {
      ru: 'Название значит «высокий тополь». По легенде птица Самрук сносит на вершине древа жизни золотое яйцо — солнце; его и изображает шар. Высота 97 м напоминает о 1997 годе, когда столица переехала в Акмолу. Внутри шара — смотровая площадка и композиция «Аялы алақан» с отпечатком ладони первого президента.',
      kk: 'Атауы «биік терек» дегенді білдіреді. Аңыз бойынша Самұрық құс өмір ағашының басына алтын жұмыртқа — күнді салады; шар соны бейнелейді. 97 метр биіктік астана Ақмолаға көшкен 1997 жылды еске салады. Шардың ішінде шолу алаңы мен «Аялы алақан» композициясы бар.',
      en: 'The name means “tall poplar”. In the legend, the bird Samruk lays a golden egg, the sun, at the top of the tree of life; the sphere is that egg. Its 97 m height recalls 1997, when the capital moved to Akmola. Inside the sphere are a viewing deck and the “Ayaly alakan” handprint.',
    },
  },
  opera: {
    short: {
      ru: 'Большой классический театр оперы и балета с колоннадой и богато украшенными залами.',
      kk: 'Колоннадасы мен сәнді залдары бар опера және балеттің үлкен классикалық театры.',
      en: 'A grand classical opera and ballet house with a colonnade and richly decorated halls.',
    },
    story: {
      ru: 'Театр открылся в 2013 году и сразу стал одной из главных сцен страны. Здесь идут оперы и балеты казахских и мировых композиторов. Даже без спектакля стоит обойти здание: фасад, лестницы и люстры задуманы как часть впечатления. Билеты — по сеансам, смотрите афишу.',
      kk: 'Театр 2013 жылы ашылып, елдің басты сахналарының біріне айналды. Мұнда қазақ және әлем композиторларының опералары мен балеттері қойылады. Ғимараттың қасбеті, баспалдақтары мен шамдары да тамашалауға тұрарлық. Билеттер — қойылым кестесі бойынша.',
      en: 'Opened in 2013, it quickly became one of the country’s main stages, with operas and ballets by Kazakh and international composers. The façade, staircases and chandeliers are part of the experience. Tickets are sold per performance; check the programme.',
    },
  },
  gallery: {
    short: {
      ru: 'Выставочное пространство современного искусства Казахстана в центре левого берега.',
      kk: 'Сол жағалаудың ортасындағы Қазақстанның заманауи өнер кеңістігі.',
      en: 'An exhibition space for contemporary Kazakh art in the middle of the Left Bank.',
    },
    story: {
      ru: 'Kulanshi Art Space показывает живопись, графику, инсталляции и фотографию художников Казахстана и Центральной Азии. Экспозиции регулярно меняются, поэтому один и тот же зал можно увидеть по-новому. Удобно совместить с Байтереком и бульваром Нуржол.',
      kk: 'Kulanshi Art Space Қазақстан мен Орталық Азия суретшілерінің кескіндемесін, графикасын, инсталляцияларын және фотосуреттерін көрсетеді. Көрмелер жиі ауысады. Бәйтерек пен Нұржол бульварымен бірге көруге ыңғайлы.',
      en: 'Kulanshi Art Space shows painting, graphics, installations and photography by artists from Kazakhstan and Central Asia. Exhibitions change often, so the same rooms feel new. Easy to combine with Baiterek and Nurzhol Boulevard.',
    },
  },
  concert: {
    short: {
      ru: 'Концертный зал в форме раскрывающихся лепестков — одна из крупнейших сцен региона.',
      kk: 'Ашылған күлте пішінді концерт залы — өңірдегі ең ірі сахналардың бірі.',
      en: 'A concert hall shaped like opening petals, one of the largest stages in the region.',
    },
    story: {
      ru: 'Здание по проекту итальянского архитектора Манфреди Николетти открылось в 2009 году. Изогнутые голубые «лепестки» фасада хорошо видны с проспекта Мангилик Ел. Внутри проходят симфонические и эстрадные концерты; вход — по билетам на конкретное событие.',
      kk: 'Итальян сәулетшісі Манфреди Николеттидің жобасы бойынша салынған ғимарат 2009 жылы ашылды. Қасбеттің көкшіл иілген «күлтелері» Мәңгілік Ел даңғылынан жақсы көрінеді. Ішінде симфониялық және эстрадалық концерттер өтеді.',
      en: 'Designed by Italian architect Manfredi Nicoletti, it opened in 2009. The curved blue “petals” of the façade are visible from Mangilik El Avenue. Inside are symphonic and popular concerts, with tickets per event.',
    },
  },
  peace: {
    short: {
      ru: 'Пирамида Нормана Фостера, построенная для Съезда лидеров мировых и традиционных религий.',
      kk: 'Әлемдік және дәстүрлі діндер көшбасшыларының съезіне арналған Норман Фостердің пирамидасы.',
      en: 'Norman Foster’s pyramid, built for the Congress of Leaders of World and Traditional Religions.',
    },
    story: {
      ru: 'Дворец открыт в 2006 году и стоит на искусственном холме Президентского парка. Внутри — оперный зал, выставки и зал заседаний под вершиной, где витражи с голубями наполняют пространство цветным светом. Пирамида — символ равенства религий и культур.',
      kk: 'Сарай 2006 жылы ашылған және Президенттік саябақтағы жасанды төбенің үстінде тұр. Ішінде опера залы, көрмелер және төбедегі көгершін бейнеленген витраждары бар жиын залы орналасқан. Пирамида діндер мен мәдениеттердің теңдігін білдіреді.',
      en: 'Opened in 2006, the palace stands on an artificial hill in Presidential Park. Inside are an opera hall, exhibitions and a meeting chamber at the apex, where stained glass with doves fills the space with coloured light. The pyramid stands for the equality of faiths and cultures.',
    },
  },
  national: {
    short: {
      ru: 'Крупнейший музей страны: от сакского золота до истории независимого Казахстана.',
      kk: 'Елдің ең ірі музейі: сақ алтынынан тәуелсіз Қазақстан тарихына дейін.',
      en: 'The country’s largest museum, from Saka gold to the history of independent Kazakhstan.',
    },
    story: {
      ru: 'Музей открылся в 2014 году на площади Независимости. В Золотом зале собраны украшения древних степных племён, включая знаменитого «Золотого человека». Залы этнографии, истории и современного искусства легко занимают полдня — выберите два-три зала, если времени мало.',
      kk: 'Музей 2014 жылы Тәуелсіздік алаңында ашылды. Алтын залда ежелгі дала тайпаларының әшекейлері, соның ішінде атақты «Алтын адам» бар. Этнография, тарих және заманауи өнер залдары жарты күнді алады — уақыт аз болса, екі-үш залды таңдаңыз.',
      en: 'Opened in 2014 on Independence Square. The Gold Hall holds jewellery of ancient steppe peoples, including the famous “Golden Man”. Ethnography, history and modern art halls can fill half a day; pick two or three if time is short.',
    },
  },
  independence: {
    short: {
      ru: 'Парадный дворец для государственных событий с большим макетом столицы внутри.',
      kk: 'Мемлекеттік іс-шараларға арналған салтанатты сарай, ішінде астананың үлкен макеті бар.',
      en: 'A ceremonial palace for state events, with a large model of the capital inside.',
    },
    story: {
      ru: 'Дворец на площади Независимости принимает официальные церемонии, форумы и выставки. Посетителей привлекает подробный макет Астаны: на нём видно, как устроен генеральный план города. Рядом — монумент «Қазақ Елі» и Национальный музей.',
      kk: 'Тәуелсіздік алаңындағы сарай ресми рәсімдерді, форумдар мен көрмелерді қабылдайды. Келушілерді Астананың егжей-тегжейлі макеті қызықтырады. Жанында «Қазақ Елі» монументі мен Ұлттық музей орналасқан.',
      en: 'The palace on Independence Square hosts official ceremonies, forums and exhibitions. Visitors come for the detailed model of Astana, which shows the city’s master plan. The Qazaq Eli monument and the National Museum are next door.',
    },
  },
  seifullin: {
    short: {
      ru: 'Музей поэта Сакена Сейфуллина, одного из основателей современной казахской литературы.',
      kk: 'Қазіргі қазақ әдебиетінің негізін салушылардың бірі, ақын Сәкен Сейфуллиннің музейі.',
      en: 'A museum of poet Saken Seifullin, one of the founders of modern Kazakh literature.',
    },
    story: {
      ru: 'Музей расположен в старой части города, на правом берегу, и рассказывает о жизни Сейфуллина в Акмолинске, его стихах и общественной работе. Судьба поэта, погибшего в годы репрессий, помогает понять историю ХХ века в Казахстане.',
      kk: 'Музей қаланың ескі бөлігінде, оң жағалауда орналасқан және Сейфуллиннің Ақмолинскідегі өмірі, өлеңдері мен қоғамдық қызметі туралы баяндайды. Репрессия жылдары қаза тапқан ақынның тағдыры ХХ ғасыр тарихын түсінуге көмектеседі.',
      en: 'In the old part of the city on the Right Bank, the museum tells of Seifullin’s life in Akmolinsk, his poetry and public work. The fate of the poet, who died during the repressions, opens a window onto the 20th century in Kazakhstan.',
    },
  },
  'arts-museum': {
    short: {
      ru: 'Живопись, скульптура и декоративное искусство Казахстана на правом берегу.',
      kk: 'Оң жағалаудағы Қазақстанның кескіндемесі, мүсіні және сәндік өнері.',
      en: 'Kazakh painting, sculpture and decorative art on the Right Bank.',
    },
    story: {
      ru: 'Собрание охватывает казахстанских художников ХХ века и современных авторов, а также прикладное искусство — ковры, ювелирные изделия, керамику. В залах проходят временные выставки и камерные концерты.',
      kk: 'Жинақта ХХ ғасырдағы қазақстандық суретшілер мен заманауи авторлардың шығармалары, сондай-ақ кілем, зергерлік бұйымдар, керамика сияқты қолданбалы өнер бар. Залдарда уақытша көрмелер мен камералық концерттер өтеді.',
      en: 'The collection spans 20th-century Kazakh artists and contemporary authors, along with applied art such as carpets, jewellery and ceramics. The halls also host temporary exhibitions and chamber concerts.',
    },
  },
  'berik-alibai': {
    short: {
      ru: 'Дом-музей мастера Берика Алибая: ремёсла и традиционное искусство в домашней обстановке.',
      kk: 'Шебер Берік Әлібайдың үй-музейі: дәстүрлі өнер мен қолөнер үй жағдайында.',
      en: 'The house museum of master Berik Alibai: crafts and traditional art in a home setting.',
    },
    story: {
      ru: 'Небольшой частный музей, где работы мастера показаны там, где они создавались. Это камерный визит: можно рассмотреть детали ремесла и поговорить о технике. Музей находится далеко от центра — закладывайте дорогу.',
      kk: 'Шебердің туындылары жасалған жерінде көрсетілетін шағын жеке музей. Бұл қолөнер бөлшектерін жақыннан көруге болатын тыныш сапар. Музей орталықтан алыс — жолға уақыт қалдырыңыз.',
      en: 'A small private museum where the master’s work is shown where it was made. An intimate visit with room to look closely at the craft. It is far from the centre, so allow time to get there.',
    },
  },
  'military-museum': {
    short: {
      ru: 'История армии Казахстана — от степных воинов до техники под открытым небом.',
      kk: 'Қазақстан әскерінің тарихы — дала жауынгерлерінен ашық аспан астындағы техникаға дейін.',
      en: 'The story of Kazakhstan’s army, from steppe warriors to equipment in the open air.',
    },
    story: {
      ru: 'Экспозиция ведёт от доспехов и оружия древних кочевников через войны ХХ века к современной армии. Во дворе стоит крупная техника, которую интересно рассматривать детям. Музей находится на правом берегу, недалеко от старого центра.',
      kk: 'Экспозиция ежелгі көшпенділердің сауыты мен қаруынан ХХ ғасыр соғыстары арқылы қазіргі әскерге дейін жетелейді. Аулада балаларға қызық ірі техника тұр. Музей оң жағалауда, ескі орталыққа жақын.',
      en: 'The exhibition leads from the armour and weapons of ancient nomads through the wars of the 20th century to the modern army. Large equipment outside is a favourite with children. It is on the Right Bank, near the old centre.',
    },
  },
  'book-museum': {
    short: {
      ru: 'Редкие издания и история книги в здании Национальной академической библиотеки.',
      kk: 'Ұлттық академиялық кітапхана ғимаратындағы сирек басылымдар мен кітап тарихы.',
      en: 'Rare editions and the history of the book inside the National Academic Library.',
    },
    story: {
      ru: 'Музей на втором этаже библиотеки показывает старопечатные и рукописные книги, первые издания на казахском языке и редкие переплёты. Тихий визит на 30–40 минут в нескольких минутах от Байтерека.',
      kk: 'Кітапхананың екінші қабатындағы музейде ескі баспа және қолжазба кітаптар, қазақ тіліндегі алғашқы басылымдар мен сирек мұқабалар көрсетіледі. Бәйтеректен бірнеше минуттық жердегі 30–40 минуттық тыныш сапар.',
      en: 'On the library’s second floor, the museum shows early printed and handwritten books, first editions in Kazakh and rare bindings. A quiet 30–40 minute visit a few minutes from Baiterek.',
    },
  },
  manuscripts: {
    short: {
      ru: 'Рукописи и редкие книги, связанные с историей и культурой Казахстана.',
      kk: 'Қазақстанның тарихы мен мәдениетіне қатысты қолжазбалар мен сирек кітаптар.',
      en: 'Manuscripts and rare books tied to the history and culture of Kazakhstan.',
    },
    story: {
      ru: 'Центр хранит и реставрирует рукописи, старопечатные книги и документы. В экспозиции видно, как писали и оформляли тексты на разных языках и письменностях региона. Он стоит прямо на бульваре Нуржол, рядом с Байтереком.',
      kk: 'Орталық қолжазбаларды, ескі баспа кітаптарды және құжаттарды сақтап, қалпына келтіреді. Экспозицияда өңірдің әртүрлі тілдері мен жазуларындағы мәтіндердің қалай жазылғаны көрінеді. Ол Нұржол бульварында, Бәйтеректің жанында.',
      en: 'The centre keeps and restores manuscripts, early printed books and documents. The display shows how texts were written and decorated in the region’s many languages and scripts. It is right on Nurzhol Boulevard, beside Baiterek.',
    },
  },
  mineralogy: {
    short: {
      ru: 'Минералы и камни Казахстана — от рудных пород до самоцветов.',
      kk: 'Қазақстанның минералдары мен тастары — кен жыныстарынан асыл тастарға дейін.',
      en: 'Minerals and stones of Kazakhstan, from ores to gemstones.',
    },
    story: {
      ru: 'Коллекция показывает, насколько богаты недра страны: кристаллы, руды, поделочные и драгоценные камни. Хороший короткий визит для семьи и для тех, кто любит природу. Часы работы стоит уточнить заранее.',
      kk: 'Коллекция елдің жер қойнауының байлығын көрсетеді: кристалдар, кендер, асыл және әшекейлік тастар. Отбасымен немесе табиғатты сүйетіндерге арналған қысқа сапар. Жұмыс уақытын алдын ала нақтылаңыз.',
      en: 'The collection shows how rich the country’s geology is: crystals, ores, ornamental and precious stones. A good short visit for families and nature lovers. Confirm opening hours before you go.',
    },
  },
  singularity: {
    short: {
      ru: 'Интерактивный музей о технологиях и искусственном интеллекте.',
      kk: 'Технологиялар мен жасанды интеллект туралы интерактивті музей.',
      en: 'An interactive museum about technology and artificial intelligence.',
    },
    story: {
      ru: 'Новый музей на проспекте Мангилик Ел знакомит с идеями цифровой эпохи через интерактивные инсталляции. Подходит для семейного визита и тех, кто хочет увидеть другую, технологичную сторону столицы.',
      kk: 'Мәңгілік Ел даңғылындағы жаңа музей цифрлық дәуір идеяларын интерактивті инсталляциялар арқылы таныстырады. Отбасымен баруға және астананың технологиялық қырын көргісі келетіндерге лайық.',
      en: 'A new museum on Mangilik El Avenue that introduces ideas of the digital age through interactive installations. Good for families and anyone curious about the capital’s tech side.',
    },
  },
  'fire-museum': {
    short: {
      ru: 'История пожарной охраны и спасателей: старая техника, форма и истории подвигов.',
      kk: 'Өрт сөндіру және құтқару қызметінің тарихы: ескі техника, киім және ерлік оқиғалары.',
      en: 'The history of firefighters and rescuers: old equipment, uniforms and stories of courage.',
    },
    story: {
      ru: 'Небольшой музей службы спасения на правом берегу. Здесь собраны каски, насосы, документы и рассказы о людях, которые спасали город. Посещение — по записи или сеансам, уточняйте заранее.',
      kk: 'Оң жағалаудағы құтқару қызметінің шағын музейі. Мұнда дулығалар, сорғылар, құжаттар және қаланы құтқарған адамдар туралы әңгімелер жиналған. Келу — алдын ала жазылу немесе сеанс бойынша.',
      en: 'A small museum of the rescue service on the Right Bank, with helmets, pumps, documents and stories of the people who saved the city. Visits are by appointment or session; check ahead.',
    },
  },
  'presidential-centre': {
    short: {
      ru: 'Музей новейшей истории страны в Президентском центре на левом берегу.',
      kk: 'Сол жағалаудағы Президенттік орталықтағы елдің қазіргі тарихы музейі.',
      en: 'A museum of the country’s recent history in the Presidential Centre on the Left Bank.',
    },
    story: {
      ru: 'Экспозиция рассказывает о становлении независимого Казахстана, создании новой столицы и государственных символах. Музей находится в центре левого берега.',
      kk: 'Экспозиция тәуелсіз Қазақстанның қалыптасуы, жаңа астананың құрылуы және мемлекеттік рәміздер туралы баяндайды. Музей сол жағалаудың орталығында орналасқан.',
      en: 'The exhibition covers the making of independent Kazakhstan, the founding of the new capital and the state symbols. It is in the centre of the Left Bank.',
    },
  },
  'lm-kulanshi': {
    short: {
      ru: 'Галерея современного искусства и ремёсел у Президентского парка.',
      kk: 'Президенттік саябақ маңындағы заманауи өнер және қолөнер галереясы.',
      en: 'A gallery of contemporary art and crafts near Presidential Park.',
    },
    story: {
      ru: 'Небольшая галерея показывает живопись, графику и авторские ремёсла казахстанских мастеров. Удобна как короткая остановка между Дворцом мира и Национальным музеем.',
      kk: 'Шағын галерея қазақстандық шеберлердің кескіндемесін, графикасын және авторлық қолөнерін көрсетеді. Бейбітшілік сарайы мен Ұлттық музейдің арасындағы қысқа аялдамаға ыңғайлы.',
      en: 'A small gallery showing painting, graphics and craft by Kazakh makers. A handy short stop between the Palace of Peace and the National Museum.',
    },
  },
  ballet: {
    short: {
      ru: 'Балетная труппа, соединяющая классику, современный танец и казахскую хореографию.',
      kk: 'Классиканы, заманауи биді және қазақ хореографиясын ұштастыратын балет труппасы.',
      en: 'A ballet company combining classics, modern dance and Kazakh choreography.',
    },
    story: {
      ru: 'Театр «Астана Балет» известен постановками, в которых национальные мотивы встречаются с современным танцем. Спектакли идут по афише, вход только по билетам на конкретный вечер.',
      kk: '«Астана Балет» театры ұлттық сарындар заманауи бимен ұштасатын қойылымдарымен танымал. Қойылымдар афиша бойынша, кіру тек нақты кешке арналған билетпен.',
      en: 'Astana Ballet is known for productions where national motifs meet modern dance. Performances follow the programme, with tickets for a specific evening.',
    },
  },
  gorky: {
    short: {
      ru: 'Один из старейших театров города с драматическим репертуаром на русском языке.',
      kk: 'Орыс тіліндегі драмалық репертуары бар қаладағы ең көне театрлардың бірі.',
      en: 'One of the city’s oldest theatres, with a Russian-language drama repertoire.',
    },
    story: {
      ru: 'Театр работает в старой части правого берега и ставит классику и современную драматургию. Это хороший способ увидеть культурную жизнь города вне монументального левого берега.',
      kk: 'Театр оң жағалаудың ескі бөлігінде жұмыс істейді, классика мен заманауи драматургияны қояды. Бұл монументалды сол жағалаудан тыс қаланың мәдени өмірін көрудің жақсы жолы.',
      en: 'The theatre works in the old part of the Right Bank and stages classics and new drama, a good way to see the city’s cultural life beyond the monumental Left Bank.',
    },
  },
  qanattylar: {
    short: {
      ru: '«Окрылённые»: инклюзивный театр, где на сцене вместе играют люди с инвалидностью и без.',
      kk: '«Қанаттылар»: сахнада мүгедектігі бар және жоқ адамдар бірге ойнайтын инклюзивті театр.',
      en: '“The Winged”: an inclusive theatre where people with and without disabilities perform together.',
    },
    story: {
      ru: 'Название переводится как «окрылённые». Театр показывает, что сцена открыта для всех, и строит спектакли вокруг этой идеи. Расписание по сеансам — уточняйте афишу.',
      kk: 'Атауы сахна бәріне ашық екенін көрсетеді, театр қойылымдарын осы идеяға құрады. Кесте сеанс бойынша — афишаны тексеріңіз.',
      en: 'The name means “the winged”. The theatre shows that the stage is open to everyone and builds its productions around that idea. Performances follow a session schedule.',
    },
  },
  kuanyshbayev: {
    short: {
      ru: 'Казахский музыкально-драматический театр имени актёра Калибека Куанышбаева.',
      kk: 'Актер Қалибек Қуанышбаев атындағы қазақ музыкалық-драма театры.',
      en: 'The Kazakh music and drama theatre named after actor Kalibek Kuanyshbayev.',
    },
    story: {
      ru: 'Театр ставит казахскую классику и современные пьесы на казахском языке. Он носит имя одного из основоположников казахского профессионального театра. Спектакли — по афише.',
      kk: 'Театр қазақ классикасы мен заманауи пьесаларды қазақ тілінде қояды. Ол қазақ кәсіби театрының негізін салушылардың бірінің есімін иеленген. Қойылымдар — афиша бойынша.',
      en: 'The theatre stages Kazakh classics and new plays in Kazakh, and bears the name of one of the founders of Kazakh professional theatre. Performances follow the programme.',
    },
  },
  'young-audience': {
    short: {
      ru: 'Музыкальные спектакли для детей и подростков.',
      kk: 'Балалар мен жасөспірімдерге арналған музыкалық қойылымдар.',
      en: 'Musical performances for children and teenagers.',
    },
    story: {
      ru: 'Театр делает мюзиклы, сказки и музыкальные постановки для юной публики. Хороший вариант семейного вечера в старом центре правого берега. Вход — по билетам на сеанс.',
      kk: 'Театр жас көрермендерге мюзиклдар, ертегілер және музыкалық қойылымдар жасайды. Оң жағалаудың ескі орталығындағы отбасылық кешке жақсы нұсқа. Кіру — сеанс билеті бойынша.',
      en: 'The theatre makes musicals, fairy tales and music shows for young audiences, a good family evening in the old centre of the Right Bank. Entry is by ticket for a session.',
    },
  },
  philharmonic: {
    short: {
      ru: 'Концертный зал филармонии имени композитора Еркегали Рахмадиева.',
      kk: 'Композитор Еркеғали Рахмадиев атындағы филармонияның концерт залы.',
      en: 'The concert hall of the philharmonic named after composer Yerkegali Rakhmadiyev.',
    },
    story: {
      ru: 'Здесь звучат симфоническая, камерная и народная музыка, включая концерты казахских инструментов. Зал стоит на улице Кенесары в старой части города. Программы и билеты — по афише.',
      kk: 'Мұнда симфониялық, камералық және халық музыкасы, соның ішінде қазақ аспаптарының концерттері тыңдалады. Зал қаланың ескі бөлігіндегі Кенесары көшесінде. Бағдарлама мен билеттер — афиша бойынша.',
      en: 'Symphonic, chamber and folk music play here, including concerts of Kazakh instruments. The hall is on Kenesary Street in the old part of the city. Programmes and tickets follow the listings.',
    },
  },
  circus: {
    short: {
      ru: 'Цирк в здании, похожем на летающую тарелку.',
      kk: 'Ұшатын тәрелкеге ұқсайтын ғимараттағы цирк.',
      en: 'A circus in a building that looks like a flying saucer.',
    },
    story: {
      ru: 'Круглое здание с куполом-«тарелкой» на левом берегу стало одной из узнаваемых построек новой столицы. Внутри идут цирковые программы для всей семьи; вход — по билетам на представление.',
      kk: 'Сол жағалаудағы «тәрелке» күмбезді дөңгелек ғимарат жаңа астананың танымал құрылыстарының біріне айналды. Ішінде бүкіл отбасыға арналған цирк бағдарламалары өтеді.',
      en: 'The round building with its saucer dome on the Left Bank became one of the new capital’s recognisable landmarks. Family circus shows run inside; entry is by ticket.',
    },
  },
  'hazret-sultan': {
    short: {
      ru: 'Одна из крупнейших мечетей Центральной Азии, белоснежная, в классическом исламском стиле.',
      kk: 'Орталық Азиядағы ең ірі мешіттердің бірі, аппақ, классикалық ислам стилінде.',
      en: 'One of Central Asia’s largest mosques, all white, in classical Islamic style.',
    },
    story: {
      ru: 'Мечеть открыта в 2012 году. «Хазрет Султан» — почётное имя суфийского поэта Ходжи Ахмеда Ясави. Белый мрамор, купола и четыре минарета особенно красивы в вечерней подсветке. Посетителям стоит одеться скромно.',
      kk: 'Мешіт 2012 жылы ашылды. «Әзірет Сұлтан» — сопы ақын Қожа Ахмет Ясауидің құрметті есімі. Ақ мәрмәр, күмбездер мен төрт мұнара кешкі жарықта ерекше әдемі. Келушілерге ұстамды киіну ұсынылады.',
      en: 'Opened in 2012. “Hazret Sultan” is an honorific of the Sufi poet Khoja Ahmed Yasawi. The white marble, domes and four minarets are especially beautiful when lit at night. Dress modestly.',
    },
  },
  'nur-astana': {
    short: {
      ru: 'Одна из первых больших мечетей новой столицы, рядом с Байтереком.',
      kk: 'Жаңа астанадағы алғашқы үлкен мешіттердің бірі, Бәйтеректің жанында.',
      en: 'One of the first large mosques of the new capital, close to Baiterek.',
    },
    story: {
      ru: 'Мечеть стоит на левом берегу недалеко от Байтерека и носит имя философа Абу Насыра аль-Фараби. Её высокие минареты хорошо видны с улицы Кабанбай батыра. Часы посещения уточняйте на месте.',
      kk: 'Мешіт сол жағалауда, Бәйтеректен алыс емес жерде орналасқан және философ Әбу Насыр әл-Фарабидің есімін иеленген. Оның биік мұнаралары Қабанбай батыр көшесінен жақсы көрінеді.',
      en: 'The mosque stands on the Left Bank not far from Baiterek and bears the name of philosopher Abu Nasr al-Farabi. Its tall minarets are visible from Kabanbay Batyr Street. Check visiting hours on site.',
    },
  },
  'grand-mosque': {
    short: {
      ru: 'Самая большая мечеть Центральной Азии, открытая в 2022 году.',
      kk: '2022 жылы ашылған Орталық Азиядағы ең үлкен мешіт.',
      en: 'The largest mosque in Central Asia, opened in 2022.',
    },
    story: {
      ru: 'Огромный комплекс на юге левого берега с главным куполом и четырьмя высокими минаретами. Здесь есть пространство для молитвы десятков тысяч людей и благоустроенная территория. Посетителям стоит одеться скромно.',
      kk: 'Сол жағалаудың оңтүстігіндегі үлкен күмбезі мен төрт биік мұнарасы бар алып кешен. Мұнда он мыңдаған адамның намаз оқуына арналған кеңістік бар. Келушілерге ұстамды киіну ұсынылады.',
      en: 'A vast complex in the south of the Left Bank with a main dome and four tall minarets, built for tens of thousands of worshippers. Dress modestly.',
    },
  },
  assumption: {
    short: {
      ru: 'Большой православный собор с золотыми куполами на правом берегу.',
      kk: 'Оң жағалаудағы алтын күмбезді үлкен православие соборы.',
      en: 'A large Orthodox cathedral with golden domes on the Right Bank.',
    },
    story: {
      ru: 'Собор — один из крупнейших православных храмов региона. Белые стены и золотые купола контрастируют с современной застройкой вокруг. Внутри — росписи и иконостас; во время служб ведите себя тихо.',
      kk: 'Собор — өңірдегі ең ірі православие храмдарының бірі. Ақ қабырғалар мен алтын күмбездер айналадағы заманауи құрылыспен үйлеседі. Ішінде қабырға суреттері мен иконостас бар.',
      en: 'One of the largest Orthodox churches in the region. White walls and golden domes contrast with the modern buildings around it. Inside are murals and an iconostasis; keep quiet during services.',
    },
  },
  'kazakh-eli': {
    short: {
      ru: 'Белая стела высотой 91 м с птицей Самрук на площади Независимости.',
      kk: 'Тәуелсіздік алаңындағы басында Самұрық құсы бар 91 метрлік ақ стела.',
      en: 'A 91 m white column crowned by the bird Samruk on Independence Square.',
    },
    story: {
      ru: 'Высота монумента отсылает к 1991 году — году независимости Казахстана. На вершине — Самрук, у подножия — рельефы об истории страны. Открытая площадь, сюда можно прийти в любое время.',
      kk: 'Монумент биіктігі Қазақстан тәуелсіздік алған 1991 жылға сілтейді. Ұшар басында — Самұрық, етегінде — ел тарихы туралы бедерлер. Ашық алаң, кез келген уақытта келуге болады.',
      en: 'Its height refers to 1991, the year of Kazakhstan’s independence. Samruk sits at the top and reliefs on the country’s history at the base. An open square you can visit at any time.',
    },
  },
  'wall-of-peace': {
    short: {
      ru: 'Монумент на проспекте Тауелсиздик, посвящённый миру и согласию.',
      kk: 'Тәуелсіздік даңғылындағы бейбітшілік пен келісімге арналған монумент.',
      en: 'A monument on Tauelsizdik Avenue dedicated to peace and accord.',
    },
    story: {
      ru: 'Короткая остановка рядом с площадью Независимости и Дворцом мира. Монумент продолжает тему мира и согласия, которой посвящена эта часть левого берега. Доступен круглосуточно.',
      kk: 'Тәуелсіздік алаңы мен Бейбітшілік сарайының жанындағы қысқа аялдама. Монумент сол жағалаудың осы бөлігіне арналған бейбітшілік пен келісім тақырыбын жалғастырады.',
      en: 'A short stop near Independence Square and the Palace of Peace. The monument continues the theme of peace and accord that this part of the Left Bank is devoted to. Open at all hours.',
    },
  },
  'mangilik-arch': {
    short: {
      ru: 'Триумфальная арка «Вечная страна» на проспекте Мангилик Ел.',
      kk: 'Мәңгілік Ел даңғылындағы «Мәңгілік Ел» салтанат қақпасы.',
      en: 'The “Eternal Nation” triumphal arch on Mangilik El Avenue.',
    },
    story: {
      ru: 'Арку открыли к 20-летию независимости. «Мәңгілік Ел» — «вечная страна», идея, которая дала имя и проспекту. Особенно красиво она смотрится на закате.',
      kk: 'Қақпа тәуелсіздіктің 20 жылдығына орай ашылды. «Мәңгілік Ел» идеясы даңғылға да атау берді. Қақпа күн батқанда ерекше әдемі көрінеді.',
      en: 'The arch opened for the 20th anniversary of independence. “Mangilik El”, the eternal nation, also gave the avenue its name. It looks best at sunset.',
    },
  },
  arbat: {
    short: {
      ru: 'Пешеходная набережная Есиля для неторопливой прогулки.',
      kk: 'Асықпай серуендеуге арналған Есіл жағалауы.',
      en: 'A pedestrian promenade along the Yesil for an unhurried walk.',
    },
    story: {
      ru: 'Набережная соединяет старый правый берег с видами на новый город за рекой. Здесь гуляют, катаются на велосипеде и смотрят на подсветку левого берега вечером. Открыта круглосуточно.',
      kk: 'Жағалау ескі оң жағалауды өзен арғы бетіндегі жаңа қаланың көріністерімен байланыстырады. Мұнда серуендейді, велосипед тебеді және кешке сол жағалаудың жарығын тамашалайды.',
      en: 'The promenade links the old Right Bank with views of the new city across the river. People walk, cycle and watch the Left Bank light up in the evening. Open at all hours.',
    },
  },
  botanical: {
    short: {
      ru: 'Ботанический сад с растениями разных климатических зон и оранжереей.',
      kk: 'Әртүрлі климаттық белдеулердің өсімдіктері мен жылыжайы бар ботаникалық бақ.',
      en: 'A botanical garden with plants from many climate zones and a glasshouse.',
    },
    story: {
      ru: 'Сад на левом берегу собирает деревья и растения Казахстана и других регионов мира. Здесь можно отдохнуть от городского масштаба и прогуляться по тенистым аллеям. Лучше всего — в тёплое время года.',
      kk: 'Сол жағалаудағы бақ Қазақстан мен әлемнің басқа өңірлерінің ағаштары мен өсімдіктерін жинайды. Мұнда қала ауқымынан демалып, көлеңкелі аллеялармен серуендеуге болады.',
      en: 'The Left Bank garden gathers trees and plants from Kazakhstan and other parts of the world, a break from the city’s scale with shady alleys. Best in the warm season.',
    },
  },
  'presidential-park': {
    short: {
      ru: 'Большой парк вокруг Дворца мира с видами на пирамиду и левый берег.',
      kk: 'Бейбітшілік сарайының айналасындағы пирамида мен сол жағалау көрінетін үлкен саябақ.',
      en: 'A large park around the Palace of Peace with views of the pyramid and the Left Bank.',
    },
    story: {
      ru: 'Аллеи парка ведут к пирамиде и площади Независимости, а с холма открывается вид на Ак Орду и небоскрёбы левого берега. Хорошее место, чтобы начать или закончить прогулку.',
      kk: 'Саябақ аллеялары пирамида мен Тәуелсіздік алаңына апарады, ал төбеден Ақорда мен сол жағалаудың зәулім үйлері көрінеді. Серуенді бастауға немесе аяқтауға жақсы орын.',
      en: 'Its alleys lead to the pyramid and Independence Square, and the hill looks out over Ak Orda and the Left Bank towers. A good place to start or end a walk.',
    },
  },
  triathlon: {
    short: {
      ru: 'Спортивный парк на берегу Есиля с дорожками для бега и велосипеда.',
      kk: 'Есіл жағасындағы жүгіру мен велосипедке арналған жолдары бар спорт саябағы.',
      en: 'A riverside sports park with running and cycling paths along the Yesil.',
    },
    story: {
      ru: 'Парк рядом с Президентским парком и парком Бауыржана Момышулы открыт рано утром и поздно вечером. Подходит для активной части прогулки и семейного отдыха у воды.',
      kk: 'Президенттік саябақ пен Бауыржан Момышұлы саябағының жанындағы саябақ таңертең ерте және кеш қараңғыда ашық. Белсенді серуен мен су жағасындағы отбасылық демалысқа лайық.',
      en: 'Next to Presidential Park and Baurzhan Momyshuly Park, it is open from early morning until late. Good for an active stretch of a walk or a family break by the water.',
    },
  },
  aquarium: {
    short: {
      ru: 'Океанариум с морскими обитателями в глубине материка.',
      kk: 'Құрлық ортасындағы теңіз тіршілігі бар мұхитаралы.',
      en: 'An oceanarium with marine life deep inland.',
    },
    story: {
      ru: 'Аквариумы с рыбами, скатами и другими морскими животными — неожиданное зрелище в степном городе далеко от моря. Хороший вариант для семейного визита, особенно в холодную погоду.',
      kk: 'Балықтар, скаттар және басқа да теңіз жануарлары бар аквариумдар — теңізден алыс дала қаласындағы күтпеген көрініс. Отбасымен баруға, әсіресе суық күні жақсы нұсқа.',
      en: 'Tanks of fish, rays and other sea creatures are a surprising sight in a steppe city far from any sea. A good family visit, especially in cold weather.',
    },
  },
  zheruyik: {
    short: {
      ru: 'Парк, названный в честь легендарной «земли обетованной» казахского фольклора.',
      kk: 'Қазақ фольклорындағы аңызға айналған уәде етілген жердің құрметіне аталған саябақ.',
      en: 'A park named after the legendary “promised land” of Kazakh folklore.',
    },
    story: {
      ru: 'Жерұйық — счастливая земля, которую, по легенде, искал мудрец Асан Кайгы. Парк предлагает тихие аллеи и место для отдыха вдали от монументального центра.',
      kk: 'Жерұйық — аңыз бойынша Асан Қайғы іздеген бақытты жер. Саябақ монументалды орталықтан алыс тыныш аллеялар мен демалыс орнын ұсынады.',
      en: 'Zheruyik is the happy land that, in legend, the sage Asan Kaigy searched for. The park offers quiet alleys and a place to rest away from the monumental centre.',
    },
  },
};

export const storyOf = (id: string): Story | undefined => stories[id];

export const storyNote: Text = {
  ru: 'Справка SAPAR · без ссылки на источник',
  kk: 'SAPAR анықтамасы · дереккөз сілтемесіз',
  en: 'SAPAR note · not linked to a source',
};
