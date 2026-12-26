import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { runAiModule } from '@/ai/aiService';
import type { AiResult, TaskItem } from '@/ai/types';
import { Badge, Card, DemoBadge, PrimaryButton, Screen, SectionTitle } from '@/components/ui';
import { sampleTasks, type SampleTask } from '@/data/sampleData';
import {
  createTask, deleteTask, listTasks, updateTask, type TaskRow,
} from '@/services/dataService';
import { useAuth } from '@/store/auth';
import { radius, spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

function rowToTask(r: TaskRow): SampleTask {
  const done = r.status === 'done';
  const flagged =
    !r.owner_name || r.owner_name.includes('Not specified') ||
    !r.deadline_text || r.deadline_text.includes('Not specified');
  return {
    id: r.id,
    title: r.title,
    owner: r.owner_name ?? 'Not specified - needs confirmation',
    deadline: r.deadline_text ?? 'Not specified - needs confirmation',
    status: done ? 'done' : flagged ? 'at-risk' : 'on-track',
    done,
  };
}

/**
 * Smart Task Manager. Demo Mode: local sample state (unchanged).
 * Signed in + Supabase configured: tasks load/save via dataService (RLS),
 * with a local-fallback notice if the cloud call fails.
 */
export default function TasksScreen() {
  const theme = useAppTheme();
  const session = useAuth((s) => s.session);
  const configured = useAuth((s) => s.configured);
  const cloud = Boolean(configured && session);
  const [tasks, setTasks] = useState<SampleTask[]>(sampleTasks);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!cloud) return;
    let cancelled = false;
    void listTasks().then((res) => {
      if (cancelled) return;
      if (res.ok && res.data) {
        setTasks(res.data.map(rowToTask));
        setCloudNotice('Synced with your account.');
      } else {
        setCloudNotice(`Could not load cloud tasks (${res.error ?? 'unknown error'}). Showing local list.`);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [cloud]);
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [extractText, setExtractText] = useState('');
  const [extractResult, setExtractResult] = useState<AiResult | null>(null);

  const add = () => {
    if (title.trim().length < 3) {
      setError('Please enter a task title.');
      return;
    }
    setError(null);
    const newTask: SampleTask = {
      id: `t${Date.now()}`,
      title: title.trim(),
      owner: owner.trim() || 'Not specified - needs confirmation',
      deadline: deadline.trim() || 'Not specified - needs confirmation',
      status: owner.trim() && deadline.trim() ? 'on-track' : 'at-risk',
      done: false,
    };
    setTasks((prev) => [newTask, ...prev]);
    setTitle('');
    setOwner('');
    setDeadline('');
    if (cloud) {
      void createTask({
        title: newTask.title,
        ownerName: newTask.owner,
        deadlineText: newTask.deadline,
        sourceModule: 'smart_task_manager',
      }).then((res) => {
        if (res.ok && res.data) {
          const saved = rowToTask(res.data);
          setTasks((prev) => prev.map((t) => (t.id === newTask.id ? saved : t)));
        } else {
          setCloudNotice(`Task kept locally — cloud save failed (${res.error ?? 'unknown error'}).`);
        }
      });
    }
  };

  const toggleTask = (task: SampleTask) => {
    setTasks((p) => p.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)));
    if (cloud) {
      void updateTask(task.id, { status: task.done ? 'pending' : 'done' }).then((res) => {
        if (!res.ok) setCloudNotice(`Cloud update failed (${res.error ?? 'unknown error'}). Local change kept.`);
      });
    }
  };

  const removeTask = (task: SampleTask) => {
    setTasks((p) => p.filter((t) => t.id !== task.id));
    if (cloud) {
      void deleteTask(task.id).then((res) => {
        if (!res.ok) setCloudNotice(`Cloud delete failed (${res.error ?? 'unknown error'}).`);
      });
    }
  };

  const extract = async () => {
    setExtractResult(await runAiModule('task_management_assistant', extractText, { mode: 'demo' }));
  };
  const extracted = (extractResult?.structured.tasks as TaskItem[] | undefined) ?? [];
  const unassigned = (extractResult?.structured.unassigned as TaskItem[] | undefined) ?? [];
  const addExtracted = () => {
    const rows = [...extracted, ...unassigned].map((t, i) => ({
      id: `x${Date.now()}-${i}`,
      title: t.task,
      owner: t.owner,
      deadline: t.deadline,
      status: (t.status === 'Ready' ? 'on-track' : 'at-risk') as SampleTask['status'],
      done: false,
    }));
    setTasks((prev) => [...rows, ...prev]);
    setExtractResult(null);
    setExtractText('');
    if (cloud) {
      for (const row of rows) {
        void createTask({
          title: row.title,
          ownerName: row.owner,
          deadlineText: row.deadline,
          sourceModule: 'task_management_assistant',
        }).then((res) => {
          if (res.ok && res.data) {
            const saved = rowToTask(res.data);
            setTasks((prev) => prev.map((t) => (t.id === row.id ? saved : t)));
          } else {
            setCloudNotice(`Extracted task kept locally — cloud save failed (${res.error ?? 'unknown error'}).`);
          }
        });
      }
    }
  };

  const pending = tasks.filter((t) => !t.done);
  const overdue = pending.filter((t) => t.status === 'overdue').length;

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <Text style={[typography.title, { color: theme.text, fontSize: 26 }]}>Smart Tasks</Text>
          <Text style={[typography.body, { color: theme.textSecondary }]}>
            {pending.length} pending · {overdue} overdue
          </Text>
        </View>
        {cloud ? <Badge label="● SYNCED ACCOUNT" tone="success" /> : <DemoBadge />}
      </View>
      {cloudNotice ? (
        <Text style={[typography.caption, { color: theme.textSecondary }]}>{cloudNotice}</Text>
      ) : null}

      <Card style={styles.form}>
        <Text style={[typography.bodyBold, { color: theme.text }]}>Add a task</Text>
        {[
          { ph: 'Task title', v: title, set: setTitle },
          { ph: 'Owner (optional — flagged if empty)', v: owner, set: setOwner },
          { ph: 'Deadline (optional — flagged if empty)', v: deadline, set: setDeadline },
        ].map((f) => (
          <TextInput
            key={f.ph}
            value={f.v}
            onChangeText={f.set}
            placeholder={f.ph}
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}
          />
        ))}
        {error ? <Text style={[typography.caption, { color: theme.danger }]}>{error}</Text> : null}
        <PrimaryButton label="Add Task" onPress={add} />
      </Card>


      <Card style={styles.form}>
        <Text style={[typography.bodyBold, { color: theme.text }]}>Extract tasks with AI (Demo)</Text>
        <Text style={[typography.caption, { color: theme.textSecondary }]}>
          Paste instructions, one per line. Owners/deadlines are never invented — gaps are flagged.
        </Text>
        <TextInput
          value={extractText}
          onChangeText={setExtractText}
          placeholder={'Anita will update the dashboard by Monday.\nSomeone should book the meeting room.'}
          placeholderTextColor={theme.textSecondary}
          multiline
          style={[styles.input, styles.extractInput, { color: theme.text, backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}
        />
        <PrimaryButton label="Extract Tasks" onPress={extract} />
        {extractResult ? (
          <>
            <Text style={[typography.body, { color: theme.textSecondary }]}>{extractResult.summary}</Text>
            {[...extracted, ...unassigned].map((t, i) => (
              <Text key={i} style={[typography.caption, { color: theme.textSecondary }]}>
                • {t.task} — {t.owner} — {t.deadline} ({t.status})
              </Text>
            ))}
            {extractResult.missingInformation.map((m) => (
              <Text key={m} style={[typography.caption, { color: theme.warning }]}>⚠ {m}</Text>
            ))}
            {extracted.length + unassigned.length > 0 ? (
              <PrimaryButton label="Add extracted to my list" secondary onPress={addExtracted} />
            ) : null}
          </>
        ) : null}
      </Card>

      <SectionTitle title="Task list" />
      {tasks.map((task) => (
        <Card key={task.id} style={styles.taskRow}>
          <Pressable
            onPress={() => toggleTask(task)}
            hitSlop={10}
            style={[styles.check, { borderColor: theme.primary, backgroundColor: task.done ? theme.primary : 'transparent' }]}>
            {task.done ? <Text style={styles.checkMark}>✓</Text> : null}
          </Pressable>
          <View style={styles.flex}>
            <Text
              style={[
                typography.bodyBold,
                { color: theme.text, textDecorationLine: task.done ? 'line-through' : 'none' },
              ]}>
              {task.title}
            </Text>
            <Text style={[typography.caption, { color: theme.textSecondary }]}>
              {task.owner} · {task.deadline}
            </Text>
          </View>
          {!task.done ? (
            <Badge
              label={task.status === 'overdue' ? 'OVERDUE' : task.status === 'on-track' ? 'ON TRACK' : 'AT RISK'}
              tone={task.status === 'on-track' ? 'success' : 'danger'}
            />
          ) : (
            <Badge label="DONE" tone="info" />
          )}
          <Pressable onPress={() => removeTask(task)} hitSlop={10}>
            <Text style={{ color: theme.danger, fontSize: 18, fontWeight: '700' }}>✕</Text>
          </Pressable>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  form: { gap: spacing.sm },
  input: { minHeight: 52, borderRadius: radius.md, borderWidth: 1, paddingHorizontal: spacing.md, fontSize: 15 },
  extractInput: { minHeight: 90, paddingVertical: spacing.md, textAlignVertical: 'top' },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: '#FFFFFF', fontWeight: '800' },
});
