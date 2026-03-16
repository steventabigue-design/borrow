import { Ionicons } from "@expo/vector-icons";
import type { ReactElement } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import type { BorrowedCD } from "../types/library";

interface ReturnPageProps {
  borrowed: BorrowedCD[];
  calcPenalty: (dueDate: string) => number;
  isOverdue: (dueDate: string) => boolean;
  dueStatus: (dueDate: string) => { label: string; color: string; bg: string };
  daysFromNow: (dueDate: string) => number;
  fmtShort: (d: string) => string;
  fmtFull: (d: string) => string;
  PENALTY_PER_DAY: number;
  onSelectBorrow: (borrow: BorrowedCD) => void;
  C: any;
  s: any;
  SectionHeader: (props: { icon: keyof typeof Ionicons.glyphMap; label: string }) => ReactElement;
  DueBadge: (props: { dueDate: string }) => ReactElement;
}

export default function ReturnPage({
  borrowed,
  calcPenalty,
  isOverdue,
  dueStatus,
  daysFromNow,
  fmtShort,
  fmtFull,
  PENALTY_PER_DAY,
  onSelectBorrow,
  C,
  s,
  SectionHeader,
  DueBadge,
}: ReturnPageProps) {
  return (
    <>
      <SectionHeader icon="arrow-up-circle-outline" label="Select a CD to Return" />
      {borrowed.length === 0 ? (
        <View style={s.emptyCard}>
          <Ionicons name="checkmark-circle-outline" size={28} color={C.textFaint} />
          <Text style={s.emptyText}>Nothing to return</Text>
        </View>
      ) : (
        [...borrowed]
          .sort((a, b) => daysFromNow(a.dueDate) - daysFromNow(b.dueDate))
          .map((b) => {
            const penalty = calcPenalty(b.dueDate);
            const overdue = isOverdue(b.dueDate);
            const ds = dueStatus(b.dueDate);
            return (
              <TouchableOpacity
                key={b.borrowId}
                style={[s.card, s.borrowRow, overdue && s.cardDanger]}
                onPress={() => onSelectBorrow(b)}
                activeOpacity={0.75}
              >
                <View style={[s.statusStripe, { backgroundColor: ds.color }]} />
                <View style={{ flex: 1, paddingLeft: 12 }}>
                  <View style={s.rowSpaced}>
                    <Text style={s.cdTitle}>{b.title}</Text>
                    <View style={s.tapHint}>
                      <Text style={[s.chipText, { color: C.textMuted }]}>Return</Text>
                      <Ionicons name="chevron-forward" size={11} color={C.textMuted} />
                    </View>
                  </View>
                  <Text style={s.cdArtist}>{b.artist}</Text>
                  <View style={s.metaRow}>
                    <Ionicons name="person-outline" size={11} color={C.textMuted} />
                    <Text style={s.metaText}>{b.borrowerName}</Text>
                  </View>
                  <View style={s.metaRow}>
                    <Ionicons name="calendar-outline" size={11} color={C.textMuted} />
                    <Text style={s.metaText}>Borrowed: {fmtShort(b.borrowDate)}</Text>
                  </View>
                  <View style={s.rowSpaced}>
                    <View style={s.metaRow}>
                      <Ionicons name="flag-outline" size={11} color={ds.color} />
                      <Text style={[s.metaText, { color: ds.color }]}>Due: {fmtFull(b.dueDate)}</Text>
                    </View>
                    <DueBadge dueDate={b.dueDate} />
                  </View>
                  {overdue && (
                    <View style={[s.penaltyInline, { marginTop: 6 }]}>
                      <Ionicons name="cash-outline" size={11} color={C.danger} />
                      <Text style={[s.metaText, { color: C.danger, fontWeight: "700" }]}>PHP {penalty} penalty - {Math.abs(daysFromNow(b.dueDate))}d @ PHP {PENALTY_PER_DAY}/day</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })
      )}
    </>
  );
}
