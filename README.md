# NEO FASHION · prototype

**[O'zbekcha](#ozbekcha) · [Русский](#русский) · [English](#english)**

### ▶ Open the prototype · Prototipni ochish · Открыть прототип
**https://timco2005.github.io/neo-fashion-prototype/** — telefon va kompyuterda, yuklab olmasdan / на телефоне и компьютере без скачивания / on phone and computer, no download

`index.html` — bitta fayl / один файл / one file. No install, no build, no internet needed (internet only loads the font).

### Versiyalar · Версии · Versions
| | UZ | RU | EN | Link |
|---|---|---|---|---|
| **v5** (joriy / текущая / current) | Katalog: korxonalar (imkoniyatlar, hozirgi bo'sh quvvat va mato, Pro targ'ibot va reklama — pullik) va mutaxassislar (ish namunalari, yutuqlar); xabarlar va jamoa yig'ish | Каталог: предприятия (возможности, свободные мощности и ткань сейчас, Pro-продвижение и реклама — платно) и специалисты (образцы работ, достижения); сообщения и сборка команды | Catalog: companies (capabilities, free capacity and fabric now, paid Pro promotion and ads) and specialists (work samples, achievements); messages and team building | [https://timco2005.github.io/neo-fashion-prototype/versions/v5/](https://timco2005.github.io/neo-fashion-prototype/versions/v5/) |
| **v4** | Mutaxassis tomoni: «Siz uchun buyurtmalar», bosqich qabul kuni to'lov, keyslar, sex kalendari; «Shunday tikish / Muallifni yollash» lentasi | Сторона специалиста: «Заказы для вас», выплата в день приёмки, кейсы, календарь цеха; лента «Сшить такое / Нанять автора» | Specialist side: “Orders for you”, payout on acceptance day, cases, workshop calendar; feed with “Make this / Hire the author” | [https://timco2005.github.io/neo-fashion-prototype/versions/v4/](https://timco2005.github.io/neo-fashion-prototype/versions/v4/) |
| **v3** | Mijoz oqimi, 9 bosqichli AI brif, hisob, ishlab chiqarish, jamoa, market, n8n orqali haqiqiy AI | Путь клиента, AI-бриф из 9 шагов, расчёт, производство, команда, маркет, настоящий AI через n8n | Client flow, 9-step AI brief, estimate, production, team, market, real AI via n8n | [https://timco2005.github.io/neo-fashion-prototype/versions/v3/](https://timco2005.github.io/neo-fashion-prototype/versions/v3/) |

Mutaxassis tomonini ko'rish uchun kirishda Konstruktor, Sex va boshqa rolni tanlang · Чтобы увидеть сторону специалиста, при входе выберите роль «Конструктор», «Цех» и др. · To see the specialist side, pick Pattern maker, Workshop or another specialist role at login.

Kod: `src/` → `python3 build.py` → `index.html` · Код: `src/` → `python3 build.py` → `index.html` · Code: `src/` → `python3 build.py` → `index.html`

---

## O'zbekcha

### Bu nima
**Fashion × IT × AI** xakatoni (Toshkent, 2026-yil 13-dekabr) uchun mobil ilovaning bosiladigan prototipi. Butun prototip bitta `index.html` faylda: o'rnatish ham, yig'ish ham kerak emas. Tillar: o'zbek, rus, ingliz (yuqoridagi tugmalar).

> **Muhim:** AI ulanmagan bo'lsa — demo: AI javoblari, rasmni aniqlash, Telegram orqali kirish, to'lov va bosqichlar summalari taqlid qilinadi. Haqiqiy pul ham, serverga so'rov ham yo'q.

### G'oya
Moda uchun AI-platforma: odam kiyim g'oyasini aytadi, AI uni brifga aylantiradi, **kod** mato sarfi, raskladka va narxni hisoblaydi, platforma jamoani (dizayner, konstruktor, sex…) topadi va tayyor kolleksiyani oldindan buyurtma bilan marketga chiqaradi. Partiya faqat buyurtmalar yig'ilgach tikiladi.

| Muammo | Tashkilotchilar brifidagi raqam | NEO FASHION javobi |
|---|---|---|
| Qoldiq mahsulot | to'qimachilikning 21%i sotilmaydi | Oldindan buyurtma: yig'ilgan partiya tikiladi |
| Ma'lumotlar fabrikagacha yetmaydi | faqat 4% kompaniyada bog'langan | Bitta brif, har mutaxassis o'z qismini ko'radi |
| O'z brendlari kam | eksportning 28%i ip-kalava | G'oyadan mahalliy sexdagi o'z partiyangizgacha |

### Qanday ochish
**Eng osoni:** havolani oching — https://timco2005.github.io/neo-fashion-prototype/ (iPhone, Android, kompyuter, yuklab olmasdan).

Yoki faylni yuklab oling:
1. GitHub'da yashil **Code** tugmasi → **Download ZIP**, yoki `index.html` faylini oching → **Download raw file**.
2. **Kompyuter (Windows, Mac):** faylni ikki marta bosing — brauzerda ochiladi.
3. **Android:** faylni yuklab oling → «Fayllar» → `index.html` → **Chrome** bilan oching.
4. **iPhone:** yuklab olingan fayl «Fayllar» ilovasida ishlamaydi — yuqoridagi havolani Safari'da oching.

### Haqiqiy AI ni ulash (lokal, n8n + Gemini)
Prototip AI siz ham ishlaydi (demo rejim). Haqiqiy AI uchta joyda ishlaydi: **rasm → teglar va brif**, **erkin matn → 9 maydonli brif**, **ovoz** (mikrofon, o'zbek tilida ham).
1. n8n → Workflows → **Import from file** → `n8n/neo-ai-workflow.json`.
2. «Build Gemini request» nodasini oching va `KEY` ga Gemini kalitini qo'ying (aistudio.google.com/apikey). Kalitni GitHub'ga yuklamang.
3. Workflow'ni **Active** qiling. Manzil: `http://localhost:5678/webhook/neo-ai`.
4. Repo papkasida: `python3 -m http.server 8000`, so'ng oching: `http://localhost:8000/?ai=http://localhost:5678/webhook/neo-ai` (yoki Profil → AI manzili).
5. **Telefon uchun:** n8n internetdan ko'rinishi kerak, masalan `cloudflared tunnel --url http://localhost:5678`. Keyin: `https://timco2005.github.io/neo-fashion-prototype/?ai=https://SIZNING-TUNEL.trycloudflare.com/webhook/neo-ai`.
Ovoz Chrome'da ishlaydi. AI ishlamasa, prototip «Qayta urinish» tugmasini va demo natijani ko'rsatadi.

### Demo ssenariy (5 daqiqa)
1. **Kirish** — Telegram (botga kod) yoki «Demo kirish», rol: Mijoz.
2. **Ilhom** — bazadan obraz tanlash yoki Pinterest skrinshotini yuklash, AI teglarni ko'rsatadi.
3. **Konstruktor** — mato, 14 rang, o'z printingiz, yozuv, nashivka (teri, denim, velvet).
4. **AI Studiya** — 9 bosqichli brif tugmalar bilan, «Hammasi to'g'rimi?».
5. **Hisob** — mato (m va kg), tejash, tannarx, narx; raskladka «oddiy va optimal»; kiyim rangini almashtirish.
6. **Ishlab chiqarish** — 10 bosqich: kim, necha kun, qancha so'm, vaqt shkalasi, muddat yetmasa ogohlantirish.
7. **Jamoa** — taklif, qarshi taklif, «mutaxassis ko'zi bilan» (faqat o'z roli uchun brif).
8. **Bosqichlar** — bosqichni qabul qilish → bayram oynasi; «Sotuvga chiqarish».
9. **Market** — qidiruv, «Mashhur», filtrlar; ulgurji (RFQ) 3 ta taklif bilan; pool buyurtma; oldindan buyurtma.

### Nima bor, nima yo'q
**Bor:** ssenariyning barcha ekranlari, brif bo'yicha formulali hisob, yuklanish skeleti, bo'sh holatlar, bayram oynasi, 3 til.
**Keyingi bosqich:** haqiqiy raskladka algoritmi (Shapely), xato ekrani, haqiqiy kirish, to'lov va yetkazish.

---

## Русский

### Что это
Кликабельный прототип мобильного приложения для хакатона **Fashion × IT × AI** (Ташкент, 13 декабря 2026). Весь прототип — один файл `index.html`, ничего не нужно устанавливать и собирать. Языки: узбекский, русский, английский (кнопки вверху).

> **Важно:** без подключённого AI это демо: ответы AI, распознавание фото, вход через Telegram, оплата и суммы по этапам имитируются. Реальных денег и запросов к серверу нет.

### Идея
AI-платформа для моды: человек описывает идею одежды, AI превращает её в бриф, **код** считает расход ткани, раскладку лекал и цену, платформа подбирает команду (дизайнер, конструктор, цех…) и выводит готовую коллекцию в маркет на предзаказ. Партию шьют, только когда набрались заказы.

| Боль | Цифра из брифа организаторов | Ответ NEO FASHION |
|---|---|---|
| Остатки и перепроизводство | 21% текстиля не продаётся | Предзаказ: шьём под набранную партию |
| Данные не доходят до фабрики | связаны лишь у 4% компаний | Один бриф, каждый специалист видит свою часть |
| Мало своих брендов | 28% экспорта — пряжа | От идеи до своей партии в местном цехе |

### Как открыть
**Проще всего:** откройте ссылку — https://timco2005.github.io/neo-fashion-prototype/ (iPhone, Android, компьютер, без скачивания).

Или скачайте файл:
1. На GitHub зелёная кнопка **Code** → **Download ZIP**, или откройте `index.html` → **Download raw file**.
2. **Компьютер (Windows, Mac):** двойной клик по файлу — откроется в браузере.
3. **Android:** скачайте файл → «Файлы» → `index.html` → открыть в **Chrome**.
4. **iPhone:** скачанный файл в «Файлах» не работает — откройте ссылку выше в Safari.

### Подключение настоящего AI (локально, n8n + Gemini)
Без AI прототип работает в демо-режиме. С AI работают три места: **фото → теги и бриф**, **свободный текст → бриф из 9 полей**, **голос** (микрофон, в том числе на узбекском).
1. n8n → Workflows → **Import from file** → `n8n/neo-ai-workflow.json`.
2. Откройте ноду «Build Gemini request» и вставьте ключ Gemini в `KEY` (aistudio.google.com/apikey). Не загружайте ключ в GitHub.
3. Включите воркфлоу (**Active**). Адрес: `http://localhost:5678/webhook/neo-ai`.
4. В папке репозитория: `python3 -m http.server 8000`, затем откройте `http://localhost:8000/?ai=http://localhost:5678/webhook/neo-ai` (или Профиль → Адрес AI).
5. **Для телефона:** n8n должен быть доступен из интернета, например `cloudflared tunnel --url http://localhost:5678`. Затем: `https://timco2005.github.io/neo-fashion-prototype/?ai=https://ВАШ-ТУННЕЛЬ.trycloudflare.com/webhook/neo-ai`.
Голос работает в Chrome. Если AI недоступен, прототип покажет кнопку «Повторить» и демо-результат.

### Демо-сценарий (5 минут)
1. **Вход** — Telegram (код для бота) или «Демо-вход», роль «Клиент».
2. **Вдохновение** — образ из базы или скриншот из Pinterest, AI показывает теги.
3. **Конструктор** — ткань, 14 цветов, свой принт, надпись, нашивка (кожа, деним, вельвет).
4. **AI-студия** — бриф за 9 шагов кнопками, итог «Всё верно?».
5. **Расчёт** — ткань в м и кг, экономия, себестоимость, цена; раскладка «обычная и оптимальная»; перекраска изделия.
6. **Производство** — 10 этапов: кто, сколько дней, сколько сумов, шкала сроков, предупреждение, если не успеваем.
7. **Команда** — приглашение, встречное предложение, «глазами специалиста» (бриф только для своей роли).
8. **Этапы** — принять этап → окно-празднование; «Выставить на продажу».
9. **Маркет** — поиск, «Популярное», фильтры; опт (RFQ) с тремя предложениями; пул-заказ; предзаказ.

### Что есть и чего нет
**Есть:** все экраны сценария, расчёт по формулам из брифа, скелетон-загрузка, пустые состояния, празднование, 3 языка.
**Следующий этап:** настоящий алгоритм раскладки (Shapely), экран ошибки, реальный вход, оплата и доставка.

---

## English

### What it is
A clickable mobile-app prototype for the **Fashion × IT × AI** hackathon (Tashkent, 13 December 2026). The whole prototype is one file, `index.html`: nothing to install or build. Languages: Uzbek, Russian, English (buttons at the top).

> **Note:** without AI connected this is a demo: AI replies, photo recognition, Telegram login, payments and stage amounts are simulated. No real money moves and nothing is sent to a server.

### The idea
An AI platform for fashion: a person describes a clothing idea, AI turns it into a brief, **code** calculates fabric, cutting layout and price, the platform assembles a team (designer, pattern maker, workshop…) and puts the finished collection on the market as a pre-order. The batch is sewn only once enough orders are in.

| Pain point | Figure from the organisers' brief | NEO FASHION's answer |
|---|---|---|
| Unsold stock | 21% of textiles go unsold | Pre-order: sew only the batch that filled |
| Data doesn't reach the factory | connected at only 4% of companies | One brief; each specialist sees their part |
| Few local brands | 28% of exports are yarn | From idea to your own batch at a local workshop |

### How to open
**Easiest:** open the link — https://timco2005.github.io/neo-fashion-prototype/ (iPhone, Android, computer, no download).

Or download the file:
1. On GitHub: green **Code** button → **Download ZIP**, or open `index.html` → **Download raw file**.
2. **Computer (Windows, Mac):** double-click the file — it opens in your browser.
3. **Android:** download the file → Files → `index.html` → open with **Chrome**.
4. **iPhone:** a downloaded file won't run in the Files app — open the link above in Safari.

### Connecting real AI (local, n8n + Gemini)
Without AI the prototype runs in demo mode. With AI three things are real: **photo → tags and brief**, **free text → 9-field brief**, **voice** (microphone, Uzbek included).
1. n8n → Workflows → **Import from file** → `n8n/neo-ai-workflow.json`.
2. Open the "Build Gemini request" node and paste your Gemini key into `KEY` (aistudio.google.com/apikey). Never commit the key to GitHub.
3. Set the workflow to **Active**. Address: `http://localhost:5678/webhook/neo-ai`.
4. In the repo folder: `python3 -m http.server 8000`, then open `http://localhost:8000/?ai=http://localhost:5678/webhook/neo-ai` (or Profile → AI address).
5. **For phones:** n8n must be reachable from the internet, e.g. `cloudflared tunnel --url http://localhost:5678`. Then: `https://timco2005.github.io/neo-fashion-prototype/?ai=https://YOUR-TUNNEL.trycloudflare.com/webhook/neo-ai`.
Voice works in Chrome. If AI is unavailable, the prototype shows a Retry button and a demo result.

### Demo script (5 minutes)
1. **Login** — Telegram (code for the bot) or "Demo login", role: Client.
2. **Inspiration** — pick a look or upload a Pinterest screenshot; AI shows tags.
3. **Builder** — fabric, 14 colours, your own print, lettering, a patch (leather, denim, corduroy).
4. **AI Studio** — a 9-step brief with buttons, then "Is everything right?".
5. **Estimate** — fabric in m and kg, savings, cost, price; standard vs optimised layout; repaint the item.
6. **Production** — 10 stages: who, how many days, how much, a timeline, and a warning if the deadline is too tight.
7. **Team** — invite, counter-offer, "see as the specialist" (brief only for their role).
8. **Milestones** — accept a milestone → celebration; "Put on sale".
9. **Market** — search, "Popular", filters; wholesale RFQ with three offers; pool order; pre-order.

### What's in and what's next
**In:** every screen of the script, formula-based estimate from the brief, skeleton loading, empty states, celebration, 3 languages.
**Next:** a real nesting algorithm (Shapely), an error screen, real login, payments and delivery.

---

Design: pink `#e0004a` (slightly darker than `#ff0a54` so white text reads), graphite `#2B2529`, light pink background, Manrope font, 44 px tap targets, floating capsule menu in the thumb zone. Future stack: Flutter · FastAPI · Google Gemini · Shapely · Telegram bot login. Principle: **code calculates, AI explains**.
