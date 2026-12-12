import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';

const STORAGE_KEY = 'library-reading-list';

const ReadingListContext = createContext(null);

function restoreReadingList() {
  try {
    const storedList = localStorage.getItem(STORAGE_KEY);
    if (!storedList) return [];

    const parsedList = JSON.parse(storedList);
    if (!Array.isArray(parsedList)) return [];

    return parsedList.filter(
      (book) =>
        book &&
        (typeof book.id === 'number' || typeof book.id === 'string'),
    );
  } catch (error) {
    console.error('Unable to restore the reading list from local storage.', error);
    return [];
  }
}

// oxlint-disable-next-line react/only-export-components
export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.some((book) => book.id === action.payload.id)) {
        return state;
      }
      return [...state, action.payload];
    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    default:
      throw new Error(`Unknown reading list action: ${action.type}`);
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    restoreReadingList,
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
  }, [readingList]);

  const value = useMemo(
    () => ({
      readingList,
      count: readingList.length,
      addBook(book) {
        if (!book || (typeof book.id !== 'number' && typeof book.id !== 'string')) {
          throw new TypeError('A book with a valid ID is required.');
        }
        dispatch({ type: 'ADD_BOOK', payload: book });
      },
      removeBook(id) {
        dispatch({ type: 'REMOVE_BOOK', payload: id });
      },
      clearList() {
        dispatch({ type: 'CLEAR_LIST' });
      },
    }),
    [readingList],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider.');
  }
  return context;
}
