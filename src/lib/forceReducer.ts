import { useReducer, useRef, useEffect } from 'react';

// Force re-renders when the returned function is called
export function useForceUpdate(): () => void {
  const [, force] = useReducer(x => x + 1, 0);
  return force;
}

// Track previous value
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>();
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}

// Simple state reducer
export function forceReducer<T>(state: T, action: { type: 'SET'; value: T } | { type: 'RESET'; initial: T }): T {
  switch (action.type) {
    case 'SET':
      return action.value;
    case 'RESET':
      return action.initial;
    default:
      return state;
  }
}
