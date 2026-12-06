# Collections and data

Each item needs a `label` and a unique `id`. Keep the same ID when you update an item so Tessiox can preserve its selection. Fields such as `symbol`, `description`, `categoryIds`, `tags`, and `metadata` are optional. An empty collection shows an empty state.

## Load a JSON collection

Save a version 1 collection as a JSON file, such as `albums.json`.

```json
{
  "schemaVersion": 1,
  "id": "albums",
  "label": "Favorite albums",
  "categories": [{ "id": "ambient", "label": "Ambient" }],
  "items": [
    { "id": "midnight-sky", "label": "Midnight Sky", "categoryIds": ["ambient"] }
  ]
}
```

Serve the file from your app and pass the parsed collection to Tessiox.

```js
import { createTessiox } from '@blcklab/tessiox/dom';

const response = await fetch('/albums.json');
if (!response.ok) throw new Error('Could not load albums');

const collection = await response.json();
createTessiox('#albums', collection);
```

The [collection schema](../schema/collection.v1.schema.json) is also available at `@blcklab/tessiox/schema/collection.v1.json`.

## Load results from a server

For server-side searching, filtering, or paging, pass a `source` with an `id` and an async `load(query, signal)` function. The function returns `{ items, total?, hasMore? }`. Pass the signal to your request so Tessiox can cancel it when the query changes. Use either `items` or `source` for a collection.
