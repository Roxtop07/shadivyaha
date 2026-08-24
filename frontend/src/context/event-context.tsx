'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import { Event } from '@/lib/api/types';

interface EventContextType {
  events: Event[];
  activeEvent: Event | null;
  activeEventId: string;
  setActiveEventId: (id: string) => void;
  isLoading: boolean;
  refreshEvents: () => Promise<void>;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

export function EventProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [activeEventId, setActiveEventIdState] = useState<string>('evt-001');
  const [isLoading, setIsLoading] = useState(true);

  const refreshEvents = async () => {
    try {
      const data = await api.getEvents();
      setEvents(data);
      if (data.length > 0) {
        const saved = localStorage.getItem('sv_active_event_id');
        if (saved && data.some(e => e.id === saved)) {
          setActiveEventIdState(saved);
        } else {
          setActiveEventIdState(data[0].id);
        }
      }
    } catch (e) {
      console.error('Failed to load events', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshEvents();
  }, []);

  const setActiveEventId = (id: string) => {
    setActiveEventIdState(id);
    localStorage.setItem('sv_active_event_id', id);
  };

  const activeEvent = events.find(e => e.id === activeEventId) || events[0] || null;

  return (
    <EventContext.Provider
      value={{
        events,
        activeEvent,
        activeEventId,
        setActiveEventId,
        isLoading,
        refreshEvents,
      }}
    >
      {children}
    </EventContext.Provider>
  );
}

export function useEvent() {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvent must be used within an EventProvider');
  }
  return context;
}
