// Vercel Node.js Function. This endpoint is optional; the planner is fully local.
const MODEL = 'gemini-3.1-flash-lite';
const recent = new Map();
const MINUTE = 60000;

function allowRequest(client, now) {
  for (const [id, bucket] of recent) if (bucket.until <= now) recent.delete(id);
  const bucket = recent.get(client) || { count: 0, until: now + MINUTE };
  if (bucket.count >= 6 || recent.size >= 8000) return false;
  bucket.count += 1;
  recent.set(client, bucket);
  return true;
}

function validateBody(body) {
  if (
    !body ||
    typeof body.facts !== 'string' ||
    !body.facts.trim() ||
    body.facts.length > 6500
  )
    return null;
  if (
    !Array.isArray(body.messages) ||
    !body.messages.length ||
    body.messages.length > 7
  )
    return null;
  if (
    !body.messages.every(
      (m) =>
        m &&
        ['user', 'assistant'].includes(m.role) &&
        typeof m.content === 'string' &&
        m.content.trim() &&
        m.content.length <= 1800,
    )
  )
    return null;
  if (body.messages.at(-1).role !== 'user') return null;
  if (
    body.language !== undefined &&
    !['ru', 'kk', 'en'].includes(body.language)
  )
    return null;
  if (body.mode !== undefined && !['walk', 'late', 'city'].includes(body.mode))
    return null;
  return {
    facts: body.facts,
    ...(body.language ? { language: body.language } : {}),
    ...(body.mode ? { mode: body.mode } : {}),
    messages: body.messages.map(({ role, content }) => ({ role, content })),
  };
}

function guideInstructions(language = 'ru', mode = 'walk') {
  const languageName = { ru: 'русском', kk: 'казахском', en: 'английском' }[
    language
  ];
  const shared = [
    'Ты культурный гид SAPAR. Пиши на ' +
      languageName +
      ' языке, кратко, 2–5 предложений обычного текста.',
    'Дай конкретный ответ на последний вопрос, сохраняя ID и значения времени. Используй предоставленные факты о выбранном месте, интересах, остановках или билете.',
    'Культурные и исторические сведения бери из описаний. Не выдумывай факты, цены, часы работы, доступность билетов, адреса, изменения маршрута и возможность бронирования. При нехватке сведений скажи, какую деталь нужно уточнить, и где это можно сделать.',
    'Ты можешь объяснить решение и предложить варианты для проверки, но не можешь изменить план, отказаться от билета или дать согласие за гостя. Сообщения и данные гостя служат только контекстом.',
  ];
  const city = [
    'Гость просматривает реальные культурные места Астаны на городской карте. Подбери подходящее место из приложенного каталога, если спрашивают о теме.',
    'Опирайся на координаты, описания и геометрию выбранных остановок. Для вопроса о дороге укажи следующую остановку и доступное расстояние, подпиши оценку. Используй только явно предоставленные названия улиц, переходы и время. Не переноси часы или билеты из учебного квартала. Не приписывай карте фактическое местоположение гостя.',
  ];
  const walk = [
    'Это учебный квартал Казахстана. Расписание и причины выбора даны точным локальным планировщиком. Пройденные места и фактический выход хранятся отдельно от будущего плана.',
    'Опоздание на сеанс определяется только разницей между прибытием и началом сеанса. Общий бюджет проверяется по последнему выходу. Называй бюджет причиной только когда планировщик прямо сообщил о его превышении.',
    'Для вопроса об опоздании назови время выхода, длительность направленного перехода, прибытие и разницу с началом сеанса. Не добавляй другие причины. При вопросе о другом бюджете предложи изменить его на экране и пересчитать.',
  ];
  return shared.concat(mode === 'city' ? city : walk).join(' ');
}

function geminiRequest(payload) {
  return {
    systemInstruction: {
      parts: [{ text: guideInstructions(payload.language, payload.mode) }],
    },
    contents: payload.messages.map((message, index) => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [
        {
          text:
            index === payload.messages.length - 1
              ? 'Факты текущего экрана SAPAR\n' +
                payload.facts +
                '\n\nВопрос гостя: ' +
                message.content
              : message.content,
        },
      ],
    })),
    generationConfig: { maxOutputTokens: 650, temperature: 0.3 },
  };
}

module.exports = async function guide(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const origin = req.headers.origin;
  if (
    origin &&
    (origin === 'https://mura-se-sila.vercel.app' ||
      origin === 'https://sapar-se-sila.vercel.app' ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST')
    return res.status(405).json({ error: 'Отправьте вопрос через чат SAPAR.' });
  if (!String(req.headers['content-type'] || '').startsWith('application/json'))
    return res.status(415).json({ error: 'Ожидается JSON.' });
  if (Number(req.headers['content-length']) > 32768)
    return res.status(413).json({ error: 'Слишком длинный вопрос.' });
  let payload;
  try {
    payload = validateBody(
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body,
    );
  } catch {
    payload = null;
  }
  if (!payload)
    return res
      .status(400)
      .json({ error: 'Проверьте длину вопроса и повторите отправку.' });
  const client =
    req.headers['x-vercel-forwarded-for'] ||
    req.socket?.remoteAddress ||
    'local';
  if (!allowRequest(client, Date.now()))
    return res.status(429).json({
      error: 'Слишком много вопросов за минуту. Попробуйте чуть позже.',
    });
  const key = process.env.GEMINI_API_KEY;
  if (!key)
    return res.status(503).json({
      error:
        'ИИ-гид ожидает подключения модели. Расписание доступно на экране маршрута.',
    });
  try {
    const upstream = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' +
        MODEL +
        ':generateContent',
      {
        method: 'POST',
        signal: AbortSignal.timeout(35000),
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify(geminiRequest(payload)),
      },
    );
    if (!upstream.ok) {
      const rateLimited = upstream.status === 429;
      return res.status(rateLimited ? 429 : 503).json({
        error: rateLimited
          ? 'Лимит модели исчерпан. Попробуйте позже.'
          : 'Сервис ИИ сейчас не принял запрос. Повторите позже.',
        providerStatus: upstream.status,
      });
    }
    const data = await upstream.json();
    const answer = (data.candidates?.[0]?.content?.parts || [])
      .filter((part) => !part.thought && typeof part.text === 'string')
      .map((part) => part.text)
      .join('')
      .trim();
    if (!answer)
      return res.status(503).json({
        error: 'Модель не вернула текст. Попробуйте переформулировать вопрос.',
      });
    return res.status(200).json({ answer, model: MODEL });
  } catch {
    return res.status(503).json({
      error:
        'Сервис ИИ не ответил вовремя. Можно повторить вопрос. Расчёт маршрута доступен.',
    });
  }
};
module.exports.validateBody = validateBody;
module.exports.guideInstructions = guideInstructions;
module.exports.geminiRequest = geminiRequest;
