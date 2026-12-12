"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ADMISSION_CONFIG } from "@/config/admission";
import { toNetPercentage } from "@/lib/scoring";

export type InputMode = "percentage" | "raw";
export type StudentBranch = "scientific" | "literary";
export type AdmissionTrack = "general" | "parallel";

interface PersistedState {
  inputMode: InputMode;
  scoreInput: string;
  selectedScale: number;
  branch: StudentBranch;
  track: AdmissionTrack;
  compareIds: string[];
  wishlistIds: string[];
}

interface StudentContextValue extends PersistedState {
  isHydrated: boolean;
  studentPct: number | null;
  notice: string | null;
  clearNotice: () => void;
  setInputMode: (mode: InputMode) => void;
  setScoreInput: (val: string) => void;
  setSelectedScale: (scale: number) => void;
  setBranch: (branch: StudentBranch) => void;
  setTrack: (track: AdmissionTrack) => void;
  toggleCompare: (majorId: string) => void;
  removeCompare: (majorId: string) => void;
  clearCompare: () => void;
  toggleWishlist: (majorId: string) => void;
  moveWishlistItem: (majorId: string, direction: "up" | "down") => void;
  clearWishlist: () => void;
}

const STORAGE_KEY = "wijha_student_state_v1";
export const MAX_COMPARE_ITEMS = 3;

const DEFAULT_STATE: PersistedState = {
  inputMode: "percentage",
  scoreInput: "93.5",
  selectedScale: ADMISSION_CONFIG.defaultMaxScore,
  branch: "scientific",
  track: "general",
  compareIds: [],
  wishlistIds: [],
};

const VALID_SCALES: number[] = ADMISSION_CONFIG.availableScales.map(
  (s) => s.value
);

function sanitizePersistedState(
  raw: unknown,
  validIdsSet: Set<string>
): PersistedState {
  if (!raw || typeof raw !== "object") return DEFAULT_STATE;
  const obj = raw as Record<string, unknown>;

  const inputMode: InputMode =
    obj.inputMode === "raw" || obj.inputMode === "percentage"
      ? obj.inputMode
      : DEFAULT_STATE.inputMode;

  const scoreInput =
    typeof obj.scoreInput === "string" && obj.scoreInput.length <= 12
      ? obj.scoreInput
      : DEFAULT_STATE.scoreInput;

  const parsedScale = Number(obj.selectedScale);
  const selectedScale = VALID_SCALES.includes(parsedScale)
    ? parsedScale
    : DEFAULT_STATE.selectedScale;

  const branch: StudentBranch =
    obj.branch === "literary" || obj.branch === "scientific"
      ? obj.branch
      : DEFAULT_STATE.branch;

  const track: AdmissionTrack =
    obj.track === "parallel" || obj.track === "general"
      ? obj.track
      : DEFAULT_STATE.track;

  const cleanIds = (val: unknown, limit?: number): string[] => {
    if (!Array.isArray(val)) return [];
    const unique: string[] = [];
    for (const item of val) {
      if (
        typeof item === "string" &&
        validIdsSet.has(item) &&
        !unique.includes(item)
      ) {
        unique.push(item);
        if (limit && unique.length >= limit) break;
      }
    }
    return unique;
  };

  return {
    inputMode,
    scoreInput,
    selectedScale,
    branch,
    track,
    compareIds: cleanIds(obj.compareIds, MAX_COMPARE_ITEMS),
    wishlistIds: cleanIds(obj.wishlistIds),
  };
}

const StudentContext = createContext<StudentContextValue | null>(null);

