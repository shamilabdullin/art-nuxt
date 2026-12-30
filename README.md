# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Шпаргалка по разработке

### Каркас `.vue`-файла — сниппет `vsfc`

В пустом `.vue`-файле набрать `vsfc` и нажать `Tab`:

```vue
<script setup lang="ts">

</script>

<template>
  <div class="appheader">

  </div>
</template>

<style lang="scss" scoped>
.appheader {
}
</style>
```

- Класс корневого элемента = имя файла в нижнем регистре (`AppHeader.vue` → `appheader`).
- `Tab` переключает курсор: `<script>` → имя класса (меняется сразу и в стилях) → содержимое шаблона.
- Для Header / Footer корневой `div` заменить на семантический `<header>` / `<footer>`.
- Сниппет пользовательский (работает во всех проектах):
  `~/Library/Application Support/Code/User/snippets/vue-sfc.code-snippets`.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

### Когда каталог музея недоступен

Сервер сначала обращается к API Art Institute of Chicago. Если Cloudflare возвращает
`403` с заголовком `cf-mitigated: challenge`, поиск, пагинация и карточки работают по
[официальной выгрузке музея](https://github.com/art-institute-of-chicago/api-data).
На странице видна дата выгрузки. Следующий запрос снова проверяет API.

Если файла каталога ещё нет, `npm run dev` и `npm run build` проверяют доступность API.
При запросе проверки Cloudflare скрипт скачивает две таблицы с
[Hugging Face](https://huggingface.co/datasets/art-institute-of-chicago/api-data) (около 43 МБ).
Для ручного обновления запусти `npm run catalog:sync` перед запуском Nuxt или сборкой.
Скрипту нужен Node.js с поддержкой TypeScript и Zstandard, например Node.js 24.

В `server/assets/catalog.json.gz` попадают авторы и работы с изображением и признаком
`is_public_domain`. HTML-описания и сами изображения в архив не входят. Файл игнорируется
Git и включается только в серверную сборку. Поиск по подстроке проходит по всем названиям,
число доступных страниц ограничено первыми 1000 результатами, как в API.

В разделе «Авторы» показаны только авторы, у которых есть хотя бы одна работа в галерее.
Сначала идут авторы с наибольшим числом доступных работ. Для API список идентификаторов
кешируется на час, а для выгрузки он формируется один раз при чтении архива.

Если выгрузки нет, при той же проверке Cloudflare остаётся подборка из 12 работ
в `server/data/featured-collection.json`. Для изображений используется отдельный IIIF-прокси
[art-v2.0](https://art-v20.vercel.app/), когда прямой запрос к музею тоже требует проверки.

## Тесты

Тесты компонентов лежат рядом с ними в файлах `*.test.ts`. Vitest запускает их в
`happy-dom` без dev-сервера. Компоненты монтируем через `@vue/test-utils`.
В этом окружении нет автоимпортов Nuxt.

```bash
npm test                                  # один запуск всех тестов
npm run test:watch -- PaintingFilterInput  # повторять при изменениях
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
