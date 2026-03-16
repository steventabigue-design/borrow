import { useState, useEffect, useCallback } from "react";
import {
  Text,
  View,
  ScrollView,
  Alert,
  StatusBar,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import BottomTabBar, { type BottomTabItem } from "./components/bottom-tab-bar";
import HomePage from "./pages/home-page";
import BorrowPage from "./pages/borrow-page";
import ReturnPage from "./pages/return-page";
import IncomePage from "./pages/income-page";
import HistoryPage from "./pages/history-page";
import type { CD, BorrowedCD } from "./types/library";
import BorrowModal from "./components/borrow-modal";
import ReturnModal from "./components/return-modal";

const C = {
  bg: "#0f1117",
  surface: "#171923",
  surfaceHover: "#1c2130",
  border: "#21262d",
  borderStrong: "#30363d",
  brand: "#3ecf8e",
  brandDim: "#1a3d2e",
  danger: "#f66061",
  dangerDim: "#2d1515",
  warn: "#f5a623",
  warnDim: "#2d2010",
  info: "#58a6ff",
  infoDim: "#0d2044",
  text: "#ededed",
  textMuted: "#8b949e",
  textFaint: "#484f58",
};

const PENALTY_PER_DAY = 2;
const BORROW_DAYS = 7;
const SK = { CDS: "@cd_inv_v3", BORROWED: "@cd_borrow_v3", HISTORY: "@cd_hist_v3" };

const INITIAL_CDS: CD[] = [
  { id: "1", title: "Thriller", artist: "Michael Jackson", totalCopies: 3, availableCopies: 3 },
  { id: "2", title: "Back in Black", artist: "AC/DC", totalCopies: 2, availableCopies: 2 },
  { id: "3", title: "The Dark Side of the Moon", artist: "Pink Floyd", totalCopies: 2, availableCopies: 2 },
  { id: "4", title: "Rumours", artist: "Fleetwood Mac", totalCopies: 3, availableCopies: 3 },
  { id: "5", title: "Abbey Road", artist: "The Beatles", totalCopies: 2, availableCopies: 2 },
];

const fmtShort = (d: string) =>
  new Date(d).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });

const fmtFull = (d: string) =>
  new Date(d).toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

function daysFromNow(dueDate: string): number {
  const due = new Date(dueDate); due.setHours(0, 0, 0, 0);
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.ceil((due.getTime() - now.getTime()) / 86400000);
}

function calcPenalty(dueDate: string): number {
  const days = daysFromNow(dueDate);
  return days < 0 ? Math.abs(days) * PENALTY_PER_DAY : 0;
}

function isOverdue(dueDate: string): boolean {
  return daysFromNow(dueDate) < 0;
}

function dueStatus(dueDate: string): { label: string; color: string; bg: string } {
  const days = daysFromNow(dueDate);
  if (days < 0)  return { label: `${Math.abs(days)}d overdue`, color: C.danger, bg: C.dangerDim };
  if (days === 0) return { label: "Due today",                  color: C.warn,   bg: C.warnDim  };
  if (days === 1) return { label: "Due tomorrow",               color: C.warn,   bg: C.warnDim  };
  if (days <= 3)  return { label: `${days}d left`,              color: C.warn,   bg: C.warnDim  };
  return               { label: `${days}d left`,              color: C.brand,  bg: C.brandDim };
}

const Divider = () => <View style={{ height: 1, backgroundColor: C.border }} />;

