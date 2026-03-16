import { Ionicons } from "@expo/vector-icons";
import type { ReactElement } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import type { CD } from "../types/library";

interface BorrowPageProps {
  cds: CD[];
  BORROW_DAYS: number;
  PENALTY_PER_DAY: number;
  onSelectCd: (cd: CD) => void;
  C: any;
  s: any;
  Divider: () => ReactElement;
  SectionHeader: (props: { icon: keyof typeof Ionicons.glyphMap; label: string }) => ReactElement;
}

export default function BorrowPage({
  cds,
  BORROW_DAYS,
  PENALTY_PER_DAY,
  onSelectCd,
  C,
  s,
  Divider,
  SectionHeader,
}: BorrowPageProps) {
  return (
    <>
      <SectionHeader icon="arrow-down-circle-outline" label="Select a CD to Borrow" />
      <View style={s.infoBox}>
        <Ionicons name="information-circle-outline" size={14} color={C.info} />
        <Text style={[s.metaText, { color: C.info, marginLeft: 6, flex: 1 }]}>Loan period: {BORROW_DAYS} days - Late penalty: PHP {PENALTY_PER_DAY}/day overdue</Text>
      </View>
      <View style={s.card}>
        {cds.map((cd, i) => {
          const avail = cd.availableCopies > 0;
          return (
            <View key={cd.id}>
              <TouchableOpacity
                style={[s.tableRow, !avail && { opacity: 0.38 }]}
                onPress={() => (avail ? onSelectCd(cd) : Alert.alert("Unavailable", "CD not available."))}
                activeOpacity={avail ? 0.7 : 1}
              >
                <View style={s.colFlex}>
                  <Text style={s.cdTitle}>{cd.title}</Text>
                  <Text style={s.cdArtist}>{cd.artist}</Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <View style={[s.chip, avail ? s.chipGreen : s.chipRed]}>
                    <Text style={[s.chipText, { color: avail ? C.brand : C.danger }]}>{avail ? `${cd.availableCopies} left` : "None"}</Text>
                  </View>
                  {avail && <Ionicons name="chevron-forward" size={14} color={C.textFaint} />}
                </View>
              </TouchableOpacity>
              {i < cds.length - 1 && <Divider />}
            </View>
          );
        })}
      </View>
    </>
  );
}
