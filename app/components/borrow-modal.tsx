import { Ionicons } from "@expo/vector-icons";
import { Modal, Text, TextInput, TouchableOpacity, View } from "react-native";
import type { CD } from "../types/library";

interface BorrowModalProps {
  visible: boolean;
  selectedCD: CD | null;
  borrowerName: string;
  onChangeBorrowerName: (value: string) => void;
  onClose: () => void;
  onConfirmBorrow: () => void;
  BORROW_DAYS: number;
  PENALTY_PER_DAY: number;
  fmtFull: (d: string) => string;
  C: any;
  s: any;
}

export default function BorrowModal({
  visible,
  selectedCD,
  borrowerName,
  onChangeBorrowerName,
  onClose,
  onConfirmBorrow,
  BORROW_DAYS,
  PENALTY_PER_DAY,
  fmtFull,
  C,
  s,
}: BorrowModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <View style={s.sheet}>
          <View style={s.sheetHandle} />
          <View style={s.sheetHeader}>
            <View style={s.sheetIconWrap}>
              <Ionicons name="arrow-down-circle-outline" size={18} color={C.brand} />
            </View>
            <Text style={s.sheetTitle}>Borrow CD</Text>
          </View>
          {selectedCD && (() => {
            const now = new Date();
            const due = new Date(now); due.setDate(due.getDate() + BORROW_DAYS);
            return (
              <View style={s.selectedInfo}>
                <Text style={s.selectedTitle}>{selectedCD.title}</Text>
                <Text style={s.selectedArtist}>{selectedCD.artist}</Text>
                <View style={s.infoChips}>
                  <View style={s.infoChip}>
                    <Ionicons name="layers-outline" size={11} color={C.textMuted} />
                    <Text style={s.infoChipText}>{selectedCD.availableCopies} available</Text>
                  </View>
                  <View style={s.infoChip}>
                    <Ionicons name="time-outline" size={11} color={C.textMuted} />
                    <Text style={s.infoChipText}>{BORROW_DAYS}-day loan</Text>
                  </View>
                </View>
                <View style={s.dueDatePreview}>
                  <View style={s.metaRow}>
                    <Ionicons name="calendar-outline" size={11} color={C.textMuted} />
                    <Text style={s.metaText}>Borrow date: {fmtFull(now.toISOString())}</Text>
                  </View>
                  <View style={s.metaRow}>
                    <Ionicons name="flag-outline" size={11} color={C.warn} />
                    <Text style={[s.metaText, { color: C.warn }]}>Due date: {fmtFull(due.toISOString())}</Text>
                  </View>
                  <View style={s.metaRow}>
                    <Ionicons name="cash-outline" size={11} color={C.textMuted} />
                    <Text style={s.metaText}>Late fee: PHP {PENALTY_PER_DAY}/day after due date</Text>
                  </View>
                </View>
              </View>
            );
          })()}
          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>BORROWER NAME</Text>
            <View style={s.inputWrap}>
              <Ionicons name="person-outline" size={14} color={C.textMuted} style={{ marginRight: 8 }} />
              <TextInput
                style={s.input}
                placeholder="Full name"
                placeholderTextColor={C.textFaint}
                value={borrowerName}
                onChangeText={onChangeBorrowerName}
              />
            </View>
          </View>
          <View style={s.modalBtns}>
            <TouchableOpacity style={s.btnGhost} onPress={onClose}>
              <Text style={s.btnGhostText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
  style={[s.btnBrand, !borrowerName.trim() && s.btnDisabled]} 
  onPress={onConfirmBorrow} 
  disabled={!borrowerName.trim()}
>
  
  <Text style={s.btnBrandText}>Confirm Borrow</Text>
</TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