const SectionHeader = ({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) => (
  <View style={s.sectionHeader}>
    <Ionicons name={icon} size={13} color={C.brand} />
    <Text style={s.sectionTitle}>{label}</Text>
  </View>
);

const DueBadge = ({ dueDate }: { dueDate: string }) => {
  const { label, color, bg } = dueStatus(dueDate);
  return (
    <View style={[s.dueBadge, { backgroundColor: bg, borderColor: color + "44" }]}>
      <Ionicons
        name={daysFromNow(dueDate) < 0 ? "alert-circle-outline" : daysFromNow(dueDate) <= 1 ? "warning-outline" : "time-outline"}
        size={10} color={color}
      />
      <Text style={[s.dueBadgeText, { color }]}>{label}</Text>
    </View>
  );
};

export default function Index() {
  const [cds, setCds] = useState<CD[]>([]);
  const [borrowed, setBorrowed] = useState<BorrowedCD[]>([]);
  const [history, setHistory] = useState<BorrowedCD[]>([]);
  const [tab, setTab] = useState<"home" | "borrow" | "return" | "history" | "income">("home");
  const [borrowModal, setBorrowModal] = useState(false);
  const [returnModal, setReturnModal] = useState(false);
  const [selectedCD, setSelectedCD] = useState<CD | null>(null);
  const [selectedBorrow, setSelectedBorrow] = useState<BorrowedCD | null>(null);
  const [borrowerName, setBorrowerName] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [cs, bs, hs] = await Promise.all([
          AsyncStorage.getItem(SK.CDS),
          AsyncStorage.getItem(SK.BORROWED),
          AsyncStorage.getItem(SK.HISTORY),
        ]);
        setCds(cs ? JSON.parse(cs) : INITIAL_CDS);
        setBorrowed(bs ? JSON.parse(bs) : []);
        setHistory(hs ? JSON.parse(hs) : []);
      } catch { setCds(INITIAL_CDS); }
      finally { setLoaded(true); }
    })();
  }, []);

  useEffect(() => { if (loaded) AsyncStorage.setItem(SK.CDS, JSON.stringify(cds)); }, [cds, loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem(SK.BORROWED, JSON.stringify(borrowed)); }, [borrowed, loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem(SK.HISTORY, JSON.stringify(history)); }, [history, loaded]);

  const penaltyRecords = history.filter(h => (h.penaltyPaid ?? 0) > 0);
  const totalIncome = history.reduce((s, r) => s + (r.penaltyPaid ?? 0), 0);
  const totalBorrowedAllTime = history.length + borrowed.length;
  const pendingPenalty = borrowed.filter(b => isOverdue(b.dueDate)).reduce((s, b) => s + calcPenalty(b.dueDate), 0);
  const onTimeReturns = history.filter(h => (h.penaltyPaid ?? 0) === 0).length;

  const cdIncomeMap: Record<string, { title: string; artist: string; total: number; count: number }> = {};
  penaltyRecords.forEach(h => {
    if (!cdIncomeMap[h.cdId]) cdIncomeMap[h.cdId] = { title: h.title, artist: h.artist, total: 0, count: 0 };
    cdIncomeMap[h.cdId].total += h.penaltyPaid ?? 0;
    cdIncomeMap[h.cdId].count += 1;
  });
  const cdIncomeList = Object.values(cdIncomeMap).sort((a, b) => b.total - a.total);

  const overdueBorrows = [...borrowed]
    .filter(b => isOverdue(b.dueDate))
    .sort((a, b) => daysFromNow(a.dueDate) - daysFromNow(b.dueDate));

  const handleBorrow = useCallback(() => {
    if (!selectedCD || !borrowerName.trim()) return;
    if (selectedCD.availableCopies <= 0) { Alert.alert("Unavailable", "CD not available."); return; }
    const now = new Date();
    const due = new Date(now); due.setDate(due.getDate() + BORROW_DAYS);
    const record: BorrowedCD = {
      borrowId: Date.now().toString(), cdId: selectedCD.id,
      title: selectedCD.title, artist: selectedCD.artist,
      borrowerName: borrowerName.trim(),
      borrowDate: now.toISOString(), dueDate: due.toISOString(),
    };
    setBorrowed(p => [...p, record]);
    setCds(p => p.map(c => c.id === selectedCD.id ? { ...c, availableCopies: c.availableCopies - 1 } : c));
    setBorrowerName(""); setSelectedCD(null); setBorrowModal(false);
  }, [selectedCD, borrowerName]);

  const handleReturn = useCallback(() => {
    if (!selectedBorrow) return;
    const penalty = calcPenalty(selectedBorrow.dueDate);
    const days = Math.abs(Math.min(0, daysFromNow(selectedBorrow.dueDate)));
    setHistory(p => [...p, { ...selectedBorrow, returnedDate: new Date().toISOString(), penaltyPaid: penalty }]);
    setBorrowed(p => p.filter(b => b.borrowId !== selectedBorrow.borrowId));
    setCds(p => p.map(c => c.id === selectedBorrow.cdId ? { ...c, availableCopies: c.availableCopies + 1 } : c));
    setSelectedBorrow(null); setReturnModal(false);
    if (penalty > 0)
      Alert.alert("Late Return", `Penalty collected: PHP ${penalty.toFixed(2)}\n${days} day(s) overdue @ PHP ${PENALTY_PER_DAY}/day`);
    else Alert.alert("On-Time Return", "No penalty. CD returned on or before due date.");
  }, [selectedBorrow]);

  if (!loaded) return (
    <View style={s.splash}>
      <ActivityIndicator color={C.brand} size="large" />
      <Text style={{ color: C.textMuted, fontSize: 13, marginTop: 12 }}>Loading library...</Text>
    </View>
  );

  const TABS: BottomTabItem<typeof tab>[] = [
    { key: "home",    icon: "grid-outline",              label: "Overview" },
    { key: "borrow",  icon: "arrow-down-circle-outline", label: "Borrow"   },
    { key: "return",  icon: "arrow-up-circle-outline",   label: "Return"   },
    { key: "income",  icon: "cash-outline",              label: "Income"   },
    { key: "history", icon: "time-outline",              label: "History"  },
  ];

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <View style={s.topBar}>
        <View style={s.logoRow}>
          <View style={s.logoMark}>
            <Ionicons name="disc" size={16} color={C.brand} />
          </View>
          <View>
            <Text style={s.appName}>CD Library</Text>
            <Text style={s.appSub}>Borrowing Management</Text>
          </View>
        </View>
        
      </View>

      <ScrollView style={s.body} contentContainerStyle={{ paddingBottom: 120 }}>

        {tab === "home" && (
          <HomePage
            cds={cds}
            borrowed={borrowed}
            totalIncome={totalIncome}
            totalBorrowedAllTime={totalBorrowedAllTime}
            overdueBorrows={overdueBorrows}
            pendingPenalty={pendingPenalty}
            calcPenalty={calcPenalty}
            isOverdue={isOverdue}
            daysFromNow={daysFromNow}
            fmtShort={fmtShort}
            fmtFull={fmtFull}
            onOpenReturnTab={() => setTab("return")}
            C={C}
            s={s}
            Divider={Divider}
            SectionHeader={SectionHeader}
            DueBadge={DueBadge}
          />
        )}

        {tab === "borrow" && (
          <BorrowPage
            cds={cds}
            BORROW_DAYS={BORROW_DAYS}
            PENALTY_PER_DAY={PENALTY_PER_DAY}
            onSelectCd={(cd) => {
              setSelectedCD(cd);
              setBorrowModal(true);
            }}
            C={C}
            s={s}
            Divider={Divider}
            SectionHeader={SectionHeader}
          />
        )}

        {tab === "return" && (
          <ReturnPage
            borrowed={borrowed}
            calcPenalty={calcPenalty}
            isOverdue={isOverdue}
            dueStatus={dueStatus}
            daysFromNow={daysFromNow}
            fmtShort={fmtShort}
            fmtFull={fmtFull}
            PENALTY_PER_DAY={PENALTY_PER_DAY}
            onSelectBorrow={(b) => {
              setSelectedBorrow(b);
              setReturnModal(true);
            }}
            C={C}
            s={s}
            SectionHeader={SectionHeader}
            DueBadge={DueBadge}
          />
        )}

        {tab === "income" && (
          <IncomePage
            totalIncome={totalIncome}
            pendingPenalty={pendingPenalty}
            totalBorrowedAllTime={totalBorrowedAllTime}
            onTimeReturns={onTimeReturns}
            overdueBorrows={overdueBorrows}
            cdIncomeList={cdIncomeList}
            penaltyRecords={penaltyRecords}
            calcPenalty={calcPenalty}
            daysFromNow={daysFromNow}
            fmtShort={fmtShort}
            PENALTY_PER_DAY={PENALTY_PER_DAY}
            C={C}
            s={s}
            Divider={Divider}
            SectionHeader={SectionHeader}
          />
        )}

        {tab === "history" && (
          <HistoryPage
            history={history}
            PENALTY_PER_DAY={PENALTY_PER_DAY}
            fmtShort={fmtShort}
            fmtFull={fmtFull}
            C={C}
            s={s}
            SectionHeader={SectionHeader}
          />
        )}

      </ScrollView>

      <BottomTabBar
        tabs={TABS}
        activeTab={tab}
        onTabChange={setTab}
        colors={{
          surface: C.surface,
          border: C.border,
          brand: C.brand,
          textFaint: C.textFaint,
        }}
      />

      <BorrowModal
        visible={borrowModal}
        selectedCD={selectedCD}
        borrowerName={borrowerName}
        onChangeBorrowerName={setBorrowerName}
        onClose={() => {
          setBorrowModal(false);
          setBorrowerName("");
          setSelectedCD(null);
        }}
        onConfirmBorrow={handleBorrow}
        BORROW_DAYS={BORROW_DAYS}
        PENALTY_PER_DAY={PENALTY_PER_DAY}
        fmtFull={fmtFull}
        C={C}
        s={s}
      />

      <ReturnModal
        visible={returnModal}
        selectedBorrow={selectedBorrow}
        onClose={() => {
          setReturnModal(false);
          setSelectedBorrow(null);
        }}
        onConfirmReturn={handleReturn}
        calcPenalty={calcPenalty}
        isOverdue={isOverdue}
        daysFromNow={daysFromNow}
        PENALTY_PER_DAY={PENALTY_PER_DAY}
        fmtFull={fmtFull}
        C={C}
        s={s}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  splash: { flex: 1, backgroundColor: C.bg, justifyContent: "center", alignItems: "center" },

  topBar: { backgroundColor: C.surface, paddingTop: Platform.OS === "ios" ? 54 : 32, paddingBottom: 14, paddingHorizontal: 18, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: C.border },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoMark: { width: 32, height: 32, borderRadius: 8, backgroundColor: C.brandDim, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: C.brand + "40" },
  appName: { color: C.text, fontSize: 15, fontWeight: "700" },
  appSub: { color: C.textFaint, fontSize: 11, marginTop: 1 },
  pill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: C.brandDim, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: C.brand + "33" },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 11, fontWeight: "600" },

  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },

  statsRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: C.surface, borderRadius: 10, padding: 14, borderWidth: 1, alignItems: "flex-start" },
  statIcon: { width: 30, height: 30, borderRadius: 8, justifyContent: "center", alignItems: "center", marginBottom: 10 },
  statValue: { fontSize: 17, fontWeight: "800", letterSpacing: -0.5 },
  statLabel: { color: C.textMuted, fontSize: 10, marginTop: 3 },

  alertBanner: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: C.dangerDim, borderRadius: 8, borderWidth: 1, borderColor: C.danger + "33", padding: 10, marginBottom: 14 },
  alertText: { color: C.textMuted, fontSize: 12, flex: 1 },

  infoBox: { flexDirection: "row", alignItems: "center", backgroundColor: C.infoDim, borderRadius: 8, borderWidth: 1, borderColor: C.info + "33", padding: 10, marginBottom: 12 },

  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8, marginTop: 8 },
  sectionTitle: { color: C.textMuted, fontSize: 11, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },

  card: { backgroundColor: C.surface, borderRadius: 10, borderWidth: 1, borderColor: C.border, marginBottom: 10, overflow: "hidden" },
  cardDanger: { borderColor: C.danger + "40", backgroundColor: C.dangerDim },

  tableRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 12 },
  tableHead: { paddingVertical: 8, backgroundColor: C.surfaceHover },
  theadText: { color: C.textFaint, fontSize: 10, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
  colFlex: { flex: 1 },
  rowSpaced: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 2 },

  borrowRow: { flexDirection: "row", padding: 14, marginBottom: 10 },
  statusStripe: { width: 3, borderRadius: 2, alignSelf: "stretch" },

  cdTitle: { color: C.text, fontSize: 14, fontWeight: "700" },
  cdArtist: { color: C.textMuted, fontSize: 12, marginTop: 1, marginBottom: 4 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  metaText: { color: C.textMuted, fontSize: 12 },
  penaltyInline: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4, backgroundColor: C.dangerDim, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },

  dueBadge: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6, borderWidth: 1 },
  dueBadgeText: { fontSize: 10, fontWeight: "700" },

  chip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, flexDirection: "row", alignItems: "center" },
  chipGreen: { backgroundColor: C.brandDim },
  chipRed: { backgroundColor: C.dangerDim, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, flexDirection: "row", alignItems: "center" },
  chipWarn: { backgroundColor: C.warnDim },
  chipText: { fontSize: 11, fontWeight: "700" },
  tapHint: { flexDirection: "row", alignItems: "center", gap: 2 },

  emptyCard: { backgroundColor: C.surface, borderRadius: 10, borderWidth: 1, borderColor: C.border, padding: 32, alignItems: "center", gap: 8, marginBottom: 10 },
  emptyText: { color: C.textFaint, fontSize: 13 },

  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "flex-end" },
  sheet: { backgroundColor: C.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 20, paddingBottom: Platform.OS === "ios" ? 40 : 28, borderTopWidth: 1, borderColor: C.border },
  sheetHandle: { width: 36, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: "center", marginTop: 12, marginBottom: 18 },
  sheetHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 },
  sheetIconWrap: { width: 34, height: 34, borderRadius: 8, backgroundColor: C.brandDim, justifyContent: "center", alignItems: "center" },
  sheetTitle: { color: C.text, fontSize: 17, fontWeight: "800" },

  selectedInfo: { backgroundColor: C.surfaceHover, borderRadius: 10, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: C.border },
  selectedTitle: { color: C.text, fontSize: 15, fontWeight: "700" },
  selectedArtist: { color: C.textMuted, fontSize: 13, marginTop: 2, marginBottom: 8 },
  infoChips: { flexDirection: "row", gap: 8, marginBottom: 10 },
  infoChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: C.border, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  infoChipText: { color: C.textMuted, fontSize: 11 },
  dueDatePreview: { borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10, gap: 4 },

  inputGroup: { marginBottom: 16 },
  inputLabel: { color: C.textFaint, fontSize: 10, fontWeight: "700", letterSpacing: 0.8, marginBottom: 6 },
  inputWrap: { flexDirection: "row", alignItems: "center", backgroundColor: C.bg, borderRadius: 8, borderWidth: 1, borderColor: C.borderStrong, paddingHorizontal: 12, paddingVertical: 11 },
  input: { flex: 1, color: C.text, fontSize: 14 },

  penaltyBox: { flexDirection: "row", alignItems: "flex-start", borderRadius: 10, padding: 14, marginBottom: 18, borderWidth: 1 },
  penaltyBoxGood: { backgroundColor: C.brandDim, borderColor: C.brand + "33" },
  penaltyBoxDanger: { backgroundColor: C.dangerDim, borderColor: C.danger + "33" },

  modalBtns: { flexDirection: "row", gap: 10 },
  btnBrand: { flex: 1, backgroundColor: C.brand, borderRadius: 8, paddingVertical: 13, flexDirection: "row", justifyContent: "center", alignItems: "center" },
  btnBrandText: { color: C.bg, fontWeight: "800", fontSize: 14 },
  btnGhost: { flex: 1, backgroundColor: "transparent", borderRadius: 8, paddingVertical: 13, alignItems: "center", borderWidth: 1, borderColor: C.borderStrong },
  btnGhostText: { color: C.textMuted, fontWeight: "600", fontSize: 14 },
  btnDisabled: { opacity: 0.35 },
});