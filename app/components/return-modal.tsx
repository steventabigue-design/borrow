import { Ionicons } from "@expo/vector-icons";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import type { BorrowedCD } from "../types/library";

interface ReturnModalProps {
  visible: boolean;
  selectedBorrow: BorrowedCD | null;
  onClose: () => void;
  onConfirmReturn: () => void;
  calcPenalty: (dueDate: string) => number;
  isOverdue: (dueDate: string) => boolean;
  daysFromNow: (dueDate: string) => number;
  PENALTY_PER_DAY: number;
  fmtFull: (d: string) => string;
  C: any;
  s: any;
}

export default function ReturnModal({
  visible,
  selectedBorrow,
  onClose,
  onConfirmReturn,
  calcPenalty,
  isOverdue,
  daysFromNow,
  PENALTY_PER_DAY,
  fmtFull,
  C,
  s,
}: ReturnModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <View style={s.sheet}>
          <View style={s.sheetHandle} />
          <View style={s.sheetHeader}>
            <View style={s.sheetIconWrap}>
              <Ionicons name="arrow-up-circle-outline" size={18} color={C.brand} />
            </View>
            <Text style={s.sheetTitle}>Return CD</Text>
          </View>
          {selectedBorrow && (() => {
            const penalty = calcPenalty(selectedBorrow.dueDate);
            const overdue = isOverdue(selectedBorrow.dueDate);
            const days = Math.abs(daysFromNow(selectedBorrow.dueDate));
            return (
              <>
                <View style={s.selectedInfo}>
                  <Text style={s.selectedTitle}>{selectedBorrow.title}</Text>
                  <Text style={s.selectedArtist}>{selectedBorrow.artist}</Text>
                  <View style={s.metaRow}>
                    <Ionicons name="person-outline" size={11} color={C.textMuted} />
                    <Text style={s.metaText}>{selectedBorrow.borrowerName}</Text>
                  </View>
                  <View style={s.metaRow}>
                    <Ionicons name="calendar-outline" size={11} color={C.textMuted} />
                    <Text style={s.metaText}>Borrowed: {fmtFull(selectedBorrow.borrowDate)}</Text>
                  </View>
                  <View style={s.metaRow}>
                    <Ionicons name="flag-outline" size={11} color={overdue ? C.danger : C.textMuted} />
                    <Text style={[s.metaText, overdue && { color: C.danger }]}>Due: {fmtFull(selectedBorrow.dueDate)}</Text>
                  </View>
                  <View style={s.metaRow}>
                    <Ionicons name="today-outline" size={11} color={C.textMuted} />
                    <Text style={s.metaText}>Returning: {fmtFull(new Date().toISOString())}</Text>
                  </View>
                </View>

                <View style={[s.penaltyBox, overdue ? s.penaltyBoxDanger : s.penaltyBoxGood]}>
                  <Ionicons name={overdue ? "alert-circle-outline" : "checkmark-circle-outline"} size={20} color={overdue ? C.danger : C.brand} />
                  <View style={{ marginLeft: 10, flex: 1 }}>
                    <Text style={{ color: overdue ? C.danger : C.brand, fontWeight: "800", fontSize: 15 }}>
                      {overdue ? `PHP ${penalty.toFixed(2)} penalty` : "No penalty"}
                    </Text>
                    <Text style={{ color: C.textMuted, fontSize: 12, marginTop: 3 }}>
                      {overdue
                        ? `${days} day(s) overdue x PHP ${PENALTY_PER_DAY}/day`
                        : "Returned on or before due date"}
                    </Text>
                  </View>
                </View>
              </>
            );
          })()}
          <View style={s.modalBtns}>
            <TouchableOpacity style={s.btnGhost} onPress={onClose}>
              <Text style={s.btnGhostText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnBrand} onPress={onConfirmReturn}>
              <Text style={s.btnBrandText}>Confirm Return</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
