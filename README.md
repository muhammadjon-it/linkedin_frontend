# LinkedIn Clone — Frontend

Frontend социальной сети LinkedIn, разработанный в рамках экзаменационного командного проекта.

## 1. Команда проекта

| Developer | Роль |
|---|---|
| Muhammadjon | Team Lead / Fullstack Developer |
| Habiba | Fullstack Developer |

## 2. Технологии

- Next.js — App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Axios
- TanStack Query
- Zustand
- React Hook Form
- Zod
- Git & GitHub

## 3. Структура проекта

| Директория | Назначение |
|---|---|
| app/ | Страницы и маршрутизация |
| components/ | React-компоненты |
| components/ui/ | Общие UI-компоненты |
| api/ | Запросы к Backend |
| hooks/ | Custom Hooks и TanStack Query |
| store/ | Глобальное состояние Zustand |
| schemas/ | Валидация данных через Zod |
| types/ | TypeScript Types и Interfaces |
| lib/ | Конфигурация и вспомогательные функции |
| public/ | Изображения и статические файлы |

## 4. Распределение задач

### Muhammadjon — Developer 1

**Profile**

- Просмотр профиля пользователя
- Редактирование профиля
- Avatar и Cover
- About и Location
- Experience
- Education
- Skills

**Network**

- Рекомендации пользователей
- Отправка запросов
- Принятие запросов
- Отклонение запросов
- Удаление connections

**Search**

- Поиск пользователей
- Поиск по имени и headline
- Отображение результатов, живой поиск и история аккаунта

**Jobs**

- Список вакансий
- Детальная страница вакансии
- Отправка заявки
- Отображение статуса заявки

### Файлы Muhammadjon

- app/profile/[id]/page.tsx
- app/network/page.tsx
- app/search/page.tsx
- app/jobs/page.tsx
- app/jobs/[id]/page.tsx
- components/profile/
- components/network/
- components/search/
- components/jobs/
- api/users.ts
- api/connections.ts
- api/jobs.ts
- hooks/useProfile.ts
- hooks/useConnections.ts
- hooks/useJobs.ts
- schemas/profile.schema.ts
- types/user.ts
- types/connection.ts
- types/job.ts

### Habiba — Developer 2

**Feed**

- Отображение публикаций
- Создание публикаций
- Редактирование публикаций
- Удаление публикаций
- Likes
- Comments
- Сортировка публикаций

**Messaging**

- Список диалогов
- Отображение сообщений
- Отправка сообщений
- Обновление сообщений через polling каждые 3–5 секунд
- Переписка между connections

**Notifications**

- Список уведомлений
- Непрочитанные уведомления
- Notification Badge
- Отметка уведомлений как прочитанных

### Файлы Habiba

- app/feed/page.tsx
- app/messages/page.tsx
- app/notifications/page.tsx
- components/feed/
- components/messages/
- components/notifications/
- api/posts.ts
- api/messages.ts
- api/notifications.ts
- hooks/usePosts.ts
- hooks/useMessages.ts
- hooks/useNotifications.ts
- schemas/post.schema.ts
- types/post.ts
- types/message.ts
- types/notification.ts

## 5. Общие задачи

Следующие задачи выполняются совместно:

- Login
- Register
- Logout
- Authentication
- Protected Routes
- Header
- Root Layout
- TanStack Query Provider
- Axios Configuration
- Zustand Auth Store
- Общие UI-компоненты
- Responsive Design
- Loading States
- Error Handling
- Финальное тестирование

### Общие файлы

- app/login/page.tsx
- app/register/page.tsx
- app/layout.tsx
- app/page.tsx
- app/globals.css
- app/providers.tsx
- components/Header.tsx
- components/AuthGuard.tsx
- components/ui/
- api/auth.ts
- hooks/useAuth.ts
- store/authStore.ts
- schemas/auth.schema.ts
- types/auth.ts
- lib/axios.ts
- lib/utils.ts
- package.json
- package-lock.json
- tsconfig.json
- next.config.ts
- .env.example
- .gitignore
- README.md
- AGENTS.md

Изменение общих файлов необходимо заранее согласовывать с другим разработчиком.

## 6. Правила архитектуры

### API

Все HTTP-запросы должны находиться в директории api/.

Axios должен использовать общую конфигурацию из lib/axios.ts.

Необходимо передавать JWT-токен в Authorization Header для защищённых запросов.

