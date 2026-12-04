import React, { useState } from 'react';
import { ActivityIndicator, Platform, Share, View } from 'react-native';
import { analyze } from '../../experiments/analyze';
import { Btn, T, styles } from '../ui/atoms';
import { colors } from '../ui/tokens';
import { useLocale } from '../i18n';
import { ExportToast } from './export-toast';
import { serializeRun, type Format, type Run } from './export';
const labels = {
  ru: {
    run: 'Запустить 36 расчётов',
    done: 'Готово. Показаны результаты этого устройства.',
    export: 'Экспорт результатов',
    pre: 'Контрольный прогон',
    error: 'Не удалось выполнить действие.',
  },
  en: {
    run: 'Run 36 calculations',
    done: 'Done. Showing results from this device.',
    export: 'Export results',
    pre: 'Recorded benchmark',
    error: 'The action could not be completed.',
  },
  kk: {
    run: '36 есепті іске қосу',
    done: 'Дайын. Осы құрылғыдағы нәтижелер көрсетілді.',
    export: 'Нәтижелерді жүктеу',
    pre: 'Бақылау нәтижесі',
    error: 'Әрекетті орындау мүмкін болмады.',
  },
};
export function LabActions({
  run,
  onRun,
}: {
  run: Run | null;
  onRun: (r: Run) => void;
}) {
  const { language } = useLocale(),
    words = labels[language];
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  const [notice, setNotice] = useState<{ format: Format } | null>(null);
  function begin() {
    setBusy(true);
    setError(false);
    setTimeout(() => {
      try {
        onRun(analyze());
      } catch {
        setError(true);
      } finally {
        setBusy(false);
      }
    }, 25);
  }
  async function download(format: Format) {
    if (!run) return;
    try {
      const content = serializeRun(run, format);
      if (Platform.OS !== 'web') {
        const result = await Share.share({
          message: content,
          title: 'SAPAR Test Lab',
        });
        // Android always resolves sharedAction, including when the chooser is dismissed.
        if (
          Platform.OS === 'ios' &&
          result.action === Share.sharedAction &&
          result.activityType
        )
          setNotice({ format });
        return;
      }
      const mime = {
        json: 'application/json',
        csv: 'text/csv',
        md: 'text/markdown',
      }[format];
      const url = URL.createObjectURL(
        new Blob([content], { type: mime + ';charset=utf-8' }),
      );
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'sapar-benchmark.' + format;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setNotice({ format });
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      setError(true);
    }
  }
  return (
    <View style={{ gap: 10 }}>
      <Btn icon="play" onPress={begin} disabled={busy}>
        {words.run}
      </Btn>
      {busy && <ActivityIndicator color={colors.green} />}
      <T kind="small">{error ? words.error : run ? words.done : words.pre}</T>
      {run && (
        <>
          <T kind="label">{words.export}</T>
          <View style={styles.wrap}>
            {(['json', 'csv', 'md'] as const).map((f) => (
              <Btn key={f} kind="secondary" onPress={() => void download(f)}>
                {f.toUpperCase()}
              </Btn>
            ))}
          </View>
        </>
      )}
      <ExportToast notice={notice} language={language} onClear={setNotice} />
    </View>
  );
}
