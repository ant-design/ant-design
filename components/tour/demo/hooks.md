Use `Tour.useTour` to open a tour from an event handler while keeping the tour inside the current React context.

```tsx
const [tour, contextHolder] = Tour.useTour();

tour.open({
  steps: [
    {
      title: 'Welcome',
      target: () => document.getElementById('target')!,
    },
  ],
});
```

Place `contextHolder` in the returned tree so the tour can consume the surrounding context.
