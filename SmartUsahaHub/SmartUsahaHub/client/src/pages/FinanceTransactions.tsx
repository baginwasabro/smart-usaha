import { Plus, Download, Filter, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import BusinessSidebar from "@/components/BusinessSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { Transaction, Business } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTransactionSchema } from "@shared/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

export default function FinanceTransactions() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('income');
  const { toast } = useToast();

  const { data: business } = useQuery<Business>({
    queryKey: ['/api/business/me'],
    enabled: isAuthenticated,
  });

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ['/api/transactions', business?.id],
    queryFn: async () => {
      const response = await fetch(`/api/transactions?businessId=${business?.id}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch transactions');
      return response.json();
    },
    enabled: !!business?.id && isAuthenticated,
  });

  const form = useForm({
    resolver: zodResolver(insertTransactionSchema),
    defaultValues: {
      businessId: business?.id || '',
      type: 'income' as const,
      categoryId: '',
      description: '',
      amount: 0,
      date: new Date(),
      account: 'cash' as const,
      receiptUrl: '',
    },
  });

  const editForm = useForm({
    resolver: zodResolver(insertTransactionSchema),
    defaultValues: {
      businessId: business?.id || '',
      type: 'income' as const,
      categoryId: '',
      description: '',
      amount: 0,
      date: new Date(),
      account: 'cash' as const,
      receiptUrl: '',
    },
  });

  const createTransactionMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("POST", "/api/transactions", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/transactions', business?.id] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: "Transaksi berhasil ditambahkan",
        description: "Data transaksi telah tersimpan",
      });
    },
    onError: () => {
      toast({
        title: "Gagal menambahkan transaksi",
        description: "Silakan coba lagi",
        variant: "destructive",
      });
    },
  });

  const updateTransactionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/transactions/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/transactions', business?.id] });
      setIsEditDialogOpen(false);
      setSelectedTransaction(null);
      editForm.reset();
      toast({
        title: "Transaksi berhasil diperbarui",
        description: "Perubahan transaksi telah disimpan",
      });
    },
    onError: () => {
      toast({
        title: "Gagal memperbarui transaksi",
        description: "Tidak dapat menyimpan perubahan. Silakan coba lagi",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: any) => {
    createTransactionMutation.mutate({
      ...data,
      businessId: business?.id,
      type: transactionType,
    });
  };

  const handleEditSubmit = (data: any) => {
    if (selectedTransaction) {
      updateTransactionMutation.mutate({
        id: selectedTransaction.id,
        data: {
          ...data,
          businessId: business?.id,
        },
      });
    }
  };

  const handleEditClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    editForm.reset({
      businessId: transaction.businessId,
      type: transaction.type,
      categoryId: transaction.categoryId || '',
      description: transaction.description,
      amount: Number(transaction.amount),
      date: new Date(transaction.date),
      account: transaction.account,
      receiptUrl: transaction.receiptUrl || '',
    });
    setIsEditDialogOpen(true);
  };

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = "/login";
    }
  }, [isAuthenticated, authLoading]);

  if (authLoading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-muted-foreground">Memuat...</p>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpense;

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast({
        title: "Tidak ada data",
        description: "Tidak ada transaksi untuk diekspor",
        variant: "destructive",
      });
      return;
    }

    const headers = ["Tanggal", "Tipe", "Kategori", "Deskripsi", "Jumlah", "Akun"];
    const csvData = transactions.map(t => [
      new Date(t.date).toLocaleDateString('id-ID'),
      t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      t.categoryId || '-',
      t.description,
      formatCurrency(Number(t.amount)),
      t.account === 'cash' ? 'Kas' : 'Bank'
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `transaksi-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export berhasil",
      description: "Data transaksi telah diunduh",
    });
  };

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
              <h1 className="text-2xl font-bold" data-testid="heading-transactions">Transaksi Keuangan</h1>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="hover-elevate transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
                  <TrendingUp className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-success" data-testid="stat-income">
                    {formatCurrency(totalIncome)}
                  </div>
                </CardContent>
              </Card>

              <Card className="hover-elevate transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
                  <TrendingDown className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-destructive" data-testid="stat-expense">
                    {formatCurrency(totalExpense)}
                  </div>
                </CardContent>
              </Card>

              <Card className="hover-elevate transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Saldo</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold font-mono ${balance >= 0 ? 'text-success' : 'text-destructive'}`} data-testid="stat-balance">
                    {formatCurrency(balance)}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <CardTitle>Daftar Transaksi</CardTitle>
                  <div className="flex items-center gap-2">
                    <Select defaultValue="all">
                      <SelectTrigger className="w-[150px]" data-testid="select-filter-type">
                        <SelectValue placeholder="Tipe" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua</SelectItem>
                        <SelectItem value="income">Pemasukan</SelectItem>
                        <SelectItem value="expense">Pengeluaran</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button variant="outline" className="gap-2" onClick={handleExportCSV} data-testid="button-export">
                      <Download className="h-4 w-4" />
                      Export CSV
                    </Button>

                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="gap-2" data-testid="button-add-transaction">
                          <Plus className="h-4 w-4" />
                          Tambah Transaksi
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Tambah Transaksi</DialogTitle>
                          <DialogDescription>
                            Tambahkan transaksi pemasukan atau pengeluaran
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="type">Tipe Transaksi</Label>
                            <Select value={transactionType} onValueChange={(v) => setTransactionType(v as 'income' | 'expense')}>
                              <SelectTrigger data-testid="select-transaction-type">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="income">Pemasukan</SelectItem>
                                <SelectItem value="expense">Pengeluaran</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="date">Tanggal</Label>
                            <Input type="date" id="date" data-testid="input-transaction-date" />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="category">Kategori</Label>
                            <Select>
                              <SelectTrigger data-testid="select-category">
                                <SelectValue placeholder="Pilih kategori" />
                              </SelectTrigger>
                              <SelectContent>
                                {transactionType === 'income' ? (
                                  <>
                                    <SelectItem value="sales">Penjualan Produk</SelectItem>
                                    <SelectItem value="other">Pendapatan Lain</SelectItem>
                                  </>
                                ) : (
                                  <>
                                    <SelectItem value="purchase">Pembelian Bahan Baku</SelectItem>
                                    <SelectItem value="salary">Gaji</SelectItem>
                                    <SelectItem value="operational">Operasional</SelectItem>
                                  </>
                                )}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="amount">Jumlah (Rp)</Label>
                            <Input 
                              type="number" 
                              id="amount" 
                              placeholder="0"
                              data-testid="input-amount"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="account">Akun</Label>
                            <Select>
                              <SelectTrigger data-testid="select-account">
                                <SelectValue placeholder="Pilih akun" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="cash">Kas</SelectItem>
                                <SelectItem value="bank">Bank</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="description">Deskripsi</Label>
                            <Textarea 
                              id="description" 
                              placeholder="Keterangan transaksi..."
                              data-testid="input-description"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <Button 
                              className="w-full" 
                              onClick={() => {
                                const formData = {
                                  type: transactionType,
                                  description: (document.getElementById('description') as HTMLTextAreaElement)?.value || '',
                                  amount: Number((document.getElementById('amount') as HTMLInputElement)?.value || 0),
                                  date: new Date((document.getElementById('date') as HTMLInputElement)?.value || new Date()),
                                  account: 'cash' as const,
                                  businessId: business?.id,
                                };
                                handleSubmit(formData);
                              }}
                              disabled={createTransactionMutation.isPending}
                              data-testid="button-save-transaction"
                            >
                              {createTransactionMutation.isPending ? "Menyimpan..." : "Simpan Transaksi"}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Edit Transaksi</DialogTitle>
                          <DialogDescription>
                            Perbarui informasi transaksi
                          </DialogDescription>
                        </DialogHeader>
                        <Form {...editForm}>
                          <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="type"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Tipe Transaksi</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-edit-transaction-type">
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="income">Pemasukan</SelectItem>
                                      <SelectItem value="expense">Pengeluaran</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="date"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Tanggal</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="date" 
                                      {...field}
                                      value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : ''}
                                      onChange={(e) => field.onChange(new Date(e.target.value))}
                                      data-testid="input-edit-transaction-date" 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="categoryId"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Kategori</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value || ''}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-edit-category">
                                        <SelectValue placeholder="Pilih kategori" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      {editForm.watch('type') === 'income' ? (
                                        <>
                                          <SelectItem value="sales">Penjualan Produk</SelectItem>
                                          <SelectItem value="other">Pendapatan Lain</SelectItem>
                                        </>
                                      ) : (
                                        <>
                                          <SelectItem value="purchase">Pembelian Bahan Baku</SelectItem>
                                          <SelectItem value="salary">Gaji</SelectItem>
                                          <SelectItem value="operational">Operasional</SelectItem>
                                        </>
                                      )}
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="amount"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Jumlah (Rp)</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      placeholder="0"
                                      {...field}
                                      data-testid="input-edit-transaction-amount"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="account"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Akun</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-edit-account">
                                        <SelectValue placeholder="Pilih akun" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="cash">Kas</SelectItem>
                                      <SelectItem value="bank">Bank</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="description"
                              render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                  <FormLabel>Deskripsi</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      placeholder="Keterangan transaksi..."
                                      {...field}
                                      data-testid="input-edit-description"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <div className="md:col-span-2">
                              <Button 
                                type="submit"
                                className="w-full" 
                                disabled={updateTransactionMutation.isPending}
                                data-testid="button-update-transaction"
                              >
                                {updateTransactionMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
                              </Button>
                            </div>
                          </form>
                        </Form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Deskripsi</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead>Akun</TableHead>
                      <TableHead className="text-right">Jumlah</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((transaction) => (
                      <TableRow key={transaction.id} data-testid={`row-transaction-${transaction.id}`}>
                        <TableCell>{new Date(transaction.date).toLocaleDateString('id-ID')}</TableCell>
                        <TableCell>{transaction.description}</TableCell>
                        <TableCell>{transaction.categoryId || 'Umum'}</TableCell>
                        <TableCell>{transaction.account === 'cash' ? 'Kas' : 'Bank'}</TableCell>
                        <TableCell className="text-right">
                          <span className={`font-mono ${transaction.type === 'income' ? 'text-success' : 'text-destructive'}`}>
                            {transaction.type === 'income' ? '+' : '-'} {formatCurrency(Number(transaction.amount))}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleEditClick(transaction)}
                            data-testid={`button-edit-${transaction.id}`}
                          >
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