export function StudentProvider({
  children,
  validMajorIds,
}: {
  children: ReactNode;
  validMajorIds: string[];
}) {
  const validIdsSet = useMemo(() => new Set(validMajorIds), [validMajorIds]);

  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [isHydrated, setIsHydrated] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
  }, []);

  const clearNotice = useCallback(() => {
    setNotice(null);
  }, []);

  // إخفاء التنبيه تلقائياً بعد 4 ثوانٍ
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  // 1. القراءة الآمنة من localStorage بعد تحميل المتصفح فقط
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setState(sanitizePersistedState(parsed, validIdsSet));
      }
    } catch {
      // في حال التصفح المتخفي أو تلف البيانات نواصل بالقيم الافتراضية دون تعطل
    } finally {
      setIsHydrated(true);
    }
  }, [validIdsSet]);

  // 2. الحفظ الآمن في localStorage فقط بعد اكتمال القراءة الأولى
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // تجاهل خطأ امتلاء الذاكرة أو منع التخزين بصمت
    }
  }, [state, isHydrated]);

  // 3. مزامنة التغييرات إذا فتح الطالب أكثر من تبويب للموقع بنفس الوقت
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue);
        setState(sanitizePersistedState(parsed, validIdsSet));
      } catch {
        // تجاهل القيم غير الصالحة
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [validIdsSet]);

  // حساب المعدل المئوي الصافي في مكان واحد
  const studentPct = useMemo<number | null>(() => {
    const num = parseFloat(state.scoreInput);
    if (isNaN(num) || num <= 0) return null;

    if (state.inputMode === "percentage") {
      return num <= 100 ? Number(num.toFixed(2)) : null;
    }
    return num <= state.selectedScale
      ? toNetPercentage(num, state.selectedScale)
      : null;
  }, [state.scoreInput, state.inputMode, state.selectedScale]);

  const setInputMode = useCallback((mode: InputMode) => {
    setState((prev) => ({
      ...prev,
      inputMode: mode,
      scoreInput: mode === "percentage" ? "93.5" : String(Math.round(prev.selectedScale * 0.93)),
    }));
  }, []);

  const setScoreInput = useCallback((scoreInput: string) => {
    setState((prev) => ({ ...prev, scoreInput }));
  }, []);

  const setSelectedScale = useCallback((selectedScale: number) => {
    if (!VALID_SCALES.includes(selectedScale)) return;
    setState((prev) => ({ ...prev, selectedScale }));
  }, []);

  const setBranch = useCallback((branch: StudentBranch) => {
    setState((prev) => ({ ...prev, branch }));
  }, []);

  const setTrack = useCallback((track: AdmissionTrack) => {
    setState((prev) => ({ ...prev, track }));
  }, []);

  const toggleCompare = useCallback(
    (majorId: string) => {
      if (!validIdsSet.has(majorId)) return;

      setState((prev) => {
        if (prev.compareIds.includes(majorId)) {
          return {
            ...prev,
            compareIds: prev.compareIds.filter((id) => id !== majorId),
          };
        }
        if (prev.compareIds.length >= MAX_COMPARE_ITEMS) {
          showNotice(
            "يمكنك مقارنة 3 تخصصات كحد أقصى في نفس الوقت؛ أزل تخصصاً لإضافة غيره."
          );
          return prev;
        }
        return { ...prev, compareIds: [...prev.compareIds, majorId] };
      });
    },
    [validIdsSet, showNotice]
  );

  const removeCompare = useCallback((majorId: string) => {
    setState((prev) => ({
      ...prev,
      compareIds: prev.compareIds.filter((id) => id !== majorId),
    }));
  }, []);

  const clearCompare = useCallback(() => {
    setState((prev) => ({ ...prev, compareIds: [] }));
  }, []);

  const toggleWishlist = useCallback(
    (majorId: string) => {
      if (!validIdsSet.has(majorId)) return;
      setState((prev) => {
        const exists = prev.wishlistIds.includes(majorId);
        return {
          ...prev,
          wishlistIds: exists
            ? prev.wishlistIds.filter((id) => id !== majorId)
            : [...prev.wishlistIds, majorId],
        };
      });
    },
    [validIdsSet]
  );

  const moveWishlistItem = useCallback(
    (majorId: string, direction: "up" | "down") => {
      setState((prev) => {
        const idx = prev.wishlistIds.indexOf(majorId);
        if (idx === -1) return prev;
        const targetIdx = direction === "up" ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= prev.wishlistIds.length) return prev;

        const updated = [...prev.wishlistIds];
        [updated[idx], updated[targetIdx]] = [updated[targetIdx], updated[idx]];
        return { ...prev, wishlistIds: updated };
      });
    },
    []
  );

  const clearWishlist = useCallback(() => {
    setState((prev) => ({ ...prev, wishlistIds: [] }));
  }, []);

  const value: StudentContextValue = {
    ...state,
    isHydrated,
    studentPct,
    notice,
    clearNotice,
    setInputMode,
    setScoreInput,
    setSelectedScale,
    setBranch,
    setTrack,
    toggleCompare,
    removeCompare,
    clearCompare,
    toggleWishlist,
    moveWishlistItem,
    clearWishlist,
  };

  return (
    <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
  );
}

export function useStudent(): StudentContextValue {
  const ctx = useContext(StudentContext);
  if (!ctx) {
    throw new Error("useStudent يجب أن يُستخدم داخل StudentProvider");
  }
  return ctx;
}