### TanStack Query

- useQuery — получение данных.
- useMutation — создание, изменение и удаление данных.
- invalidateQueries — обновление данных после изменений.
- refetchInterval — периодическое обновление сообщений.

### Zustand

Используется для управления состоянием авторизации и данными текущего пользователя.

Не следует дублировать серверные данные TanStack Query в Zustand без необходимости.

JWT хранится в `localStorage`, восстанавливается при обновлении страницы и
удаляется при выходе. Скрипты на том же origin могут прочитать токен при XSS.
`localStorage` сохраняется после закрытия вкладки, поэтому на общем устройстве
нужно выйти из аккаунта.

### Forms

Для форм используются React Hook Form и Zod.

Все обязательные поля должны проходить валидацию.

### TypeScript

Необходимо использовать понятные типы и интерфейсы.

Избегать необоснованного использования any.

### UI

- Использовать Tailwind CSS.
- Использовать общие компоненты shadcn/ui.
- Использовать Lucide React для иконок.
- Поддерживать мобильные устройства от 375px.
- Соблюдать единый стиль интерфейса.

## 7. Установка проекта

Клонирование репозитория:

```bash
git clone https://github.com/muhammadjon-it/linkedin_frontend.git
cd linkedin_frontend
```

Установка зависимостей:

```bash
npm install
```

Создание файла окружения:

```bash
cp .env.example .env.local
```

Переменная окружения:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Запуск проекта:

```bash
npm run dev
```

Frontend:

http://localhost:3000

Backend:

http://localhost:4000

Production Build:

```bash
npm run lint
npx tsc --noEmit
npm run build
npm start
```

## 8. GitHub Workflow

Ветка main является основной защищённой веткой проекта.

Прямой push в main запрещён. Все изменения добавляются через Pull Request

### Начало работы

Перед созданием новой ветки:

```bash
git switch main
git pull origin main
```

### Ветки Muhammadjon

- feature/muhammadjon/profile
- feature/muhammadjon/network
- feature/muhammadjon/search
- feature/muhammadjon/jobs

### Ветки Habiba

- feature/habiba/feed
- feature/habiba/messages
- feature/habiba/notifications

### Создание ветки

Пример для Muhammadjon:

```bash
git switch -c feature/muhammadjon/profile
```

Пример для Habiba:

```bash
git switch -c feature/habiba/feed
```

### Сохранение изменений

```bash
git status
git add .
git commit -m "feat: implement profile page"
```

### Отправка изменений

```bash
git push -u origin feature/muhammadjon/profile
```

### Pull Request

1. Открыть GitHub.
2. Нажать Compare & pull request.
3. Выбрать base: main.
4. Выбрать свою feature branch.
5. Написать название и описание изменений.
6. Назначить второго разработчика Reviewer.
7. Дождаться Code Review.
8. Исправить замечания при необходимости.
9. Получить Approve.
10. Выполнить Merge

Автор Pull Request не может самостоятельно одобрить собственный запрос.

## 9. Commit Convention

| Prefix | Назначение |
|---|---|
| feat | Новая функциональность |
| fix | Исправление ошибки |
| style | Изменение оформления |
| refactor | Улучшение структуры кода |
| docs | Документация |
| chore | Настройка проекта |
| test | Тестирование |

Примеры:

```text
feat: implement profile page
feat: add post creation
feat: implement messaging
fix: resolve login error
style: improve mobile layout
docs: update README
chore: initialize frontend structure
```

Каждый разработчик должен сделать минимум 10 содержательных commits.

## 10. Правила командной работы

- Работать только в своей feature branch.
- Не изменять чужие файлы без согласования.
- Не выполнять прямой push в main.
- Не удалять чужой код.
- Не устанавливать дополнительные библиотеки без согласования.
- Проверять код перед commit.
- Проверять Pull Request перед Approve.
- Использовать понятные названия переменных и функций.
- Не усложнять архитектуру без необходимости.
- Не добавлять секретные данные в GitHub.
- Не отправлять node_modules, .next и .env.local в репозиторий.
- Согласовывать изменения API с Backend Developer.
- Каждый разработчик должен понимать и уметь объяснить собственный код.

## 11. Project Checklist

### Общая настройка

