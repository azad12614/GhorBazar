import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  DollarSign,
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckCircle,
  Clock,
  Download,
  TrendingUp,
  Calendar,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";

import { client } from "@/utils/orpc";
import { getErrorMessage } from "@/utils/error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";

export const Route = createFileRoute("/iamadmin/payouts")({
  component: PayoutsPage,
});

function getMonthRange(date: Date): { start: string; end: string } {
  const year = date.getFullYear();
  const month = date.getMonth();
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0); // last day of month
  return {
    start: start.toISOString().substring(0, 10),
    end: end.toISOString().substring(0, 10),
  };
}

function formatMonth(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function formatCurrency(amount: string | number): string {
  return `৳${Number(amount).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

type PayoutStatus = "all" | "pending" | "paid";

const PAYOUT_STATUSES = [
  "all",
  "pending",
  "paid",
] as const satisfies readonly PayoutStatus[];
function isPayoutStatus(val: string): val is PayoutStatus {
  return PAYOUT_STATUSES.some((s) => s === val);
}

// ─── Vendor detail type from API ─────────────────────────────────
type PayoutVendorSummary = {
  vendorId: string;
  vendorName: string;
  vendorEmail: string;
  businessName: string;
  grossSales: string;
  grossCommission: string;
  grossNetPayable: string;
  totalSales: string;
  commissionRate: string;
  commissionAmount: string;
  netPayout: string;
  orderCount: number;
  payoutId: string | null;
  payoutStatus: string;
  paidAt: Date | null;
  paymentReference: string | null;
  alreadyPaidTotal: string;
  alreadyPaidNet: string;
};

type PayoutDetailOrder = {
  orderId: string;
  orderNumber: string;
  orderDate: Date | string;
  deliveredAt: Date | string | null;
  items: {
    itemId: string;
    productName: string;
    quantity: number;
    unitPrice: string;
    salePrice: string | null;
    subtotal: string;
  }[];
  orderSubtotal: string;
};

type MonthlyBreakdown = {
  month: number;
  grossSales: string;
  commission: string;
  netPayable: string;
  orderCount: number;
};

function PayoutsPage() {
  const queryClient = useQueryClient();
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [statusFilter, setStatusFilter] = useState<PayoutStatus>("all");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showYearlyBreakdown, setShowYearlyBreakdown] = useState(false);

  // Vendor detail modal
  const [detailVendor, setDetailVendor] = useState<PayoutVendorSummary | null>(
    null,
  );

  // Mark as paid modal
  const [payingVendor, setPayingVendor] = useState<PayoutVendorSummary | null>(
    null,
  );
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentNotes, setPaymentNotes] = useState("");

  const { start: periodStart, end: periodEnd } = getMonthRange(selectedMonth);

  // ─── Queries ─────────────────────────────────────────────────
  const summaryQuery = useQuery({
    queryKey: [
      "admin",
      "payoutSummary",
      periodStart,
      periodEnd,
      statusFilter,
      search,
      page,
    ],
    queryFn: () =>
      client.admin.getVendorPayoutSummary({
        periodStart,
        periodEnd,
        status: statusFilter,
        search: search || undefined,
        page,
        limit: 20,
      }),
  });

  const yearlyQuery = useQuery({
    queryKey: ["admin", "yearlyPayoutOverview", selectedYear],
    queryFn: () => client.admin.getYearlyPayoutOverview({ year: selectedYear }),
  });

  const detailQuery = useQuery({
    queryKey: [
      "admin",
      "payoutDetail",
      detailVendor?.vendorId,
      periodStart,
      periodEnd,
    ],
    queryFn: () =>
      client.admin.getVendorPayoutDetail({
        vendorId: detailVendor!.vendorId,
        periodStart,
        periodEnd,
      }),
    enabled: !!detailVendor,
  });

  // ─── Mutations ───────────────────────────────────────────────
  const markPaidMutation = useMutation({
    mutationFn: async () => {
      let payoutId = payingVendor!.payoutId;

      // Auto-create payout record if it doesn't exist yet
      if (!payoutId) {
        const result = await client.admin.createVendorPayout({
          vendorId: payingVendor!.vendorId,
          periodStart,
          periodEnd,
        });
        if (!result.payout) throw new Error("Failed to create payout");
        payoutId = result.payout.id;
      }

      return client.admin.markPayoutAsPaid({
        payoutId,
        paymentReference,
        notes: paymentNotes || undefined,
      });
    },
    onSuccess: () => {
      toast.success("Payout marked as paid");
      setPayingVendor(null);
      setPaymentReference("");
      setPaymentNotes("");
      void queryClient.invalidateQueries({
        queryKey: ["admin", "payoutSummary"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["admin", "payoutDetail"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["admin", "yearlyPayoutOverview"],
      });
    },
    onError: (error: Error) => {
      toast.error(getErrorMessage(error, "marking payout as paid"));
    },
  });

  // ─── Month navigation ───────────────────────────────────────
  const prevMonth = () => {
    setSelectedMonth(
      new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() - 1, 1),
    );
    setPage(1);
  };

  const nextMonth = () => {
    const next = new Date(
      selectedMonth.getFullYear(),
      selectedMonth.getMonth() + 1,
      1,
    );
    if (next <= new Date()) {
      setSelectedMonth(next);
      setPage(1);
    }
  };

  const handleSearch = () => {
    setSearch(searchInput);
    setPage(1);
  };

  // ─── CSV Export ──────────────────────────────────────────────
  const handleExportCSV = () => {
    const vendors = summaryQuery.data?.vendors;
    if (!vendors || vendors.length === 0) {
      toast.error("No data to export");
      return;
    }

    const headers = [
      "Vendor Name",
      "Business Name",
      "Email",
      "Gross Sales (BDT)",
      "Commission (BDT)",
      "Net Payable (BDT)",
      "Already Paid (BDT)",
      "Remaining (BDT)",
      "Orders",
      "Status",
      "Paid At",
      "Payment Reference",
    ];

    const rows = vendors.map((v: PayoutVendorSummary) => [
      v.vendorName,
      v.businessName,
      v.vendorEmail,
      v.grossSales,
      v.grossCommission,
      v.grossNetPayable,
      v.alreadyPaidNet,
      v.netPayout,
      v.orderCount,
      v.payoutStatus,
      v.paidAt ? new Date(v.paidAt).toLocaleDateString() : "",
      v.paymentReference || "",
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payouts_${periodStart}_${periodEnd}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  // ─── Overview from server ─────────────────────────────────────
  const overview = summaryQuery.data?.overview;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Vendor Payouts</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage vendor commissions and payouts
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleExportCSV}
          disabled={!summaryQuery.data?.vendors.length}
        >
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* ─── Yearly Overview ──────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Yearly Overview</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedYear(selectedYear - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium min-w-12 text-center">
                {selectedYear}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedYear(selectedYear + 1)}
                disabled={selectedYear >= new Date().getFullYear()}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {yearlyQuery.isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : yearlyQuery.data ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs text-muted-foreground uppercase font-medium">
                    Gross Sales
                  </p>
                  <p className="text-xl font-bold text-foreground mt-1">
                    {formatCurrency(yearlyQuery.data.grossSales)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {yearlyQuery.data.totalOrders} orders
                  </p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs text-muted-foreground uppercase font-medium">
                    Commission (5%)
                  </p>
                  <p className="text-xl font-bold text-primary mt-1">
                    {formatCurrency(yearlyQuery.data.totalCommission)}
                  </p>
                </div>
                <div className="bg-primary/5 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground uppercase font-medium">
                    Total Paid
                  </p>
                  <p className="text-xl font-bold text-primary mt-1">
                    {formatCurrency(yearlyQuery.data.totalPaid)}
                  </p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs text-muted-foreground uppercase font-medium">
                    Pending
                  </p>
                  <p className="text-xl font-bold text-foreground mt-1">
                    {formatCurrency(yearlyQuery.data.totalPending)}
                  </p>
                </div>
              </div>

              {/* Monthly breakdown toggle */}
              <Button
                variant="ghost"
                size="sm"
                className="mt-3 text-muted-foreground"
                onClick={() => setShowYearlyBreakdown(!showYearlyBreakdown)}
              >
                <Calendar className="h-4 w-4 mr-1" />
                Monthly Breakdown
                {showYearlyBreakdown ? (
                  <ChevronUp className="h-4 w-4 ml-1" />
                ) : (
                  <ChevronDown className="h-4 w-4 ml-1" />
                )}
              </Button>

              {showYearlyBreakdown && (
                <div className="mt-3 overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Month</TableHead>
                        <TableHead className="text-right">
                          Gross Sales
                        </TableHead>
                        <TableHead className="text-right">Commission</TableHead>
                        <TableHead className="text-right">
                          Net Payable
                        </TableHead>
                        <TableHead className="text-center">Orders</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {yearlyQuery.data.monthlyBreakdown.map(
                        (m: MonthlyBreakdown) => {
                          const hasData = parseFloat(m.grossSales) > 0;
                          return (
                            <TableRow
                              key={m.month}
                              className={
                                !hasData ? "text-muted-foreground/50" : ""
                              }
                            >
                              <TableCell className="font-medium">
                                {MONTH_NAMES[m.month - 1]}
                              </TableCell>
                              <TableCell className="text-right">
                                {hasData ? formatCurrency(m.grossSales) : "—"}
                              </TableCell>
                              <TableCell className="text-right">
                                {hasData ? formatCurrency(m.commission) : "—"}
                              </TableCell>
                              <TableCell className="text-right">
                                {hasData ? formatCurrency(m.netPayable) : "—"}
                              </TableCell>
                              <TableCell className="text-center">
                                {hasData ? m.orderCount : "—"}
                              </TableCell>
                            </TableRow>
                          );
                        },
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No data available</p>
          )}
        </CardContent>
      </Card>

      {/* Month selector + filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {/* Month navigation */}
        <div className="flex items-center gap-1 border rounded-md px-2 py-1.5 shrink-0">
          <Button variant="ghost" size="sm" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium min-w-35 text-center">
            {formatMonth(selectedMonth)}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={nextMonth}
            disabled={
              new Date(
                selectedMonth.getFullYear(),
                selectedMonth.getMonth() + 1,
                1,
              ) > new Date()
            }
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Search */}
        <div className="flex gap-2 flex-1 max-w-md">
          <Input
            placeholder="Search vendors..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Button variant="outline" onClick={handleSearch}>
            <Search className="h-4 w-4" />
          </Button>
        </div>

        {/* Status filter */}
        <Select
          className="w-37.5"
          value={statusFilter}
          onChange={(e) => {
            if (isPayoutStatus(e.target.value)) setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
        </Select>
      </div>

      {/* Monthly Summary cards (from server overview) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase font-medium">
              Gross Sales
            </p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {summaryQuery.isLoading ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                formatCurrency(overview?.grossSales || 0)
              )}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase font-medium">
              Commission (5%)
            </p>
            <p className="text-2xl font-bold text-primary mt-1">
              {summaryQuery.isLoading ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                formatCurrency(overview?.totalCommission || 0)
              )}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase font-medium">
              Total Paid
            </p>
            <p className="text-2xl font-bold text-primary mt-1">
              {summaryQuery.isLoading ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                formatCurrency(overview?.totalPaid || 0)
              )}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase font-medium">
              Pending Payout
            </p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {summaryQuery.isLoading ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                formatCurrency(overview?.totalPending || 0)
              )}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase font-medium">
              Vendors
            </p>
            <div className="flex gap-3 mt-1">
              <span className="text-sm">
                <span className="font-bold text-foreground">
                  {overview?.pendingVendorCount || 0}
                </span>{" "}
                Pending
              </span>
              <span className="text-sm">
                <span className="font-bold text-primary">
                  {overview?.paidVendorCount || 0}
                </span>{" "}
                Paid
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vendors Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Vendor Payout Summary</CardTitle>
          <CardDescription>
            {formatMonth(selectedMonth)} — Only delivered orders are included
          </CardDescription>
        </CardHeader>
        <CardContent>
          {summaryQuery.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : summaryQuery.data?.vendors.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <DollarSign className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
              <p className="text-lg font-medium">No payout data</p>
              <p className="text-sm">
                No delivered orders found for this period
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vendor</TableHead>
                      <TableHead className="text-right">Gross Sales</TableHead>
                      <TableHead className="text-right">Commission</TableHead>
                      <TableHead className="text-right">Paid</TableHead>
                      <TableHead className="text-right">Remaining</TableHead>
                      <TableHead className="text-center">Orders</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summaryQuery.data?.vendors.map(
                      (vendor: PayoutVendorSummary) => (
                        <TableRow key={vendor.vendorId}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm">
                                {vendor.businessName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {vendor.vendorName} · {vendor.vendorEmail}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(vendor.grossSales)}
                          </TableCell>
                          <TableCell className="text-right text-sm text-muted-foreground">
                            {formatCurrency(vendor.grossCommission)}
                          </TableCell>
                          <TableCell className="text-right text-sm text-primary">
                            {parseFloat(vendor.alreadyPaidNet) > 0
                              ? formatCurrency(vendor.alreadyPaidNet)
                              : "—"}
                          </TableCell>
                          <TableCell className="text-right font-bold">
                            {parseFloat(vendor.netPayout) > 0
                              ? formatCurrency(vendor.netPayout)
                              : "—"}
                          </TableCell>
                          <TableCell className="text-center text-sm">
                            {vendor.orderCount}
                          </TableCell>
                          <TableCell className="text-center">
                            {vendor.payoutStatus === "paid" ? (
                              <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Paid
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="text-foreground border-border"
                              >
                                <Clock className="h-3 w-3 mr-1" />
                                Pending
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDetailVendor(vendor)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {vendor.payoutStatus !== "paid" &&
                                parseFloat(vendor.totalSales) > 0 && (
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      setPayingVendor(vendor);
                                      setPaymentReference("");
                                      setPaymentNotes("");
                                    }}
                                  >
                                    Mark Paid
                                  </Button>
                                )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ),
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {summaryQuery.data &&
                summaryQuery.data.pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-sm text-muted-foreground">
                      Page {summaryQuery.data.pagination.currentPage} of{" "}
                      {summaryQuery.data.pagination.totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage(page - 1)}
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={
                          page >= summaryQuery.data.pagination.totalPages
                        }
                        onClick={() => setPage(page + 1)}
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                )}
            </>
          )}
        </CardContent>
      </Card>

      {/* ─── Vendor Detail Dialog ─────────────────────────────────── */}
      <Dialog open={!!detailVendor} onOpenChange={() => setDetailVendor(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Payout Detail — {detailVendor?.businessName}
            </DialogTitle>
          </DialogHeader>

          {detailQuery.isLoading ? (
            <div className="space-y-3 px-6 py-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : detailQuery.data ? (
            <div className="space-y-4 px-6 py-5">
              {/* Vendor info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Vendor</p>
                  <p className="font-medium">{detailQuery.data.vendor.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {detailQuery.data.vendor.email}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Business</p>
                  <p className="font-medium">
                    {detailQuery.data.vendor.businessName}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {detailQuery.data.vendor.contactPhone}
                  </p>
                </div>
              </div>

              {/* Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">Total Sales</p>
                  <p className="text-lg font-bold">
                    {formatCurrency(detailQuery.data.summary.totalSales)}
                  </p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">
                    Commission ({detailQuery.data.summary.commissionRate}%)
                  </p>
                  <p className="text-lg font-bold text-destructive">
                    -{formatCurrency(detailQuery.data.summary.commissionAmount)}
                  </p>
                </div>
                <div className="bg-primary/5 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">Net Payout</p>
                  <p className="text-lg font-bold text-primary">
                    {formatCurrency(detailQuery.data.summary.netPayout)}
                  </p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">Orders</p>
                  <p className="text-lg font-bold">
                    {detailQuery.data.summary.orderCount}
                  </p>
                </div>
              </div>

              {/* Order breakdown */}
              {detailQuery.data.orders.length > 0 && (
                <div>
                  <h4 className="font-medium text-sm mb-2">Order Breakdown</h4>
                  <div className="space-y-3 max-h-75 overflow-y-auto">
                    {detailQuery.data.orders.map((order: PayoutDetailOrder) => (
                      <div
                        key={order.orderId}
                        className="border rounded-lg p-3"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <Link
                              to="/iamadmin/orders/$orderId"
                              params={{ orderId: order.orderId }}
                              className="text-sm font-medium text-primary hover:underline"
                            >
                              {order.orderNumber}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              Delivered:{" "}
                              {order.deliveredAt
                                ? new Date(
                                    order.deliveredAt,
                                  ).toLocaleDateString()
                                : "N/A"}
                            </p>
                          </div>
                          <p className="font-bold text-sm">
                            {formatCurrency(order.orderSubtotal)}
                          </p>
                        </div>
                        <div className="space-y-1">
                          {order.items.map(
                            (item: PayoutDetailOrder["items"][number]) => (
                              <div
                                key={item.itemId}
                                className="flex justify-between text-xs text-muted-foreground"
                              >
                                <span>
                                  {item.productName} × {item.quantity}
                                </span>
                                <span>{formatCurrency(item.subtotal)}</span>
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Existing payout info */}
              {detailQuery.data.payout && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium text-primary">
                      Payout{" "}
                      {detailQuery.data.payout.status === "paid"
                        ? "Paid"
                        : "Created (Pending)"}
                    </span>
                  </div>
                  {detailQuery.data.payout.paidAt && (
                    <p className="text-xs text-primary">
                      Paid on:{" "}
                      {new Date(
                        detailQuery.data.payout.paidAt,
                      ).toLocaleDateString()}
                    </p>
                  )}
                  {detailQuery.data.payout.paymentReference && (
                    <p className="text-xs text-primary">
                      Ref: {detailQuery.data.payout.paymentReference}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground px-6 py-5">
              No data available
            </p>
          )}
        </DialogContent>
      </Dialog>

      {/* ─── Mark as Paid Dialog ──────────────────────────────────── */}
      <Dialog open={!!payingVendor} onOpenChange={() => setPayingVendor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark Payout as Paid</DialogTitle>
          </DialogHeader>
          {payingVendor && (
            <div className="space-y-4 px-6 py-5">
              <div className="bg-muted rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Vendor</span>
                  <span className="font-medium">
                    {payingVendor.businessName}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Period</span>
                  <span>{formatMonth(selectedMonth)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Unpaid Sales</span>
                  <span>{formatCurrency(payingVendor.totalSales)}</span>
                </div>
                <div className="flex justify-between text-sm text-destructive">
                  <span>Commission (5%)</span>
                  <span>-{formatCurrency(payingVendor.commissionAmount)}</span>
                </div>
                <hr />
                <div className="flex justify-between text-base font-bold">
                  <span>Net Payout</span>
                  <span className="text-primary">
                    {formatCurrency(payingVendor.netPayout)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentRef">Payment Reference *</Label>
                <Input
                  id="paymentRef"
                  placeholder="e.g., Bank txn ID, check number, bKash ref..."
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentNotes">Notes (optional)</Label>
                <Textarea
                  id="paymentNotes"
                  placeholder="Additional notes about this payment..."
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayingVendor(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => markPaidMutation.mutate()}
              disabled={!paymentReference.trim() || markPaidMutation.isPending}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              {markPaidMutation.isPending ? "Processing..." : "Confirm Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
