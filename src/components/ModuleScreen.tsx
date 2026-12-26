import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { runAiModule } from '@/ai/aiService';
import type { AiModuleId, AiResult } from '@/ai/types';
import { demoUser } from '@/data/sampleData';
import { persistAiResult } from '@/services/dataService';
import { useSettings } from '@/store/settings';
import { radius, spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { Badge, Card, DemoBadge, PrimaryButton, Screen } from './ui';

/**
 * Shared module screen (Phase 4): runs the real AI service on the user's
 * actual text. Demo Mode = on-device engine, labelled simulated output.
 * Live AI (Phase 5 config) routes server-side and errors honestly.
 */
export function ModuleScreen({
  module,
  title,
  subtitle,
  placeholder,
  sampleInput,
  actionLabel,
}: {
  module: AiModuleId;
  title: string;
  subtitle: string;
  placeholder: string;
  sampleInput: string;
  actionLabel: string;
}) {
  const theme = useAppTheme();
  const aiMode = useSettings((s) => s.aiMode);
  const [input, setInput] = useState('');
  const [result, setResult] = useState<AiResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const analyse = async () => {
    setBusy(true);
    setCopied(false);
    try {
      const today = new Date().toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
      });
      const res = await runAiModule(module, input, {
        mode: aiMode,
        reportDate: today,
        author: demoUser.name,
      });
      setResult(res);
      // Phase 5: when signed in, save result + activity log in background.
      // Fire-and-forget — a save failure never blocks the result screen.
      void persistAiResult(module, input, res);
    } finally {
      setBusy(false);
    }
  };

  const copyResult = async () => {
    if (!result) return;
    await Clipboard.setStringAsync(result.markdown);
    setCopied(true);
  };

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <Text style={[typography.title, { color: theme.text, fontSize: 26 }]}>{title}</Text>
          <Text style={[typography.body, { color: theme.textSecondary }]}>{subtitle}</Text>
        </View>
        {aiMode === 'demo' ? <DemoBadge /> : <Badge label="LIVE AI" tone="info" />}
      </View>

      <Card>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          multiline
          style={[styles.input, { color: theme.text, backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}
        />
        <View style={styles.buttonRow}>
          <View style={styles.flex}>
            <PrimaryButton label="Load sample" secondary onPress={() => setInput(sampleInput)} />
          </View>
          <View style={styles.flex}>
            <PrimaryButton label={busy ? 'Analysing…' : actionLabel} disabled={busy} onPress={analyse} />
          </View>
        </View>
      </Card>

      {result ? (
        <>
          <Card style={{ backgroundColor: result.mode === 'demo' ? theme.warningBg : theme.tabActiveBg }}>
            <Text style={[typography.caption, { color: result.mode === 'demo' ? theme.warning : theme.primary, fontWeight: '700' }]}>
              {result.mode === 'demo'
                ? 'DEMO MODE — simulated AI output from the on-device engine. Owners/dates are never invented; gaps are flagged.'
                : 'LIVE AI — generated server-side. Review before acting.'}
            </Text>
          </Card>

          {result.sections.map((section) => (
            <Card key={section.title}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[typography.bodyBold, styles.sectionTitle, { color: theme.text, fontSize: 17 }]}>{section.title}</Text>
                {section.title.toLowerCase().includes('missing') ? (
                  <Badge label="NEEDS CONFIRMATION" tone="warning" />
                ) : null}
              </View>
              {section.table ? (
                <View style={{ marginTop: spacing.sm }}>
                  <View style={[styles.tableRow, { borderBottomColor: theme.border }]}>
                    {section.table.headers.map((h, i) => (
                      <Text key={h} style={[styles.cell, i === 0 && styles.cellNarrow, i === 1 && styles.cellWide, i === 3 && styles.cellDeadline, typography.caption, { color: theme.text, fontWeight: '800' }]}>
                        {h}
                      </Text>
                    ))}
                  </View>
                  {section.table.rows.map((row, r) => (
                    <View key={r} style={[styles.tableRow, { borderBottomColor: theme.border }]}>
                      {row.map((cell, i) => (
                        <Text key={i} style={[styles.cell, i === 0 && styles.cellNarrow, i === 1 && styles.cellWide, i === 3 && styles.cellDeadline, typography.caption, { color: theme.textSecondary }]}>
                          {cell}
                        </Text>
                      ))}
                    </View>
                  ))}
                </View>
              ) : null}
              {section.block ? (
                <Text style={[typography.body, { color: theme.textSecondary, marginTop: 6 }]}>{section.block}</Text>
              ) : null}
              {(section.items ?? []).map((line, i) => (
                <Text key={`${line}-${i}`} style={[typography.body, { color: theme.textSecondary, marginTop: 6 }]}>
                  •  {line}
                </Text>
              ))}
            </Card>
          ))}

          <PrimaryButton label={copied ? 'Copied ✓' : 'Copy result'} secondary onPress={copyResult} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  input: { minHeight: 150, borderRadius: radius.md, borderWidth: 1, padding: spacing.md, fontSize: 15, textAlignVertical: 'top' },
  buttonRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  tableRow: { flexDirection: 'row', gap: spacing.sm, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
  sectionTitle: { flex: 1, flexShrink: 1 },
  cell: { flex: 1 },
  cellNarrow: { flex: 0.35 },
  cellWide: { flex: 2 },
  cellDeadline: { flex: 1.35 },
});
