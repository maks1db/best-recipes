# Соль

Личная коллекция рецептов с поиском, категориями, меню на неделю и общим списком покупок. React, Vite, TypeScript, FSD. Backend не используется, данные хранятся в JSON.

## Запуск

```bash
npm install
npm run dev
```

Проверки и production-сборка:

```bash
npm run lint
npm run format:check
npm run build
npm run preview
```

## Деплой на GitHub Pages

Команда соберёт проект, синхронизирует `dist` с соседним репозиторием `../recipes`, создаст коммит и отправит текущую ветку в `origin`:

```bash
npm run deploy
```

Публичный адрес: `https://maks1db.github.io/recipes/`. В настройках GitHub Pages выберите `Deploy from a branch` → `master` → `/(root)`.

## Поиск и импорт рецептов

Поиск по ингредиентам и технике на 1000.menu, Поварёнке, Еда.ру, Pro Multivarka и Повар.ру:

```text
/skill:find-recipes "курица, рис" "аэрогриль"
```

Способы приготовления: `аэрогриль` и `мультиварка`. Для импорта найденного рецепта выполните:

```text
/skill:import-recipe <ссылка> [категория]
```

Для импорта поддерживаются `1000.menu`, `povarenok.ru`, `eda.ru`, `iamcook.ru`, `pro-multivarka.com` и `povar.ru`. MCP-сервер запускается командой `npm run mcp`; его адаптеры находятся в `tools/recipe-mcp/src/adapters/`.

## Хранение данных

```text
public/recipes/<slug>/recipe.json  # рецепт
public/recipes/<slug>/cover.*      # локальные изображения
public/recipes/index.json          # индекс коллекции
```

В конструкторе меню выберите несколько блюд и настройте порции. Текущий состав сохраняется в браузере и восстанавливается после перезагрузки. Ссылка `/menu?recipes=…` обновляется автоматически и содержит весь набор блюд — сохранять JSON и пересобирать проект не требуется.

Рецепты можно добавлять в избранное кнопкой с сердцем. Раздел `/favorites` поддерживает поиск и фильтры по категориям, а состав избранного сохраняется в браузере.
