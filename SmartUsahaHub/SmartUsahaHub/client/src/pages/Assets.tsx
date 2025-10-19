import { Plus, Download, Building2, Edit } from "lucide-react";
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
import type { Asset, Business } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAssetSchema } from "@shared/schema";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const assetFormSchema = insertAssetSchema.extend({
  acquisitionValue: z.coerce.number().min(0, "Nilai harus lebih dari 0"),
  economicLife: z.coerce.number().int().min(1, "Umur ekonomis minimal 1 tahun"),
});

export default function Assets() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const { toast } = useToast();

  const { data: business } = useQuery<Business>({
    queryKey: ['/api/business/me'],
    enabled: isAuthenticated,
  });

  const { data: assets = [] } = useQuery<Asset[]>({
    queryKey: ['/api/assets', business?.id],
    queryFn: async () => {
      const response = await fetch(`/api/assets?businessId=${business?.id}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch assets');
      return response.json();
    },
    enabled: !!business?.id && isAuthenticated,
  });

  const form = useForm({
    resolver: zodResolver(assetFormSchema),
    defaultValues: {
      businessId: business?.id || '',
      name: '',
      categoryId: null,
      acquisitionDate: new Date(),
      acquisitionValue: 0,
      condition: 'good' as const,
      economicLife: 5,
      location: '',
      notes: '',
      imageUrl: null,
    },
  });

  const editForm = useForm({
    resolver: zodResolver(assetFormSchema),
    defaultValues: {
      businessId: business?.id || '',
      name: '',
      categoryId: null,
      acquisitionDate: new Date(),
      acquisitionValue: 0,
      condition: 'good' as const,
      economicLife: 5,
      location: '',
      notes: '',
      imageUrl: null,
    },
  });

  const createAssetMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("POST", "/api/assets", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets', business?.id] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: "Aset berhasil ditambahkan",
        description: "Data aset telah tersimpan",
      });
    },
    onError: () => {
      toast({
        title: "Gagal menambahkan aset",
        description: "Silakan coba lagi",
        variant: "destructive",
      });
    },
  });

  const updateAssetMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/assets/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets', business?.id] });
      setIsEditDialogOpen(false);
      setSelectedAsset(null);
      editForm.reset();
      toast({
        title: "Aset berhasil diperbarui",
        description: "Perubahan aset telah disimpan",
      });
    },
    onError: () => {
      toast({
        title: "Gagal memperbarui aset",
        description: "Tidak dapat menyimpan perubahan. Silakan coba lagi",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: any) => {
    createAssetMutation.mutate({
      ...data,
      businessId: business?.id,
      categoryId: null,
    });
  };

  const handleEditSubmit = (data: any) => {
    if (selectedAsset) {
      updateAssetMutation.mutate({
        id: selectedAsset.id,
        data: {
          ...data,
          businessId: business?.id,
        },
      });
    }
  };

  const handleEditClick = (asset: Asset) => {
    setSelectedAsset(asset);
    editForm.reset({
      businessId: asset.businessId,
      name: asset.name,
      categoryId: asset.categoryId,
      acquisitionDate: new Date(asset.acquisitionDate),
      acquisitionValue: Number(asset.acquisitionValue),
      condition: asset.condition,
      economicLife: asset.economicLife,
      location: asset.location || '',
      notes: asset.notes || '',
      imageUrl: asset.imageUrl,
    });
    setIsEditDialogOpen(true);
  };

  const handleExportCSV = () => {
    if (assets.length === 0) {
      toast({
        title: "Tidak ada data",
        description: "Tidak ada aset untuk diekspor",
        variant: "destructive",
      });
      return;
    }

    const formatCurrency = (value: number) => {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
      }).format(value);
    };

    const headers = ["Nama Aset", "Tanggal Akuisisi", "Nilai Akuisisi", "Kondisi", "Umur Ekonomis", "Lokasi", "Catatan"];
    const csvData = assets.map(a => [
      a.name,
      new Date(a.acquisitionDate).toLocaleDateString('id-ID'),
      formatCurrency(Number(a.acquisitionValue)),
      a.condition === 'good' ? 'Baik' : a.condition === 'fair' ? 'Cukup' : 'Buruk',
      a.economicLife.toString() + ' tahun',
      a.location || '-',
      a.notes || '-'
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `aset-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export berhasil",
      description: "Data aset telah diunduh",
    });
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

  const formatCurrency = (value: number | string) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(numValue);
  };

  const calculateCurrentValue = (acquisitionValue: number | string, acquisitionDate: Date | string, economicLife: number) => {
    const acqValue = typeof acquisitionValue === 'string' ? parseFloat(acquisitionValue) : acquisitionValue;
    const acqDate = new Date(acquisitionDate);
    const yearsElapsed = (new Date().getTime() - acqDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
    const depreciation = (acqValue / economicLife) * yearsElapsed;
    return Math.max(0, acqValue - depreciation);
  };

  const totalAssetValue = assets.reduce((sum, asset) => {
    const currentValue = calculateCurrentValue(asset.acquisitionValue, asset.acquisitionDate, asset.economicLife);
    return sum + currentValue;
  }, 0);

  const totalAcquisitionValue = assets.reduce((sum, asset) => {
    const acqValue = typeof asset.acquisitionValue === 'string' ? parseFloat(asset.acquisitionValue) : asset.acquisitionValue;
    return sum + acqValue;
  }, 0);

  const totalDepreciation = totalAcquisitionValue - totalAssetValue;

  const conditionBadge = {
    'new': 'bg-success text-success-foreground',
    'good': 'bg-primary text-primary-foreground',
    'used': 'bg-secondary text-secondary-foreground',
    'damaged': 'bg-destructive text-destructive-foreground',
  };

  const conditionLabel = {
    'new': 'Baru',
    'good': 'Baik',
    'used': 'Bekas',
    'damaged': 'Rusak',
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
              <h1 className="text-2xl font-bold" data-testid="heading-assets">Manajemen Aset</h1>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="hover-elevate transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Nilai Aset</CardTitle>
                  <Building2 className="h-4 w-4 text-chart-1" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono" data-testid="stat-asset-value">
                    {formatCurrency(totalAssetValue)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {assets.length} aset terdaftar
                  </p>
                </CardContent>
              </Card>

              <Card className="hover-elevate transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Nilai Perolehan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono" data-testid="stat-acquisition">
                    {formatCurrency(totalAcquisitionValue)}
                  </div>
                </CardContent>
              </Card>

              <Card className="hover-elevate transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Penyusutan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-destructive" data-testid="stat-depreciation">
                    {formatCurrency(totalDepreciation)}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <CardTitle>Daftar Aset</CardTitle>
                  <div className="flex items-center gap-2">
                    <Select defaultValue="all">
                      <SelectTrigger className="w-[150px]" data-testid="select-filter-category">
                        <SelectValue placeholder="Kategori" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua</SelectItem>
                        <SelectItem value="vehicle">Kendaraan</SelectItem>
                        <SelectItem value="equipment">Peralatan</SelectItem>
                        <SelectItem value="building">Bangunan</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button variant="outline" className="gap-2" onClick={handleExportCSV} data-testid="button-export">
                      <Download className="h-4 w-4" />
                      Export CSV
                    </Button>

                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="gap-2" data-testid="button-add-asset">
                          <Plus className="h-4 w-4" />
                          Tambah Aset
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Tambah Aset</DialogTitle>
                          <DialogDescription>
                            Daftarkan aset baru untuk bisnis Anda
                          </DialogDescription>
                        </DialogHeader>
                        <Form {...form}>
                          <form onSubmit={form.handleSubmit(handleSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="name"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Nama Aset</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Nama aset" data-testid="input-asset-name" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="condition"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Kategori</FormLabel>
                                  <Select defaultValue="vehicle">
                                    <SelectTrigger data-testid="select-asset-category">
                                      <SelectValue placeholder="Pilih kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="vehicle">Kendaraan</SelectItem>
                                      <SelectItem value="machine">Mesin</SelectItem>
                                      <SelectItem value="equipment">Peralatan</SelectItem>
                                      <SelectItem value="building">Bangunan</SelectItem>
                                      <SelectItem value="land">Tanah</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="acquisitionDate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Tanggal Perolehan</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="date" 
                                      data-testid="input-acquisition-date"
                                      value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : ''}
                                      onChange={(e) => field.onChange(new Date(e.target.value))}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="acquisitionValue"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Nilai Perolehan (Rp)</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      placeholder="0"
                                      data-testid="input-acquisition-value"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="condition"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Kondisi</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-condition">
                                        <SelectValue placeholder="Pilih kondisi" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="new">Baru</SelectItem>
                                      <SelectItem value="used">Bekas</SelectItem>
                                      <SelectItem value="good">Baik</SelectItem>
                                      <SelectItem value="damaged">Rusak</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="economicLife"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Umur Ekonomis (tahun)</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      placeholder="5"
                                      data-testid="input-economic-life"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="location"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Lokasi</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="Lokasi aset"
                                      data-testid="input-location"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="notes"
                              render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                  <FormLabel>Keterangan</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      placeholder="Catatan tambahan..."
                                      data-testid="input-notes"
                                      {...field}
                                      value={field.value || ''}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <div className="md:col-span-2">
                              <Button type="submit" className="w-full" data-testid="button-save-asset" disabled={createAssetMutation.isPending}>
                                {createAssetMutation.isPending ? "Menyimpan..." : "Simpan Aset"}
                              </Button>
                            </div>
                          </form>
                        </Form>
                      </DialogContent>
                    </Dialog>

                    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Edit Aset</DialogTitle>
                          <DialogDescription>
                            Perbarui informasi aset Anda
                          </DialogDescription>
                        </DialogHeader>
                        <Form {...editForm}>
                          <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="name"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Nama Aset</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Nama aset" data-testid="input-edit-asset-name" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="condition"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Kategori</FormLabel>
                                  <Select defaultValue="vehicle">
                                    <SelectTrigger data-testid="select-edit-asset-category">
                                      <SelectValue placeholder="Pilih kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="vehicle">Kendaraan</SelectItem>
                                      <SelectItem value="machine">Mesin</SelectItem>
                                      <SelectItem value="equipment">Peralatan</SelectItem>
                                      <SelectItem value="building">Bangunan</SelectItem>
                                      <SelectItem value="land">Tanah</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="acquisitionDate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Tanggal Perolehan</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="date" 
                                      data-testid="input-edit-acquisition-date"
                                      value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : ''}
                                      onChange={(e) => field.onChange(new Date(e.target.value))}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="acquisitionValue"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Nilai Perolehan (Rp)</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      placeholder="0"
                                      data-testid="input-edit-acquisition-value"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="condition"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Kondisi</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-edit-condition">
                                        <SelectValue placeholder="Pilih kondisi" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="new">Baru</SelectItem>
                                      <SelectItem value="used">Bekas</SelectItem>
                                      <SelectItem value="good">Baik</SelectItem>
                                      <SelectItem value="damaged">Rusak</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="economicLife"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Umur Ekonomis (tahun)</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      placeholder="5"
                                      data-testid="input-edit-economic-life"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="location"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Lokasi</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="Lokasi aset"
                                      data-testid="input-edit-location"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={editForm.control}
                              name="notes"
                              render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                  <FormLabel>Keterangan</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      placeholder="Catatan tambahan..."
                                      data-testid="input-edit-notes"
                                      {...field}
                                      value={field.value || ''}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <div className="md:col-span-2">
                              <Button type="submit" className="w-full" data-testid="button-update-asset" disabled={updateAssetMutation.isPending}>
                                {updateAssetMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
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
                      <TableHead>Nama Aset</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead className="text-right">Nilai Beli</TableHead>
                      <TableHead className="text-right">Nilai Saat Ini</TableHead>
                      <TableHead>Kondisi</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assets.map((asset) => {
                      const currentValue = calculateCurrentValue(asset.acquisitionValue, asset.acquisitionDate, asset.economicLife);
                      return (
                        <TableRow key={asset.id} data-testid={`row-asset-${asset.id}`}>
                          <TableCell className="font-medium">{asset.name}</TableCell>
                          <TableCell>-</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(asset.acquisitionValue)}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(currentValue)}
                          </TableCell>
                          <TableCell>
                            <Badge className={conditionBadge[asset.condition as keyof typeof conditionBadge]}>
                              {conditionLabel[asset.condition as keyof typeof conditionLabel]}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              data-testid={`button-edit-${asset.id}`}
                              onClick={() => handleEditClick(asset)}
                            >
                              Edit
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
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
