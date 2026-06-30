import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";

const storageKey = (userId: string) => `okr-tutorial-seen:${userId}`;

type TutorialContextValue = {
  isOpen: boolean;
  openTutorial: () => void;
  closeTutorial: () => void;
};

const TutorialContext = createContext<TutorialContextValue | null>(null);

export function TutorialProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const openTutorial = useCallback(() => setIsOpen(true), []);

  const closeTutorial = useCallback(() => {
    setIsOpen(false);
    if (user) {
      localStorage.setItem(storageKey(user.id), "true");
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const seen = localStorage.getItem(storageKey(user.id));
    if (!seen) {
      setIsOpen(true);
    }
  }, [user]);

  const value = useMemo(
    () => ({ isOpen, openTutorial, closeTutorial }),
    [isOpen, openTutorial, closeTutorial],
  );

  return (
    <TutorialContext.Provider value={value}>{children}</TutorialContext.Provider>
  );
}

export function useTutorial() {
  const context = useContext(TutorialContext);
  if (!context) {
    throw new Error("useTutorial must be used within TutorialProvider");
  }
  return context;
}
