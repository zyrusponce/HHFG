import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { DanceInvitation, InvitationStatus } from '../types/models';
import { INITIAL_INVITATIONS } from '../data/mockData';
import {
  DEFAULT_TRAVEL_BUFFER_MINUTES,
  detectScheduleConflict,
  refreshConflictFlags,
} from '../utils/conflictDetector';

const STORAGE_KEY = 'hhfg-invitations-v1';

interface InvitationContextValue {
  invitations: DanceInvitation[];
  bufferMinutes: number;
  addInvitation: (invitation: DanceInvitation) => void;
  setStatus: (id: string, status: InvitationStatus) => void;
  approveWithOverride: (id: string, adminNote?: string) => void;
  updateNote: (id: string, adminNote: string) => void;
  setBufferMinutes: (minutes: number) => void;
  resetData: () => void;
}

const InvitationContext = createContext<InvitationContextValue | null>(null);

function loadInvitations(): DanceInvitation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_INVITATIONS;
    const parsed = JSON.parse(raw) as DanceInvitation[];
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_INVITATIONS;
    return parsed;
  } catch {
    return INITIAL_INVITATIONS;
  }
}

export function InvitationProvider({ children }: { children: ReactNode }) {
  const [invitations, setInvitations] = useState<DanceInvitation[]>(loadInvitations);
  const [bufferMinutes, setBufferState] = useState(DEFAULT_TRAVEL_BUFFER_MINUTES);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(invitations));
    } catch {
      // Storage can be unavailable in private mode; the session still works.
    }
  }, [invitations]);

  const addInvitation = useCallback(
    (invitation: DanceInvitation) => {
      setInvitations((current) => {
        const withCandidate = [...current, invitation];
        const flags = refreshConflictFlags(withCandidate, bufferMinutes);
        return flags;
      });
    },
    [bufferMinutes],
  );

  const setStatus = useCallback(
    (id: string, status: InvitationStatus) => {
      setInvitations((current) => {
        const next = current.map((item) =>
          item.id === id
            ? {
                ...item,
                status,
                hasConflict: status === 'declined' ? false : item.hasConflict,
                conflictOverridden: status === 'approved' ? item.conflictOverridden : false,
              }
            : item,
        );
        return refreshConflictFlags(next, bufferMinutes);
      });
    },
    [bufferMinutes],
  );

  const approveWithOverride = useCallback(
    (id: string, adminNote?: string) => {
      setInvitations((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                status: 'approved',
                conflictOverridden: true,
                hasConflict: false,
                adminNote: adminNote?.trim() || item.adminNote,
              }
            : item,
        ),
      );
    },
    [],
  );

  const updateNote = useCallback((id: string, adminNote: string) => {
    setInvitations((current) =>
      current.map((item) => (item.id === id ? { ...item, adminNote } : item)),
    );
  }, []);

  const setBufferMinutes = useCallback((minutes: number) => {
    setBufferState(minutes);
    setInvitations((current) => refreshConflictFlags(current, minutes));
  }, []);

  const resetData = useCallback(() => {
    setInvitations(refreshConflictFlags(INITIAL_INVITATIONS, bufferMinutes));
  }, [bufferMinutes]);

  const value = useMemo(
    () => ({
      invitations,
      bufferMinutes,
      addInvitation,
      setStatus,
      approveWithOverride,
      updateNote,
      setBufferMinutes,
      resetData,
    }),
    [invitations, bufferMinutes, addInvitation, setStatus, approveWithOverride, updateNote, setBufferMinutes, resetData],
  );

  return <InvitationContext.Provider value={value}>{children}</InvitationContext.Provider>;
}

export function useInvitations(): InvitationContextValue {
  const context = useContext(InvitationContext);
  if (!context) throw new Error('useInvitations must be used inside InvitationProvider');
  return context;
}

export function getConflictSummary(
  invitation: DanceInvitation,
  invitations: DanceInvitation[],
  bufferMinutes: number,
) {
  return detectScheduleConflict(invitation, invitations, bufferMinutes);
}
