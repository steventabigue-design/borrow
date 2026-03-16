import { Ionicons } from "@expo/vector-icons";
import type { ReactElement } from "react";
import { Text, View } from "react-native";
import type { BorrowedCD } from "../types/library";

interface HistoryPageProps {
  history: BorrowedCD[];
  PENALTY_PER_DAY: number;
  fmtShort: (d: string) => string;
  fmtFull: (d: string) => string;
  C: any;
  s: any;
  SectionHeader: (props: { icon: keyof typeof Ionicons.glyphMap; label: string }) => ReactElement;
}

export default function HistoryPage({ history, PENALTY_PER_DAY, fmtShort, fmtFull, C, s, SectionHeader }: HistoryPageProps) {
  return (
    <>
      <SectionHeader icon="time-outline" label={`Return History (${history.length})`} />
      {history.length === 0 ? (
        <View style={s.emptyCard}>
          <Ionicons name="time-outline" size={28} color={C.textFaint} />
          <Text style={s.emptyText}>No history yet</Text>
        </View>
      ) : (
        [...history].reverse().map((h, i) => {
          const hasP = (h.penaltyPaid ?? 0) > 0;
          return (
            <View key={h.borrowId + i} style={[s.card, s.borrowRow]}>
              <View style={[s.statusStripe, { backgroundColor: hasP ? C.danger : C.brand }]} />
              <View style={{ flex: 1, paddingLeft: 12 }}>
                <View style={s.rowSpaced}>
                  <Text style={s.cdTitle}>{h.title}</Text>
                  <View style={[s.chip, hasP ? s.chipRed : s.chipGreen]}>
                    <Text style={[s.chipText, { color: hasP ? C.danger : C.brand }]}>{hasP ? `PHP ${h.penaltyPaid}` : "On time"}</Text>
                  </View>
                </View>
                <Text style={s.cdArtist}>{h.artist}</Text>
                <View style={s.metaRow}>
                  <Ionicons name="person-outline" size={11} color={C.textMuted} />
                  <Text style={s.metaText}>{h.borrowerName}</Text>
                </View>
                <View style={s.metaRow}>
                  <Ionicons name="calendar-outline" size={11} color={C.textMuted} />
                  <Text style={s.metaText}>Borrowed: {fmtShort(h.borrowDate)}</Text>
                </View>
                <View style={s.metaRow}>
                  <Ionicons name="flag-outline" size={11} color={C.textMuted} />
                  <Text style={s.metaText}>Due: {fmtFull(h.dueDate)}</Text>
                </View>
                {h.returnedDate && (
                  <View style={s.metaRow}>
                    <Ionicons name="checkmark-circle-outline" size={11} color={hasP ? C.danger : C.brand} />
                    <Text style={[s.metaText, { color: hasP ? C.danger : C.brand }]}>Returned: {fmtFull(h.returnedDate)}{hasP ? ` - ${(h.penaltyPaid ?? 0) / PENALTY_PER_DAY}d late` : ""}</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })
      )}
    </>
  );
}