- [ ] Next.js Setup
- [ ] TypeScript Setup
- [ ] Tailwind CSS
- [ ] shadcn/ui
- [ ] Axios Configuration
- [ ] TanStack Query Provider
- [ ] Zustand Auth Store
- [ ] Header and Layout
- [ ] Login
- [ ] Register
- [ ] Protected Routes

### Muhammadjon

- [ ] Profile
- [ ] Edit Profile
- [ ] Experience
- [ ] Education
- [ ] Skills
- [ ] Network
- [ ] Connections
- [ ] Search
- [ ] Jobs
- [ ] Job Applications

### Habiba

- [ ] Feed
- [ ] Create Post
- [ ] Edit Post
- [ ] Delete Post
- [ ] Likes
- [ ] Comments
- [ ] Messages
- [ ] Conversations
- [ ] Notifications
- [ ] Notification Badge

### Финальная проверка

- [ ] Backend Integration
- [ ] Responsive Design
- [ ] Loading States
- [ ] Error Handling
- [ ] Authentication Testing
- [ ] Production Build
- [ ] Test Accounts
- [ ] Documentation
- [ ] Demo Presentation

## 12. Репозитории

Frontend:

https://github.com/muhammadjon-it/linkedin_frontend

Backend:

https://github.com/muhammadjon-it/linkedin_backend

## 13. Санҷиш ва демо

Backend бо `NEXT_PUBLIC_API_URL` танзим мешавад. Origin-и Frontend бояд дар `CORS_ALLOWED_ORIGINS`-и Backend иҷозат дошта бошад. Пеш аз намоиш Backend-ро бо JSON-и demo оғоз кунед ва ду аккаунти тестиро истифода баред. Ҳисобҳои воқеиро барои демо истифода набаред.

1. Муҳаммадҷон Register/Login, таҳрири Profile, Preview ва сабти Avatar/Cover, Connections, Live Search ва History, Jobs filters ва Apply-ро нишон медиҳад.
2. Ҳабиба Feed, Like ва Comments, паём аз Profile ва badge-и Notifications-ро бо аккаунти дуюм нишон медиҳад.
3. Ҳар ду иштирокчӣ роҳро аз UI ва Axios то Router, middleware, controller ва JSON шарҳ медиҳанд.

Дар Header ҷустуҷӯ бе Enter оғоз мешавад. History ҳангоми интихоби натиҷа ё See all сабт мешавад. Дар `/search` query дар URL мемонад. Badge пурсиши 10-сониягии Notification-ро таъмин мекунад. Саҳифаи Notifications ҳамин cache-ро мехонад. Messaging танҳо баъди қабул кардани connection фаъол мешавад.

Барои production маҳдудиятҳои localStorage, захираи пойдори JSON ва таъминоти backup-ро бо дастури Backend муқоиса кунед.

### Repost, Saved ва media

- Дар Feed бо **Photo**, **Video** ё **Write post** Dialog-и нашрро кушоед. Файлро интихоб кунед ё ба Dialog кашола кунед. Пеш аз нашр сурат ё видеоро санҷида, дар ҳолати зарурӣ хориҷ кунед.
- Пост метавонад танҳо матн, то 10 сурати JPG/JPEG/PNG/WebP бо ҳадди 5 MiB барои ҳар сурат, ё як видеои MP4/WebM то 50 MiB дошта бошад. Дар Edit Post файли пешина метавонад нигоҳ дошта, иваз ё хориҷ шавад. Постҳои қаблии `imageUrl` ҳам намоиш дода мешаванд.
- Менюи **Repost** бознашри мустақим, **Repost with your thoughts** ва **Undo repost**-ро дар бар мегирад. Барои санҷиши огоҳинома аз аккаунти дуюм пости аккаунти аввалро бознашр кунед.
- **Save** постро ба `/saved` илова мекунад. Пайванди **Saved posts** дар Feed мавҷуд аст. Барои санҷиши хусусигӣ ва нигоҳдории маълумот аз аккаунти аввал постеро Save кунед, ба аккаунти дигар гузаред ва баъд боз ба аккаунти аввал ворид шавед.
- Барои Frontend-и ҷудогона `NEXT_PUBLIC_API_URL` бояд ба URL-и Backend бо `/api` ишора кунад. Сурату видеоҳои маҳаллӣ аз ҳамон origin-и Backend, зери `/uploads/posts/`, бор мешаванд.

## 14. Статус проекта

In Development

Exam Team Project — LinkedIn Clone

Developed by Muhammadjon & Habiba.
