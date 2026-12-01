# @pamfilico/component-id-visibility

Debug overlay for React/Next.js + MUI apps. One floating button (FAB) picks what to highlight:

| Mode | Shows |
|------|-------|
| **Component IDs** | a chip on every `<ComponentIdChip>` with the component's id (click to copy) |
| **UI todos** | every element tagged `data-todo="<id>"`, outlined, with its todo id pinned on it (click to copy); the FAB badge counts the todos on the page |
| **Off** | nothing |

The menu ends with a *Built by pamfili.co* link.

## Installation

```bash
npm install git+https://github.com/pamfilico/component-id-visibility.git
```

## Peer Dependencies

| Package | Version |
|---------|---------|
| `react` | >= 18 |
| `@mui/material` | >= 5 |
| `@mui/icons-material` | >= 5 |
| `@emotion/react` | >= 11 |
| `@emotion/styled` | >= 11 |
| `react-dom` | >= 18 |

## Usage

### 1. Wrap your app with the provider

```tsx
import { ComponentIdProvider } from "@pamfilico/component-id-visibility";

export default function AppContent({ children }: { children: React.ReactNode }) {
  return (
    <ComponentIdProvider>
      {children}
    </ComponentIdProvider>
  );
}
```

### 2. Add the FAB toggle button

```tsx
import { ComponentIdProvider, ComponentIdFAB } from "@pamfilico/component-id-visibility";

export default function AppContent({ children }: { children: React.ReactNode }) {
  return (
    <ComponentIdProvider>
      {children}
      <ComponentIdFAB />
    </ComponentIdProvider>
  );
}
```

### 3. Add chips to your components

```tsx
import { ComponentIdChip } from "@pamfilico/component-id-visibility";

export default function ClientCard({ client }: { client: Client }) {
  return (
    <Card>
      <ComponentIdChip componentId="client-card" />
      {/* ... rest of component */}
    </Card>
  );
}
```

### 4. Tag components with a UI todo

Any element (plain or MUI — `data-*` attributes pass through) can carry the id of a todo it belongs to:

```tsx
<Box data-todo="2026-12-01-carfast-hardcoded-colours.T3" sx={{ ... }}>
<Card data-todo="2026-12-01-carfast-timeline.T1 2026-12-01-carfast-timeline.T4">  {/* several: space-separated */}
```

Choose **UI todos** on the FAB to see every tagged element on the page. The ids are free text; the
convention used with the `/todos` skill is `<uitodos file name without .md>.T<n>`, so
`grep -rn 'data-todo="…'` finds the code and the id names the item. Remove the attribute when the todo is done.

## Hide on production

The FAB and chips are a debug overlay. Hide them in production with:

```bash
NEXT_PUBLIC_COMPONENT_ID_VISIBILITY=false
```

| Value | Effect |
|-------|--------|
| `false`, `0`, `off` | Hidden (FAB and chips). Use this in production. |
| `true`, `1`, `on` | Always shown |
| unset | Hidden when `NODE_ENV=production`, shown otherwise |

Next.js inlines `NEXT_PUBLIC_*` at **build** time. Set the variable in the frontend image build (CI `--build-arg` / App Platform env), not only at container runtime.

```env
# production
NEXT_PUBLIC_COMPONENT_ID_VISIBILITY=false

# local / storybook — omit, or force on while NODE_ENV=production:
NEXT_PUBLIC_COMPONENT_ID_VISIBILITY=true
```

## API Reference

### `ComponentIdProvider`

React context provider that manages global visibility state. Persists to `localStorage` (key: `componentVisibility`).

### `ComponentIdFAB`

Floating action button with a menu: Component IDs / UI todos / Off, and the *Built by pamfili.co* link (with the pamfili.co mark). Fixed bottom-right position. Renders `TodoOverlay` while UI todos is on.

### `isComponentIdVisibilityEnabled()`

Returns whether the overlay is allowed in this build (`NEXT_PUBLIC_COMPONENT_ID_VISIBILITY` / `NODE_ENV`).

### `ComponentIdChip`

Small chip that displays the component ID when visibility is toggled on. Hovering highlights the matching element (`id` or `data-testid`). Clicking copies the ID to clipboard.

| Prop | Type | Description |
|------|------|-------------|
| `componentId` | `string` | The ID to display on the chip |

### `TodoOverlay`, `findTodoElements()`, `useTodoCount()`, `TODO_ATTRIBUTE`, `PamfiliMark`

The UI-todos layer the FAB uses, exported for custom toolbars: the overlay itself, the tagged elements
with their screen rects, a polling count of distinct todo ids, the attribute name, and the logo mark.

### `useComponentId()`

Hook to access the visibility context directly.

| Field | Type | Description |
|-------|------|-------------|
| `mode` | `"off" \| "ids" \| "todos"` | What is highlighted (persisted in `localStorage` key `componentVisibilityMode`) |
| `setMode` | `(mode) => void` | Switch mode |
| `isGlobalVisible` | `boolean` | `mode === "ids"` |
| `toggleVisibility` | `() => void` | Component ids on/off |
| `isVisible` | `(componentId: string) => boolean` | Check if a specific component should be visible |
