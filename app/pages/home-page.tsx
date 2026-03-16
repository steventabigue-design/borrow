import { Ionicons } from "@expo/vector-icons";
import type { ReactElement } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import type { CD, BorrowedCD } from "../types/library";

interface HomePageProps {
  cds: CD[];
  borrowed: BorrowedCD[];
  totalIncome: number;
  totalBorrowedAllTime: number;
  overdueBorrows: BorrowedCD[];
  pendingPenalty: number;
  calcPenalty: (dueDate: string) => number;
  isOverdue: (dueDate: string) => boolean;
  daysFromNow: (dueDate: string) => number;
  fmtShort: (d: string) => string;
  fmtFull: (d: string) => string;
  onOpenReturnTab: () => void;
  C: any;
  s: any;
  Divider: () => ReactElement;
  SectionHeader: (props: { icon: keyof typeof Ionicons.glyphMap; label: string }) => ReactElement;
  DueBadge: (props: { dueDate: string }) => ReactElement;
}

export default function HomePage({
  cds,
  borrowed,
  totalIncome,
  totalBorrowedAllTime,
  overdueBorrows,
  pendingPenalty,
  calcPenalty,
  isOverdue,
  daysFromNow,
  fmtShort,
  fmtFull,
  onOpenReturnTab,
  C,
  s,
  Divider,
  SectionHeader,
  DueBadge,
}: HomePageProps) {
  return (
    <>
      <View style={s.statsRow}>
        <View style={[s.statCard, { borderColor: C.brand + "33" }]}>
          <View style={[s.statIcon, { backgroundColor: C.brand + "18" }]}>
            <Ionicons name="cash-outline" size={15} color={C.brand} />
          </View>
          <Text style={[s.statValue, { color: C.brand }]}>PHP {totalIncome.toFixed(2)}</Text>
          <Text style={s.statLabel}>Total Income</Text>
        </View>
        <View style={[s.statCard, { borderColor: C.info + "33" }]}>
          <View style={[s.statIcon, { backgroundColor: C.info + "18" }]}>
            <Ionicons name="albums-outline" size={15} color={C.info} />
          </View>
          <Text style={[s.statValue, { color: C.info }]}>{totalBorrowedAllTime}</Text>
          <Text style={s.statLabel}>All-Time Borrows</Text>
        </View>
      </View>

      {overdueBorrows.length > 0 && (
        <View style={s.alertBanner}>
          <Ionicons name="alert-circle-outline" size={15} color={C.danger} />
          <Text style={s.alertText}>
            {overdueBorrows.length} overdue borrow{overdueBorrows.length > 1 ? "s" : ""} - PHP {pendingPenalty} pending
          </Text>
          <TouchableOpacity onPress={onOpenReturnTab}>
            <Text style={[s.alertText, { color: C.danger, textDecorationLine: "underline" }]}>View</Text>
          </TouchableOpacity>
        </View>
      )}

      <SectionHeader icon="disc-outline" label="Available CDs" />
      <View style={s.card}>
        <View style={[s.tableRow, s.tableHead]}>
          <Text style={[s.colFlex, s.theadText]}>Title / Artist</Text>
          <Text style={[s.theadText, { textAlign: "right" }]}>Copies</Text>
        </View>
        <Divider />
        {cds.map((cd, i) => (
          <View key={cd.id}>
            <View style={s.tableRow}>
              <View style={s.colFlex}>
                <Text style={s.cdTitle}>{cd.title}</Text>
                <Text style={s.cdArtist}>{cd.artist}</Text>
              </View>
              <View
                style={[
                  s.chip,
                  cd.availableCopies === 0 ? s.chipRed : cd.availableCopies <= 1 ? s.chipWarn : s.chipGreen,
                ]}
              >
                <Text
                  style={[
                    s.chipText,
                    {
                      color: cd.availableCopies === 0 ? C.danger : cd.availableCopies <= 1 ? C.warn : C.brand,
                    },
                  ]}
                >
                  {cd.availableCopies}/{cd.totalCopies}
                </Text>
              </View>
            </View>
            {i < cds.length - 1 && <Divider />}
          </View>
        ))}
      </View>

      <SectionHeader icon="swap-horizontal-outline" label="Currently Borrowed" />
      {borrowed.length === 0 ? (
        <View style={s.emptyCard}>
          <Ionicons name="checkmark-circle-outline" size={28} color={C.textFaint} />
          <Text style={s.emptyText}>No active borrows</Text>
        </View>
      ) : (
        [...borrowed]
          .sort((a, b) => daysFromNow(a.dueDate) - daysFromNow(b.dueDate))
          .map((b) => {
            const penalty = calcPenalty(b.dueDate);
            const overdue = isOverdue(b.dueDate);
            return (
              <View key={b.borrowId} style={[s.card, s.borrowRow, overdue && s.cardDanger]}>
                <View style={[s.statusStripe, { backgroundColor: overdue ? C.danger : C.brand }]} />
                <View style={{ flex: 1, paddingLeft: 12 }}>
                  <View style={s.rowSpaced}>
                    <Text style={s.cdTitle}>{b.title}</Text>
                    <DueBadge dueDate={b.dueDate} />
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
                  <View style={s.metaRow}>
                    <Ionicons name="flag-outline" size={11} color={overdue ? C.danger : C.textMuted} />
                    <Text style={[s.metaText, overdue && { color: C.danger }]}>Due: {fmtFull(b.dueDate)}</Text>
                  </View>
                  {overdue && (
                    <View style={s.penaltyInline}>
                      <Ionicons name="cash-outline" size={11} color={C.danger} />
                      <Text style={[s.metaText, { color: C.danger, fontWeight: "700" }]}>Accrued penalty: PHP {penalty}</Text>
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
