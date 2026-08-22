import { createContext, useContext, useEffect, useState, type ReactNode, useCallback, useRef } from 'react';
import { getToken } from '../lib/auth';
import { useAuth } from './AuthContext';

interface WebSocketMessage {
  type: string;
  data: any;
}

interface WebSocketContextType {
  connected: boolean;
  activeCalls: any[];
  stats: any;
  sendMessage: (message: any) => void;
  lastMessage: WebSocketMessage | null;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [activeCalls, setActiveCalls] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const connect = useCallback(() => {
    // Only connect while signed in — the socket carries the session token.
    const token = getToken();
    if (!token) {
      setConnected(false);
      return;
    }
    // Use the same host the page is served from (Vite proxies /ws to the
    // backend in dev; in production the WS lives on the same origin).
    const fallbackUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`;
    const baseUrl = import.meta.env.VITE_WS_URL || fallbackUrl;
    const wsUrl = `${baseUrl}?token=${encodeURIComponent(token)}`;
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected');
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          setLastMessage(message);

          if (message.type === 'init' || message.type === 'update') {
            if (message.data.activeCalls) {
              setActiveCalls(message.data.activeCalls);
            }
            if (message.data.stats) {
              setStats(message.data.stats);
            }
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onclose = (event) => {
        console.log('WebSocket disconnected');
        setConnected(false);
        // Code 4001 = rejected (missing/invalid token), and a missing token
        // means the user signed out. Don't retry until the user signs in again;
        // otherwise reconnect after 5 seconds.
        if (event.code === 4001 || !getToken()) {
          wsRef.current = null;
          return;
        }
        reconnectTimeoutRef.current = setTimeout(connect, 5000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    } catch (error) {
      console.error('Error creating WebSocket:', error);
    }
  }, []);

  useEffect(() => {
    // Connect when the user signs in; tear down when they sign out.
    if (!user) {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setConnected(false);
      return;
    }

    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect, user]);

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  return (
    <WebSocketContext.Provider value={{ connected, activeCalls, stats, sendMessage, lastMessage }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (context === undefined) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
}
