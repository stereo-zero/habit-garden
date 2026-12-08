// Screen 6: Settings & Data Management (Blueprint Section 3F, 8, 10 & 12)
// Display name, Light/Dark theme, Reduced Motion accessibility, 1-Click Demo Garden,
// JSON Backup Export & Restore, Reset Progress with confirmation, and Local Storage & Sync notice.
import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import AppShell from '../components/AppShell';
import { ConfirmModal } from '../components/CelebrationOverlays';
import IconRenderer from '../components/IconRenderer';
import PrimaryButton from '../components/PrimaryButton';
import { SectionHeader } from '../components/SectionHeader';
import { useGarden } from '../features/GardenContext';

export default function SettingsScreen() {
  const {
    user,
    habits,
    completions,
    totalXP,
    theme,
    updateUserPreferences,
    loadDemoGarden,
    resetAllProgress,
    exportBackupJson,
    importBackupJson,
  } = useGarden();

  const [nameDraft, setNameDraft] = useState(user.displayName || 'Gardener');
  const [savedFlag, setSavedFlag] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [importError, setImportError] = useState('');

  useEffect(() => {
    setNameDraft(user.displayName || 'Gardener');
  }, [user.displayName]);

  const handleSaveName = () => {
    const clean = nameDraft.trim() || 'Gardener';
    updateUserPreferences({ displayName: clean });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2000);
  };

  const handleExport = async () => {
    const json = exportBackupJson();
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `habit-garden-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else {
      try {
        await Share.share({
          title: 'Habit Garden Backup',
          message: json,
        });
      } catch (_e) {
        // ignore cancel
      }
    }
  };

  const handleImportSubmit = () => {
    const res = importBackupJson(jsonInput);
    if (!res.ok) {
      setImportError(res.error);
      return;
    }
    setImportError('');
    setJsonInput('');
    setImportModalOpen(false);
  };

  return (
    <AppShell
      title="Settings"
      subtitle="Personalize your garden experience, preferences, and local backups"
    >
      {/* Profile & Preferences */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.bgElevated, borderColor: theme.border },
        ]}
      >
        <SectionHeader
          title="Gardener Profile & Appearance"
          subtitle="Customize how Habit Garden greets you and looks on your screen"
          theme={theme}
        />

        <Text style={[styles.fieldLabel, { color: theme.text }]}>Display Name</Text>
        <View style={styles.nameRow}>
          <TextInput
            accessibilityLabel="Display Name"
            value={nameDraft}
            onChangeText={setNameDraft}
            placeholder="Your name"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.bgSubtle,
                borderColor: theme.borderStrong,
              },
            ]}
          />
          <PrimaryButton
            label={savedFlag ? 'Saved ✓' : 'Save Name'}
            onPress={handleSaveName}
            theme={theme}
          />
        </View>

        {/* Theme Switch */}
        <View style={[styles.prefRow, { borderTopColor: theme.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.prefTitle, { color: theme.text }]}>
              Moonlit Forest Dark Theme
            </Text>
            <Text style={[styles.prefSub, { color: theme.textSecondary }]}>
              Switch between warm Cream daylight and soothing deep forest night colours.
            </Text>
          </View>
          <Switch
            accessibilityLabel="Toggle dark theme"
            value={user.theme === 'dark'}
            onValueChange={(val) =>
              updateUserPreferences({ theme: val ? 'dark' : 'light' })
            }
            trackColor={{ false: '#C9CFC8', true: '#4B8260' }}
          />
        </View>

        {/* Reduced Motion Switch */}
        <View style={[styles.prefRow, { borderTopColor: theme.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.prefTitle, { color: theme.text }]}>
              Reduced Motion
            </Text>
            <Text style={[styles.prefSub, { color: theme.textSecondary }]}>
              Minimizes continuous 3D plant sway, floating particles, and screen transitions.
            </Text>
          </View>
          <Switch
            accessibilityLabel="Toggle reduced motion"
            value={Boolean(user.reducedMotion)}
            onValueChange={(val) => updateUserPreferences({ reducedMotion: val })}
            trackColor={{ false: '#C9CFC8', true: '#4B8260' }}
          />
        </View>
      </View>

      {/* Demo & Backup Data Tools */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.bgElevated, borderColor: theme.border },
        ]}
      >
        <SectionHeader
          title="Backup, Export & Showcase Demo"
          subtitle={`Currently storing ${habits.length} habits, ${completions.length} check-ins, and ${totalXP} XP`}
          theme={theme}
        />

        <View style={styles.actionsWrap}>
          <PrimaryButton
            label="Export JSON Backup"
            icon="Download"
            variant="secondary"
            onPress={handleExport}
            theme={theme}
          />
          <PrimaryButton
            label="Restore from JSON"
            icon="Upload"
            variant="outline"
            onPress={() => {
              setImportError('');
              setImportModalOpen(true);
            }}
            theme={theme}
          />
          <PrimaryButton
            label="✨ Load 28-Day Demo Garden"
            variant="gold"
            onPress={loadDemoGarden}
            theme={theme}
          />
        </View>

        {/* Reset Progress Danger Row */}
        <View style={[styles.dangerBox, { backgroundColor: theme.dangerSoft }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.dangerTitle, { color: theme.danger }]}>
              Reset All Garden Progress
            </Text>
            <Text style={[styles.prefSub, { color: theme.textSecondary }]}>
              Permanently clears all habits, XP, streaks, and unlocked items on this device.
            </Text>
          </View>
          <PrimaryButton
            label="Reset Progress"
            icon="Trash2"
            variant="danger"
            size="sm"
            onPress={() => setResetConfirmOpen(true)}
            theme={theme}
          />
        </View>
      </View>

      {/* Blueprint Requirement: Explain where data is stored and that local data does not auto-sync */}
      <View
        style={[
          styles.infoNotice,
          {
            backgroundColor: theme.bgSoft,
            borderColor: theme.borderStrong,
          },
        ]}
      >
        <View style={styles.noticeHeader}>
          <IconRenderer name="Leaf" size={20} color={theme.primary} />
          <Text style={[styles.noticeTitle, { color: theme.text }]}>
            Where Your Data Is Stored (Local Privacy & Sync Info)
          </Text>
        </View>
        <Text style={[styles.noticeBody, { color: theme.textSecondary }]}>
          • Habit Garden saves your habits, check-ins, XP, and 3D garden layout locally on
          this platform ({Platform.OS === 'web' ? 'your browser localStorage' : 'device AsyncStorage'})
          — no account or internet connection is required.{'\n'}
          • Important: Android local data and web browser local data are separate and do not
          automatically sync across devices yet.{'\n'}
          • To avoid losing your garden before clearing browser site data or switching devices,
          use "Export JSON Backup" above to save a safe copy of your progress.
        </Text>
      </View>

      {/* Reset Confirmation Modal */}
      <ConfirmModal
        visible={resetConfirmOpen}
        title="Reset all Habit Garden progress?"
        message="This will erase your habits, streak history, earned XP, and placed garden plants on this device. Consider exporting a JSON backup first!"
        confirmLabel="Yes, Reset Everything"
        danger
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={async () => {
          await resetAllProgress();
          setResetConfirmOpen(false);
        }}
        theme={theme}
      />

      {/* Restore JSON Backup Modal */}
      <Modal
        visible={importModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setImportModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.importDialog,
              {
                backgroundColor: theme.bgElevated,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <View style={styles.importHeader}>
              <Text style={[styles.importTitle, { color: theme.text }]}>
                Restore JSON Backup
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close restore dialog"
                onPress={() => setImportModalOpen(false)}
              >
                <IconRenderer name="X" size={20} color={theme.text} />
              </Pressable>
            </View>
            <Text style={[styles.prefSub, { color: theme.textSecondary, marginBottom: 10 }]}>
              Paste the contents of a previously exported Habit Garden `.json` backup file below:
            </Text>
            <TextInput
              accessibilityLabel="Backup JSON input"
              multiline
              numberOfLines={8}
              value={jsonInput}
              onChangeText={setJsonInput}
              placeholder='{"version": 1, "habits": [...]}'
              placeholderTextColor={theme.textMuted}
              style={[
                styles.jsonArea,
                {
                  color: theme.text,
                  backgroundColor: theme.bgSubtle,
                  borderColor: importError ? theme.danger : theme.borderStrong,
                },
              ]}
            />
            {importError ? (
              <Text style={{ color: theme.danger, fontSize: 12.5, marginTop: 6 }}>
                {importError}
              </Text>
            ) : null}
            <View style={styles.importBtns}>
              <PrimaryButton
                label="Cancel"
                variant="outline"
                onPress={() => setImportModalOpen(false)}
                theme={theme}
              />
              <PrimaryButton
                label="Restore Garden"
                icon="Upload"
                onPress={handleImportSubmit}
                theme={theme}
              />
            </View>
          </View>
        </View>
      </Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginBottom: 18,
  },
  fieldLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 8,
  },
  nameRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    minWidth: 200,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    fontSize: 15,
    fontWeight: '600',
  },
  prefRow: {
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  prefTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  prefSub: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  actionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
    marginBottom: 18,
  },
  dangerBox: {
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  dangerTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  infoNotice: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  noticeTitle: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  noticeBody: {
    fontSize: 13.5,
    lineHeight: 21,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 28, 21, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  importDialog: {
    width: '100%',
    maxWidth: 500,
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
  },
  importHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  importTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  jsonArea: {
    minHeight: 150,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 12,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  importBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
  },
});
