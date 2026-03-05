# Project Instructions

## Tech Stack

- React + TypeScript (strict mode)
- Redux Toolkit + RTK Query
- Tailwind CSS
- ESLint + Prettier

## Architecture

- Repository pattern для доступа к данным; бизнес-логика — в сервисах и хуках, не в компонентах.
- Структура: `app/` → `features/` → `entities/` (опц.) → `shared/` → `widgets/` (опц.).
- Зависимости только вниз: `shared` не зависит от `features`, `entities` не зависят от фич.

## Core Rules

- **TypeScript**: `strict: true`, без `any` (только с TODO), `unknown` вместо `any`, минимум `as`.
- **React**: только функциональные компоненты; тонкие компоненты, логика в хуках/сервисах.
- **RTK Query**: типизированные endpoints, `providesTags`/`invalidatesTags`, трансформация данных в `transformResponse` или отдельных функциях.
- **Tailwind**: токены в конфиге, повторяющиеся классы — в UI-компоненты; без магических значений.
- **API типы**: централизованно (`shared/api/types.ts` или `entities/<entity>/model/types.ts`), маппинг через отдельные функции.
- **Ошибки**: loading/success/error для асинхронных операций; без пустых `catch`.
- **a11y**: семантическая разметка, клавиатурная навигация, `aria-*`, связь `label`↔`input`.
- **Тесты**: unit для логики/хуков, React Testing Library для критичных сценариев.

## Naming

| Что | Формат | Пример |
|-----|--------|--------|
| Компонент / файл компонента | `PascalCase` | `UserCard.tsx` |
| Хук | `use` + `PascalCase` | `useAuth.ts` |
| Слайс | `camelCase` + `Slice` | `authSlice.ts` |
| API slice | `camelCase` + `Api` | `usersApi.ts` |
| Утилита / функция / переменная | `camelCase` | `formatDate.ts` |
| Типы / интерфейсы | `PascalCase` | `UserDto`, `CreatePostRequest` |
| Константы | `UPPER_SNAKE_CASE` | `MAX_RETRY_COUNT` |
| Папка фичи | `kebab-case` | `features/user-profile/` |
| Колонки БД | `snake_case` | `created_at` |

## Formatting

- ESLint + Prettier — единственный источник правды; код с ошибками ESLint не коммитить.
