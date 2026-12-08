// Celebration Toast Banner + Confirmation Dialog Modal
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import GardenItemVisual from './GardenItemVisual';
import IconRenderer from './IconRenderer';
import PrimaryButton from './PrimaryButton';

export function CelebrationBanner({ celebration, onDismiss, theme }) {
  if (!celebration) return null;
  const isSpecial = celebration.type === 'level_up' || celebration.type === 'unlock';

  return (
    <View style={styles.toastOuter} pointerEvents="box-none">
      <Pressable
        accessibilityRole="alert"
        onPress={onDismiss}
        style={[
          styles.toastCard,
          {
            backgroundColor: isSpecial ? '#1E3F2D' : theme.bgElevated,
            borderColor: isSpecial ? '#F0B849' : theme.secondary,
            borderWidth: isSpecial ? 2 : 1.5,
          },
        ]}
      >
        {celebration.unlockedItem ? (
          <View style={styles.unlockArt}>
            <GardenItemVisual itemId={celebration.unlockedItem.id} size={46} />
          </View>
        ) : (
          <View
            style={[
              styles.toastIcon,
              {
                backgroundColor: isSpecial ? 'rgba(240,184,73,0.2)' : theme.bgSoft,
              },
            ]}
          >
            <IconRenderer
              name={isSpecial ? 'Crown' : 'Sparkles'}
              size={22}
              color={isSpecial ? '#F0B849' : theme.primary}
            />
          </View>
        )}

        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.toastTitle,
              { color: isSpecial ? '#FFF9EB' : theme.text },
            ]}
          >
            {celebration.title}
          </Text>
          {celebration.subtitle ? (
            <Text
              style={[
                styles.toastSub,
                { color: isSpecial ? '#CFE3D3' : theme.textSecondary },
              ]}
            >
              {celebration.subtitle}
            </Text>
          ) : null}
        </View>

        <IconRenderer
          name="X"
          size={16}
          color={isSpecial ? '#CFE3D3' : theme.textMuted}
        />
      </Pressable>
    </View>
  );
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = true,
  onCancel,
  onConfirm,
  theme,
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.modalBackdrop}>
        <View
          style={[
            styles.modalBox,
            {
              backgroundColor: theme.bgElevated,
              borderColor: theme.borderStrong,
            },
          ]}
        >
          <View
            style={[
              styles.warnIcon,
              { backgroundColor: danger ? theme.dangerSoft : theme.bgSoft },
            ]}
          >
            <IconRenderer
              name={danger ? 'Trash2' : 'RotateCcw'}
              size={24}
              color={danger ? theme.danger : theme.primary}
            />
          </View>
          <Text style={[styles.modalTitle, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.modalMsg, { color: theme.textSecondary }]}>
            {message}
          </Text>

          <View style={styles.modalBtns}>
            <PrimaryButton
              label="Cancel"
              variant="outline"
              onPress={onCancel}
              theme={theme}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label={confirmLabel}
              variant={danger ? 'danger' : 'primary'}
              onPress={onConfirm}
              theme={theme}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  toastOuter: {
    position: 'absolute',
    bottom: 84,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 999,
  },
  toastCard: {
    width: '100%',
    maxWidth: 460,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  toastIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unlockArt: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  toastSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 28, 21, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  modalBox: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 22,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  warnIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalMsg: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 22,
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
});
