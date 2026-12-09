import { useSyncExternalStore } from "react";

const noop = () => () => undefined;

/** `false` au rendu serveur et à l'hydratation : localStorage n'existe qu'ensuite. */
export const useMounted = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
