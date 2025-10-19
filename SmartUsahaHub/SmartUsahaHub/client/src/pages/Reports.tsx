import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BusinessSidebar from "@/components/BusinessSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Reports() {
  const handlePrint = () => {
    window.print();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const profitLossData = {
    period: '1 - 31 Oktober 2025',
    revenue: {
      sales: 50000000,
      other: 2000000,
      total: 52000000,
    },
    expenses: {
      materials: 20000000,
      salary: 8000000,
      operational: 5000000,
      depreciation: 1000000,
      total: 34000000,
    },
    netProfit: 18000000,
  };

  const assetData = [
    {
      name: 'Motor Vario',
      acquisitionValue: 20000000,
      depreciation: 5000000,
      bookValue: 15000000,
    },
    {
      name: 'Mesin Jahit',
      acquisitionValue: 5000000,
      depreciation: 1000000,
      bookValue: 4000000,
    },
  ];

  const totalAssets = assetData.reduce((sum, asset) => sum + asset.bookValue, 0);

  const style = {
    "--sidebar-width": "16rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <BusinessSidebar businessName="Toko Saya" businessType="UMKM" />
        
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 border-b px-6 py-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <h1 className="text-2xl font-bold" data-testid="heading-reports">Laporan Keuangan</h1>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6">
            <Tabs defaultValue="profit-loss" className="w-full">
              <TabsList>
                <TabsTrigger value="profit-loss" data-testid="tab-profit-loss">
                  Laba Rugi
                </TabsTrigger>
                <TabsTrigger value="cash-flow" data-testid="tab-cash-flow">
                  Arus Kas
                </TabsTrigger>
                <TabsTrigger value="balance-sheet" data-testid="tab-balance-sheet">
                  Neraca
                </TabsTrigger>
                <TabsTrigger value="assets" data-testid="tab-assets">
                  Laporan Aset
                </TabsTrigger>
              </TabsList>

              <TabsContent value="profit-loss" className="space-y-6 mt-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Generate Laporan Laba Rugi</CardTitle>
                      <Button variant="outline" className="gap-2 no-print" onClick={handlePrint} data-testid="button-export-profit-loss">
                        <Download className="h-4 w-4" />
                        Export PDF
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="start-date">Tanggal Mulai</Label>
                        <Input type="date" id="start-date" defaultValue="2025-10-01" data-testid="input-start-date" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="end-date">Tanggal Akhir</Label>
                        <Input type="date" id="end-date" defaultValue="2025-10-31" data-testid="input-end-date" />
                      </div>
                    </div>
                    <Button data-testid="button-generate">Generate Laporan</Button>
                  </CardContent>
                </Card>

                <Card className="font-mono">
                  <CardHeader>
                    <div className="text-center space-y-1">
                      <h2 className="text-2xl font-bold">LAPORAN LABA RUGI</h2>
                      <p className="text-sm text-muted-foreground">SmartUsaha: Toko Saya</p>
                      <p className="text-sm text-muted-foreground">Periode: {profitLossData.period}</p>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-3">
                      <h3 className="font-bold text-lg">PENDAPATAN</h3>
                      <div className="space-y-2 pl-4">
                        <div className="flex justify-between">
                          <span>Penjualan Produk</span>
                          <span data-testid="text-sales-revenue">{formatCurrency(profitLossData.revenue.sales)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Pendapatan Lain</span>
                          <span data-testid="text-other-revenue">{formatCurrency(profitLossData.revenue.other)}</span>
                        </div>
                        <div className="border-t pt-2 flex justify-between font-bold">
                          <span>TOTAL PENDAPATAN</span>
                          <span data-testid="text-total-revenue">{formatCurrency(profitLossData.revenue.total)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-bold text-lg">BEBAN</h3>
                      <div className="space-y-2 pl-4">
                        <div className="flex justify-between">
                          <span>Pembelian Bahan Baku</span>
                          <span data-testid="text-materials-expense">{formatCurrency(profitLossData.expenses.materials)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Gaji Karyawan</span>
                          <span data-testid="text-salary-expense">{formatCurrency(profitLossData.expenses.salary)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Biaya Operasional</span>
                          <span data-testid="text-operational-expense">{formatCurrency(profitLossData.expenses.operational)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Penyusutan Aset</span>
                          <span data-testid="text-depreciation-expense">{formatCurrency(profitLossData.expenses.depreciation)}</span>
                        </div>
                        <div className="border-t pt-2 flex justify-between font-bold">
                          <span>TOTAL BEBAN</span>
                          <span data-testid="text-total-expenses">{formatCurrency(profitLossData.expenses.total)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t-2 pt-4">
                      <div className="flex justify-between text-xl font-bold">
                        <span>LABA BERSIH</span>
                        <span className="text-success" data-testid="text-net-profit">
                          {formatCurrency(profitLossData.netProfit)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="cash-flow" className="mt-6">
                <Card className="p-8 text-center">
                  <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground" data-testid="text-cash-flow-placeholder">
                    Laporan Arus Kas akan ditampilkan di sini
                  </p>
                </Card>
              </TabsContent>

              <TabsContent value="balance-sheet" className="mt-6">
                <Card className="p-8 text-center">
                  <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground" data-testid="text-balance-sheet-placeholder">
                    Laporan Neraca akan ditampilkan di sini
                  </p>
                </Card>
              </TabsContent>

              <TabsContent value="assets" className="space-y-6 mt-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Laporan Aset</CardTitle>
                      <Button variant="outline" className="gap-2 no-print" onClick={handlePrint} data-testid="button-export-assets">
                        <Download className="h-4 w-4" />
                        Export PDF
                      </Button>
                    </div>
                  </CardHeader>
                </Card>

                <Card className="font-mono">
                  <CardHeader>
                    <div className="text-center space-y-1">
                      <h2 className="text-2xl font-bold">DAFTAR ASET</h2>
                      <p className="text-sm text-muted-foreground">Per: 15 Oktober 2025</p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2">Nama Aset</th>
                            <th className="text-right py-2">Nilai Beli</th>
                            <th className="text-right py-2">Penyusutan</th>
                            <th className="text-right py-2">Nilai Buku</th>
                          </tr>
                        </thead>
                        <tbody>
                          {assetData.map((asset, index) => (
                            <tr key={index} className="border-b" data-testid={`row-asset-report-${index}`}>
                              <td className="py-2">{asset.name}</td>
                              <td className="text-right">{formatCurrency(asset.acquisitionValue)}</td>
                              <td className="text-right">{formatCurrency(asset.depreciation)}</td>
                              <td className="text-right">{formatCurrency(asset.bookValue)}</td>
                            </tr>
                          ))}
                          <tr className="border-t-2 font-bold">
                            <td className="py-3" colSpan={3}>TOTAL NILAI ASET:</td>
                            <td className="text-right" data-testid="text-total-assets">{formatCurrency(totalAssets)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
