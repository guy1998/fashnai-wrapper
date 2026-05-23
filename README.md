# fashnai-wrapper

A React component wrapper for the [Fashn.ai](https://fashn.ai/) virtual try-on API. Drop a modal onto any product page and let shoppers see how garments look on them in seconds.

---

## Features

- **Zero dependencies** — only React as a peer dependency
- **`<img>`-style `src` prop** — pass any URL or base64 data URI as the garment image
- **Drag-and-drop + click-to-upload** for the model photo
- **Full UI customisation** via style/className props and text overrides
- **Custom trigger** — replace the default button with any element
- **TypeScript-first** — complete type definitions included
- **Accessible** — portal-based modal, focus trap, ESC to close, ARIA attributes

---

## Installation

```bash
npm install fashnai-wrapper
# or
yarn add fashnai-wrapper
# or
pnpm add fashnai-wrapper
```

Get a Fashn.ai API key at **https://fashn.ai/**.

---

## Quick start

```tsx
import { FashnaiModal } from 'fashnai-wrapper';

function ProductPage() {
  return (
    <div>
      <img src="https://example.com/white-shirt.jpg" alt="White shirt" />

      <FashnaiModal
        apiKey="YOUR_FASHNAI_API_KEY"
        src="https://example.com/white-shirt.jpg"
        category="tops"
        onSuccess={(resultUrl) => console.log('Result:', resultUrl)}
      />
    </div>
  );
}
```

That's it. Clicking **Try On** opens a modal where the shopper uploads their photo. When the API finishes, the result image is displayed inside the modal and the `onSuccess` callback fires.

---

## Props reference

### Required

| Prop | Type | Description |
|------|------|-------------|
| `apiKey` | `string` | Your Fashn.ai API key |
| `src` | `string` | Garment image — URL or base64 data URI (just like `<img src>`) |

### Optional — API

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `category` | `'tops' \| 'bottoms' \| 'one-pieces'` | `'tops'` | Garment category required by the API |
| `fashnParams` | `FashnaiRunParams` | — | Advanced Fashn.ai parameters (see below) |

### Optional — Behaviour

| Prop | Type | Description |
|------|------|-------------|
| `trigger` | `ReactNode` | Replace the default button with any element |
| `onSuccess` | `(resultUrl: string) => void` | Called when the try-on image is ready |
| `onError` | `(error: string) => void` | Called when the API returns an error |
| `onClose` | `() => void` | Called whenever the modal closes |

### Optional — Text

| Prop | Type | Default |
|------|------|---------|
| `title` | `string` | `'Virtual Try-On'` |
| `uploadLabel` | `string` | `'Your photo'` |
| `uploadHint` | `string` | `'Click or drag & drop a photo of yourself'` |
| `confirmLabel` | `string` | `'Try It On'` |
| `cancelLabel` | `string` | `'Cancel'` |
| `loadingLabel` | `string` | `'Generating your look…'` |
| `resultLabel` | `string` | `'Your look'` |
| `retryLabel` | `string` | `'Try again'` |
| `triggerLabel` | `string` | `'Try On'` |

### Optional — Styling

| Prop | Type | Description |
|------|------|-------------|
| `overlayStyle` | `CSSProperties` | Override the backdrop overlay styles |
| `modalStyle` | `CSSProperties` | Override the modal card styles |
| `headerStyle` | `CSSProperties` | Override the modal header styles |
| `bodyStyle` | `CSSProperties` | Override the modal body styles |
| `footerStyle` | `CSSProperties` | Override the modal footer styles |
| `triggerStyle` | `CSSProperties` | Override the default trigger button styles |
| `overlayClassName` | `string` | Extra class on the overlay |
| `modalClassName` | `string` | Extra class on the modal card |
| `triggerClassName` | `string` | Extra class on the default trigger button |

---

## Advanced API parameters (`fashnParams`)

These map directly to the Fashn.ai API body fields:

```ts
interface FashnaiRunParams {
  adjust_hands?: boolean;      // More natural hand placement
  restore_background?: boolean; // Keep original background
  restore_clothes?: boolean;   // Preserve original clothing details
  long_top?: boolean;          // For garments longer than a standard top
  cover_feet?: boolean;        // Full-length garments covering feet
  flat_lay?: boolean;          // Keep garment flat / unfolded
  mode?: 'quality' | 'balanced' | 'performance';
  num_samples?: number;        // 1–4 output images
  seed?: number;               // -1 for random
}
```

---

## Usage examples

### Default button

```tsx
<FashnaiModal
  apiKey="sk-..."
  src="https://cdn.example.com/dress.jpg"
  category="one-pieces"
/>
```

### Custom trigger element

```tsx
<FashnaiModal
  apiKey="sk-..."
  src="https://cdn.example.com/jeans.jpg"
  category="bottoms"
  trigger={
    <button className="my-brand-button">
      Enter the fitting room
    </button>
  }
/>
```

### Localised text

```tsx
<FashnaiModal
  apiKey="sk-..."
  src={product.imageUrl}
  category="tops"
  title="Probier es an"
  uploadLabel="Dein Foto"
  uploadHint="Klicke hier oder ziehe ein Foto hierher"
  confirmLabel="Anprobieren"
  cancelLabel="Abbrechen"
  loadingLabel="Wird verarbeitet…"
  resultLabel="Dein Look"
  retryLabel="Nochmal versuchen"
/>
```

### Style overrides

```tsx
<FashnaiModal
  apiKey="sk-..."
  src={product.imageUrl}
  category="tops"
  modalStyle={{ borderRadius: 0, maxWidth: 800 }}
  overlayStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
  triggerStyle={{ background: '#e11d48', color: '#fff' }}
/>
```

### With callbacks

```tsx
<FashnaiModal
  apiKey="sk-..."
  src={product.imageUrl}
  category="tops"
  onSuccess={(url) => {
    // Save to cart, show notification, etc.
    analytics.track('tryon_success', { resultUrl: url });
  }}
  onError={(message) => {
    // Show toast, log to Sentry, etc.
    toast.error(`Try-on failed: ${message}`);
  }}
  onClose={() => {
    // Track modal dismissals
    analytics.track('tryon_closed');
  }}
/>
```

### Advanced parameters

```tsx
<FashnaiModal
  apiKey="sk-..."
  src={product.imageUrl}
  category="tops"
  fashnParams={{
    mode: 'quality',
    restore_background: true,
    adjust_hands: true,
    num_samples: 1,
  }}
/>
```

---

## `useFashnai` hook

For fully custom UIs you can use the underlying hook directly:

```tsx
import { useFashnai } from 'fashnai-wrapper';

function CustomTryOn() {
  const [file, setFile] = useState<File | null>(null);

  const { state, run, reset } = useFashnai({
    apiKey: 'sk-...',
    garmentImage: 'https://cdn.example.com/shirt.jpg',
    category: 'tops',
    onSuccess: (url) => console.log('Done:', url),
    onError: (msg) => console.error('Error:', msg),
  });

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />

      <button
        onClick={() => file && run(file)}
        disabled={!file || state.status === 'loading'}
      >
        Try On
      </button>

      {state.status === 'loading' && <p>{state.stage}</p>}
      {state.status === 'success' && (
        <img src={state.resultUrl} alt="Try-on result" />
      )}
      {state.status === 'error' && <p style={{ color: 'red' }}>{state.message}</p>}

      <button onClick={reset}>Reset</button>
    </div>
  );
}
```

---

## Running the example app

```bash
# 1. Install root dependencies
npm install

# 2. Install example dependencies
cd example && npm install

# 3. Start the dev server (from the example folder)
VITE_FASHNAI_API_KEY=sk-... npm run dev
# Windows PowerShell:
# $env:VITE_FASHNAI_API_KEY="sk-..."; npm run dev
```

Open `http://localhost:5173` to see a product-listing page with try-on buttons on each item.

---

## Building the package

```bash
npm install
npm run build
# Output is in /dist
```

---

## How it works

1. The user clicks the trigger → modal opens
2. User uploads or drags a photo of themselves
3. On confirm, the component:
   - Converts the photo to base64
   - Calls `POST https://api.fashn.ai/v1/run` with the garment image and model photo
   - Polls `GET https://api.fashn.ai/v1/status/{id}` every 2 seconds
4. When status is `completed`, the result image URL is displayed and returned via `onSuccess`

---

## API notes

- The **garment image** (`src`) must be publicly accessible if you pass a URL, or a full base64 data URI. Relative paths that aren't served from a public URL will not work with the Fashn.ai API — use an absolute URL.
- The **model photo** (uploaded by the user) is converted to base64 in-browser before being sent; it is never sent to any server other than `api.fashn.ai`.
- Your API key is included in the request headers. Do **not** expose your key in client-side code in production — proxy the request through your own backend instead.

---

## License

MIT
