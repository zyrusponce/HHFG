import { useCallback, useEffect, useState } from 'react';
import { createSupabaseBrowserClient } from '../lib/supabase/client';
import {
  mapMemberRow,
  mapPostRow,
  mapUpcomingEventRow,
} from '../services/content.service';
import type { BlogActivityPost, TroupeMember, UpcomingEvent } from '../types/models';

interface QueryState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

type QueryKey = 'posts' | 'members' | 'events';

const ERROR_COPY: Record<QueryKey, string> = {
  posts: 'Could not load the troupe activities. Check your connection and try again.',
  members: 'Could not load the member roster. Check your connection and try again.',
  events: 'Could not load the performance calendar. Check your connection and try again.',
};

async function fetchRows(key: QueryKey): Promise<unknown[]> {
  const supabase = createSupabaseBrowserClient();

  if (key === 'posts') {
    const { data, error } = await supabase
      .from('blog_activity_posts')
      .select('*')
      .order('event_date', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(mapPostRow);
  }

  if (key === 'members') {
    const { data, error } = await supabase
      .from('troupe_members')
      .select('*')
      .eq('is_active', true)
      .order('full_name', { ascending: true });
    if (error) throw error;
    return (data ?? []).map(mapMemberRow);
  }

  const { data, error } = await supabase
    .from('public_upcoming_events')
    .select('*')
    .order('event_date', { ascending: true })
    .order('start_time', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapUpcomingEventRow);
}

function usePublicQuery<T>(key: QueryKey): QueryState<T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchRows(key)
      .then((rows) => {
        if (!cancelled) setData(rows as T[]);
      })
      .catch((err: unknown) => {
        console.error(`Public ${key} load failed:`, err instanceof Error ? err.message : err);
        if (!cancelled) setError(ERROR_COPY[key]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [key, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  return { data, loading, error, reload };
}

export function useBlogPosts(): QueryState<BlogActivityPost> {
  return usePublicQuery<BlogActivityPost>('posts');
}

export function useTroupeMembers(): QueryState<TroupeMember> {
  return usePublicQuery<TroupeMember>('members');
}

export function useUpcomingEvents(): QueryState<UpcomingEvent> {
  return usePublicQuery<UpcomingEvent>('events');
}
