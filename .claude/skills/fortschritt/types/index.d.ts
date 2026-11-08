// Werte, die das Panel über ein Neuladen hinweg hält.

/** Zähler: wird erhöht, wenn docs/plattform.md geändert wurde; das Panel zeichnet dann neu. */
export type Fassung = number;

declare module 'claude-code' {
  interface PluginState {
    'digitalmacher-fortschritt': {
      fassung: Shaped<Fassung>;
    };
  }
}
