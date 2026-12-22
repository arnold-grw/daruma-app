import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

// selection and last rendered picture of the home screen widget
const STORAGE_KEY = "daruma-widget";

interface StoredWidget {
  selectedId: string | null;
  imageUri: string | null;
  renderedKey: string | null;
}

interface WidgetState extends StoredWidget {
  // false until the values were read from storage (the widget renderer waits for it)
  loaded: boolean;
  load: () => Promise<void>;
  // null = automatic: the newest daruma (see getWidgetDaruma in domain/widget_domain.ts)
  select: (darumaId: string | null) => Promise<void>;
  // the picture now on the widget and the look it shows (getWidgetLookKey), so it is only rendered again when the look changes
  setRendered: (renderedKey: string, imageUri: string) => Promise<void>;
}

const EMPTY: StoredWidget = { selectedId: null, imageUri: null, renderedKey: null };

async function save(values: StoredWidget) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    // ignore, the picture is just rendered again on the next start
  }
}

export const useWidgetStore = create<WidgetState>((set, get) => ({
  ...EMPTY,
  loaded: false,

  load: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      set({ ...EMPTY, ...(stored ? JSON.parse(stored) : {}), loaded: true });
    } catch {
      set({ ...EMPTY, loaded: true });
    }
  },

  select: async (darumaId) => {
    set({ selectedId: darumaId });
    const { selectedId, imageUri, renderedKey } = get();
    await save({ selectedId, imageUri, renderedKey });
  },

  setRendered: async (renderedKey, imageUri) => {
    set({ renderedKey, imageUri });
    await save({ selectedId: get().selectedId, imageUri, renderedKey });
  },
}));
