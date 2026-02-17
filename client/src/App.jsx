import { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import VoiceArea from './components/VoiceArea';
import ShoppingList from './components/ShoppingList';
import SuggestionPanel from './components/SuggestionPanel';
import SearchResults from './components/SearchResults';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider, useToast } from './components/Toast';
import useSpeechRecognition from './hooks/useSpeechRecognition';
import useShoppingList from './hooks/useShoppingList';
import useTextToSpeech from './hooks/useTextToSpeech';
import useUndo from './hooks/useUndo';
import useTheme from './hooks/useTheme';
import { parseCommand } from './utils/nlpProcessor';
import { searchProducts } from './api/apiClient';
import { t } from './utils/i18n';
import {
  getFrequentSuggestions,
  getSeasonalSuggestions,
  getSubstitutes,
} from './utils/suggestions';

function AppMain() {
  const toast = useToast();
  const speech = useSpeechRecognition();
  const list = useShoppingList();
  const tts = useTextToSpeech();
  const undo = useUndo();
  const theme = useTheme();

  const [searchResultsData, setSearchResultsData] = useState([]);
  const [searchVisible, setSearchVisible] = useState(false);
  const [substitutes, setSubstitutes] = useState({ item: '', items: [] });

  // Use ref for processCommand to fix stale closure
  const processCommandRef = useRef(null);

  useEffect(() => {
    speech.onResult((transcript) => {
      if (processCommandRef.current) processCommandRef.current(transcript);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const lang = speech.language;

  const processCommand = useCallback(async (text) => {
    const cmd = parseCommand(text);
    if (!cmd) {
      toast(t(lang, 'commandNotUnderstood'), 'warning');
      return;
    }

    switch (cmd.intent) {
      case 'ADD': {
        const result = await list.addItem(cmd.item, cmd.quantity || 1, cmd.unit);
        if (result) {
          const msg = result.isNew
            ? t(lang, 'added')(cmd.item, cmd.quantity || 1)
            : t(lang, 'updatedQty')(cmd.item, result.item.quantity);
          toast(msg, 'success');
          tts.speak(msg, lang);
          // Undo: remove the item we just added
          undo.pushUndo({
            description: msg,
            undo: async () => {
              await list.removeByName(cmd.item);
            },
          });
          const subs = getSubstitutes(cmd.item);
          if (subs.length > 0) {
            setSubstitutes({ item: cmd.item, items: subs });
          }
        }
        break;
      }
      case 'REMOVE': {
        const result = await list.removeByName(cmd.item);
        if (result) {
          const msg = t(lang, 'removed')(result.removed);
          toast(msg, 'info');
          tts.speak(msg, lang);
          // Undo: restore removed item
          if (result.removedItem) {
            undo.pushUndo({
              description: msg,
              undo: async () => {
                await list.restoreItem(result.removedItem);
              },
            });
          }
        } else {
          toast(t(lang, 'notFound')(cmd.item), 'warning');
        }
        break;
      }
      case 'SEARCH': {
        try {
          const data = await searchProducts(cmd.item, cmd.priceMax);
          setSearchResultsData(data.products || []);
          setSearchVisible(true);
          if ((data.products || []).length > 0) {
            toast(t(lang, 'searchFound')(cmd.item, data.products.length), 'info');
          } else {
            toast(t(lang, 'searchEmpty')(cmd.item), 'warning');
          }
        } catch {
          toast(t(lang, 'searchFailed'), 'error');
        }
        break;
      }
      case 'CHECK': {
        const item = list.items.find(i =>
          i.name.includes(cmd.item) || cmd.item.includes(i.name)
        );
        if (item) {
          await list.toggleCheck(item._id, item.checked);
          const msg = t(lang, 'checked')(item.name);
          toast(msg, 'success');
          tts.speak(msg, lang);
        } else {
          toast(t(lang, 'notFound')(cmd.item), 'warning');
        }
        break;
      }
      case 'UNCHECK': {
        const item = list.items.find(i =>
          i.name.includes(cmd.item) || cmd.item.includes(i.name)
        );
        if (item) {
          await list.toggleCheck(item._id, item.checked);
          toast(t(lang, 'unchecked')(item.name), 'success');
        } else {
          toast(t(lang, 'notFound')(cmd.item), 'warning');
        }
        break;
      }
      case 'CLEAR': {
        if (list.items.length === 0) {
          toast(t(lang, 'listEmpty'), 'info');
        } else {
          const count = list.items.length;
          const result = await list.clearAll();
          const msg = t(lang, 'cleared')(count);
          toast(msg, 'info');
          // Undo: restore all cleared items
          if (result?.clearedItems?.length) {
            const clearedItems = result.clearedItems;
            undo.pushUndo({
              description: msg,
              undo: async () => {
                for (const item of clearedItems) {
                  await list.restoreItem(item);
                }
              },
            });
          }
        }
        break;
      }
      default:
        toast(t(lang, 'commandNotUnderstood'), 'warning');
    }
  }, [list, toast, lang, tts, undo]);

  // Keep ref in sync
  useEffect(() => {
    processCommandRef.current = processCommand;
  }, [processCommand]);

  const handleUndo = useCallback(async () => {
    if (!undo.canUndo) {
      toast(t(lang, 'noUndo'), 'info');
      return;
    }
    const action = await undo.popUndo();
    if (action) {
      toast(t(lang, 'undone')(action.description), 'info');
      list.fetchList();
    }
  }, [undo, toast, lang, list]);

  const handleAddSuggestion = useCallback(async (name) => {
    const result = await list.addItem(name, 1);
    if (result) {
      toast(t(lang, 'added')(name, 1), 'success');
      const subs = getSubstitutes(name);
      if (subs.length > 0) {
        setSubstitutes({ item: name, items: subs });
      }
    }
  }, [list, toast, lang]);

  const handleClearAll = useCallback(async () => {
    if (list.items.length === 0) {
      toast(t(lang, 'listEmpty'), 'info');
      return;
    }
    const count = list.items.length;
    const result = await list.clearAll();
    toast(t(lang, 'clearedShort')(count), 'info');
    if (result?.clearedItems?.length) {
      const clearedItems = result.clearedItems;
      undo.pushUndo({
        description: t(lang, 'clearedShort')(count),
        undo: async () => {
          for (const item of clearedItems) {
            await list.restoreItem(item);
          }
        },
      });
    }
  }, [list, toast, lang, undo]);

  const handleClearChecked = useCallback(async () => {
    const checked = list.items.filter(i => i.checked);
    if (checked.length === 0) {
      toast(t(lang, 'noCheckedItems'), 'info');
      return;
    }
    await list.clearChecked();
    toast(t(lang, 'clearedChecked')(checked.length), 'info');
  }, [list, toast, lang]);

  const handleRemoveItem = useCallback(async (id) => {
    const item = list.items.find(i => i._id === id);
    const result = await list.removeItem(id);
    if (result) {
      toast(t(lang, 'removed')(item?.name || 'item'), 'info');
      if (result.removedItem) {
        undo.pushUndo({
          description: t(lang, 'removed')(item?.name || 'item'),
          undo: async () => {
            await list.restoreItem(result.removedItem);
          },
        });
      }
    }
  }, [list, toast, lang, undo]);

  const currentNames = list.items.map(i => i.name);
  const frequentItems = getFrequentSuggestions(list.history, currentNames);
  const seasonalItems = getSeasonalSuggestions(currentNames);
  const substituteItems = substitutes.items.map(s => ({
    name: s,
    note: t(lang, 'insteadOf')(substitutes.item),
  }));

  // Price estimation
  const estimatedTotal = list.items.reduce((sum, item) => sum + (item.quantity * (item.price || 0)), 0);

  return (
    <div className="app" data-theme={theme.theme}>
      <Header
        language={lang}
        theme={theme.theme}
        onThemeToggle={theme.toggle}
        onLanguageChange={(newLang) => {
          speech.setLanguage(newLang);
          toast(t(newLang, 'languageChanged')(newLang), 'info');
        }}
        canUndo={undo.canUndo}
        onUndo={handleUndo}
      />

      <VoiceArea
        listening={speech.listening}
        transcript={speech.transcript}
        interimTranscript={speech.interimTranscript}
        supported={speech.supported}
        language={lang}
        onToggleMic={speech.toggle}
        onCommand={processCommand}
      />

      <ShoppingList
        items={list.items}
        loading={list.loading}
        language={lang}
        onToggleCheck={list.toggleCheck}
        onUpdateQuantity={list.updateQuantity}
        onRemove={handleRemoveItem}
        onClearAll={handleClearAll}
        onClearChecked={handleClearChecked}
        estimatedTotal={estimatedTotal}
      />

      <aside className="sidebar">
        <SearchResults
          results={searchResultsData}
          visible={searchVisible}
          language={lang}
          onClose={() => setSearchVisible(false)}
          onAdd={handleAddSuggestion}
        />

        {substituteItems.length > 0 && (
          <SuggestionPanel
            title={t(lang, 'alternativesAvailable')}
            icon="🔄"
            items={substituteItems}
            emptyText=""
            language={lang}
            onAdd={handleAddSuggestion}
          />
        )}

        <SuggestionPanel
          title={t(lang, 'frequentlyBought')}
          icon="⭐"
          items={frequentItems}
          emptyText={t(lang, 'noSuggestions')}
          language={lang}
          onAdd={handleAddSuggestion}
        />

        <SuggestionPanel
          title={t(lang, 'inSeasonNow')}
          icon="🌿"
          items={seasonalItems}
          emptyText={t(lang, 'allSeasonalInList')}
          language={lang}
          onAdd={handleAddSuggestion}
        />
      </aside>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppMain />
      </ToastProvider>
    </ErrorBoundary>
  );
}
