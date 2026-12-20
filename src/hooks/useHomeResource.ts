import { useCallback, useEffect, useRef, useState } from 'react';
import type { ResourceState } from '../types';
import { api } from '../utils/api';

export function useHomeResource<T>(endpoint: string) {
  const [state, setState] = useState<ResourceState<T>>({ status: 'loading' });
  const generation = useRef(0);
  const load = useCallback(async () => {
    const request = ++generation.current;
    setState({ status: 'loading' });
    const response = await api.get<T>(endpoint);
    if (request !== generation.current) return;
    setState('error' in response
      ? { status: 'error', error: response.error }
      : { status: 'success', data: response.data });
  }, [endpoint]);

  useEffect(() => {
    void load();
    return () => { generation.current += 1; };
  }, [load]);

  const replace = useCallback((data: T) => {
    generation.current += 1;
    setState({ status: 'success', data });
  }, []);

  return { state, retry: load, replace };
}
