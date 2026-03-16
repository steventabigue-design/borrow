import { Ionicons } from "@expo/vector-icons";
import type { ReactElement } from "react";
import { Text, View } from "react-native";
import type { BorrowedCD } from "../types/library";

interface IncomeItem {
  title: string;
  artist: string;
  total: number;
  count: number;
}

interface IncomePageProps {
  totalIncome: number;
  pendingPenalty: number;
  totalBorrowedAllTime: number;
  onTimeReturns: number;
  overdueBorrows: BorrowedCD[];
  cdIncomeList: IncomeItem[];
  penaltyRecords: BorrowedCD[];
  calcPenalty: (dueDate: string) => number;
  daysFromNow: (dueDate: string) => number;
  fmtShort: (d: string) => string;
  PENALTY_PER_DAY: number;
  C: any;
  s: any;
  Divider: () => ReactElement;
  SectionHeader: (props: { icon: keyof typeof Ionicons.glyphMap; label: string }) => ReactElement;
}

export default function IncomePage({
  totalIncome,
  pendingPenalty,
  totalBorrowedAllTime,
  onTimeReturns,
  overdueBorrows,
  cdIncomeList,
  penaltyRecords,
  calcPenalty,
  daysFromNow,
  fmtShort,
  PENALTY_PER_DAY,
  C,
  s,
  Divider,
  SectionHeader,
}: IncomePageProps) {
  return (
    <>
      <View style={s.statsRow}>
        <View style={[s.statCard, { borderColor: C.brand + "33" }]}>
          <View style={[s.statIcon, { backgroundColor: C.brand + "18" }]}>
            <Ionicons name="wallet-outline" size={15} color={C.brand} />
          </View>
          <Text style={[s.statValue, { color: C.brand }]}>PHP {totalIncome.toFixed(2)}</Text>
          <Text style={s.statLabel}>Collected Income</Text>
        </View>
        <View style={[s.statCard, { borderColor: C.warn + "33" }]}>
          <View style={[s.statIcon, { backgroundColor: C.warn + "18" }]}>
            <Ionicons name="hourglass-outline" size={15} color={C.warn} />
          </View>
          <Text style={[s.statValue, { color: C.warn }]}>PHP {pendingPenalty.toFixed(2)}</Text>
          <Text style={s.statLabel}>Pending Penalties</Text>
        </View>
      </View>

      <View style={s.statsRow}>
        <View style={[s.statCard, { borderColor: C.info + "33" }]}>
          <View style={[s.statIcon, { backgroundColor: C.info + "18" }]}>
            <Ionicons name="albums-outline" size={15} color={C.info} />
          </View>
          <Text style={[s.statValue, { color: C.info }]}>{totalBorrowedAllTime}</Text>
          <Text style={s.statLabel}>Total Borrows</Text>
        </View>
        <View style={[s.statCard, { borderColor: C.brand + "33" }]}>
          <View style={[s.statIcon, { backgroundColor: C.brand + "18" }]}>
            <Ionicons name="checkmark-circle-outline" size={15} color={C.brand} />
          </View>
          <Text style={[s.statValue, { color: C.brand }]}>{onTimeReturns}</Text>
          <Text style={s.statLabel}>On-Time Returns</Text>
        </View>
      </View>

      {overdueBorrows.length > 0 && (
        <>
          <SectionHeader icon="hourglass-outline" label="Pending Penalties (Not Yet Collected)" />
          <View style={s.card}>
            {overdueBorrows.map((b, i) => {
              const pen = calcPenalty(b.dueDate);
              const days = Math.abs(daysFromNow(b.dueDate));
              return (
                <View key={b.borrowId}>
                  <View style={s.tableRow}>
                    <View style={s.colFlex}>
                      <Text style={s.cdTitle}>{b.title}</Text>
                      <View style={s.metaRow}>
                        <Ionicons name="person-outline" size={10} color={C.textMuted} />
                        <Text style={s.metaText}>{b.borrowerName}</Text>
                      </View>
                      <View style={s.metaRow}>
                        <Ionicons name="flag-outline" size={10} color={C.danger} />
                        <Text style={[s.metaText, { color: C.danger }]}>{days}d overdue since {fmtShort(b.dueDate)}</Text>
                      </View>
                    </View>
                    <View style={[s.chip, s.chipRed]}>
                      <Text style={[s.chipText, { color: C.danger }]}>PHP {pen}</Text>
                    </View>
                  </View>
                  {i < overdueBorrows.length - 1 && <Divider />}
                </View>
              );
            })}
            <View style={[s.tableRow, { backgroundColor: C.dangerDim, borderTopWidth: 1, borderTopColor: C.danger + "33" }]}>
              <Text style={[s.colFlex, s.theadText]}>Total pending</Text>
              <Text style={[s.chipText, { color: C.danger }]}>PHP {pendingPenalty.toFixed(2)}</Text>
            </View>
          </View>
        </>
      )}

      {cdIncomeList.length > 0 && (
        <>
          <SectionHeader icon="bar-chart-outline" label="Income by CD" />
          <View style={s.card}>
            <View style={[s.tableRow, s.tableHead]}>
              <Text style={[s.colFlex, s.theadText]}>CD</Text>
              <Text style={[s.theadText, { marginRight: 8 }]}>Times</Text>
              <Text style={[s.theadText, { minWidth: 72, textAlign: "right" }]}>Collected</Text>
            </View>
            <Divider />
            {cdIncomeList.map((item, i) => (
              <View key={item.title + i}>
                <View style={s.tableRow}>
                  <View style={s.colFlex}>
                    <Text style={s.cdTitle}>{item.title}</Text>
                    <Text style={s.cdArtist}>{item.artist}</Text>
                  </View>
                  <Text style={[s.metaText, { marginRight: 12 }]}>{item.count}x</Text>
                  <View style={[s.chip, s.chipGreen]}>
                    <Text style={[s.chipText, { color: C.brand }]}>PHP {item.total}</Text>
                  </View>
                </View>
                {i < cdIncomeList.length - 1 && <Divider />}
              </View>
            ))}
            <View style={[s.tableRow, { backgroundColor: C.brandDim, borderTopWidth: 1, borderTopColor: C.brand + "33" }]}>
              <Text style={[s.colFlex, s.theadText]}>Total collected</Text>
              <Text style={[s.chipText, { color: C.brand }]}>PHP {totalIncome.toFixed(2)}</Text>
            </View>
          </View>
        </>
      )}

      <SectionHeader icon="receipt-outline" label="Penalty Transactions" />
      {penaltyRecords.length === 0 ? (
        <View style={s.emptyCard}>
          <Ionicons name="receipt-outline" size={28} color={C.textFaint} />
          <Text style={s.emptyText}>No penalties collected yet</Text>
        </View>
      ) : (
        <View style={s.card}>
          {[...penaltyRecords].reverse().map((h, i) => {
            const days = (h.penaltyPaid ?? 0) / PENALTY_PER_DAY;
            return (
              <View key={h.borrowId + i}>
                <View style={s.tableRow}>
                  <View style={s.colFlex}>
                    <Text style={s.cdTitle}>{h.title}</Text>
                    <View style={s.metaRow}>
                      <Ionicons name="person-outline" size={10} color={C.textMuted} />
                      <Text style={s.metaText}>{h.borrowerName}</Text>
                    </View>
                    <View style={s.metaRow}>
                      <Ionicons name="calendar-outline" size={10} color={C.textMuted} />
                      <Text style={s.metaText}>Returned {h.returnedDate ? fmtShort(h.returnedDate) : "-"} - {days}d late</Text>
                    </View>
                  </View>
                  <View style={[s.chip, s.chipRed]}>
                    <Text style={[s.chipText, { color: C.danger }]}>PHP {h.penaltyPaid}</Text>
                  </View>
                </View>
                {i < penaltyRecords.length - 1 && <Divider />}
              </View>
            );
          })}
        </View>
      )}
    </>
  );
}
