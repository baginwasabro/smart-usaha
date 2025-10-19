import { Plus, Package as PackageIcon, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import BusinessSidebar from "@/components/BusinessSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Product, Business } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductSchema } from "@shared/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

export default function BusinessProducts() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();

  const { data: business } = useQuery<Business>({
    queryKey: ['/api/business/me'],
    enabled: isAuthenticated,
  });

  const { data: products = [], isLoading, isError } = useQuery<Product[]>({
    queryKey: ['/api/products', business?.id],
    queryFn: async () => {
      const response = await fetch(`/api/products?businessId=${business?.id}`, {
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }
      return response.json();
    },
    enabled: !!business?.id && isAuthenticated,
  });

  const form = useForm({
    resolver: zodResolver(insertProductSchema),
    defaultValues: {
      businessId: business?.id || '',
      name: '',
      description: '',
      price: 0,
      stock: 0,
      category: '',
      images: [],
      sku: '',
      weight: 0,
      status: 'active' as const,
    },
  });

  const editForm = useForm({
    resolver: zodResolver(insertProductSchema),
    defaultValues: {
      businessId: business?.id || '',
      name: '',
      description: '',
      price: 0,
      stock: 0,
      category: '',
      images: [],
      sku: '',
      weight: 0,
      status: 'active' as const,
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async (data: any) => 
      apiRequest("POST", "/api/products", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', business?.id] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: "Produk berhasil ditambahkan",
        description: "Produk Anda telah dipublikasikan di marketplace",
      });
    },
    onError: () => {
      toast({
        title: "Gagal menambahkan produk",
        description: "Tidak dapat menyimpan produk. Silakan coba lagi",
        variant: "destructive",
      });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => 
      apiRequest("PATCH", `/api/products/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', business?.id] });
      setIsEditDialogOpen(false);
      setSelectedProduct(null);
      editForm.reset();
      toast({
        title: "Produk berhasil diperbarui",
        description: "Perubahan produk telah disimpan",
      });
    },
    onError: () => {
      toast({
        title: "Gagal memperbarui produk",
        description: "Tidak dapat menyimpan perubahan. Silakan coba lagi",
        variant: "destructive",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => 
      apiRequest("DELETE", `/api/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', business?.id] });
      toast({
        title: "Produk dihapus",
        description: "Produk berhasil dihapus dari marketplace",
      });
    },
    onError: () => {
      toast({
        title: "Gagal menghapus produk",
        description: "Tidak dapat menghapus produk. Silakan coba lagi",
        variant: "destructive",
      });
    },
  });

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

  const handleSubmit = (data: any) => {
    createProductMutation.mutate({
      ...data,
      businessId: business?.id,
    });
  };

  const handleEditSubmit = (data: any) => {
    if (selectedProduct) {
      updateProductMutation.mutate({
        id: selectedProduct.id,
        data: {
          ...data,
          businessId: business?.id,
        },
      });
    }
  };

  const handleEditClick = (product: Product) => {
    setSelectedProduct(product);
    editForm.reset({
      businessId: product.businessId,
      name: product.name,
      description: product.description || '',
      price: Number(product.price),
      stock: product.stock,
      category: product.category,
      images: product.images || [],
      sku: product.sku || '',
      weight: product.weight || 0,
      status: product.status,
    });
    setIsEditDialogOpen(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const filteredProducts = products.filter(p => 
    statusFilter === "all" || p.status === statusFilter
  );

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
              <h1 className="text-2xl font-bold" data-testid="heading-products">Produk Saya</h1>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[150px]" data-testid="select-filter-status">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua</SelectItem>
                      <SelectItem value="active">Aktif</SelectItem>
                      <SelectItem value="inactive">Non-aktif</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="gap-2" data-testid="button-add-product">
                      <Plus className="h-4 w-4" />
                      Tambah Produk
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Tambah Produk Baru</DialogTitle>
                      <DialogDescription>
                        Lengkapi informasi produk untuk dipublikasikan di marketplace
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(handleSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel>Nama Produk</FormLabel>
                              <FormControl>
                                <Input placeholder="Nama produk" {...field} data-testid="input-product-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="category"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Kategori</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-product-category">
                                    <SelectValue placeholder="Pilih kategori" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="food">Makanan & Minuman</SelectItem>
                                  <SelectItem value="craft">Kerajinan Tangan</SelectItem>
                                  <SelectItem value="fashion">Fashion & Tekstil</SelectItem>
                                  <SelectItem value="agriculture">Pertanian</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="price"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Harga (Rp)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="0"
                                  {...field}
                                  data-testid="input-product-price"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="stock"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Stok</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="0"
                                  {...field}
                                  data-testid="input-product-stock"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="weight"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Berat (gram)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="0"
                                  {...field}
                                  data-testid="input-product-weight"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel>Deskripsi</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Deskripsi lengkap produk..."
                                  className="min-h-[100px]"
                                  {...field}
                                  data-testid="input-product-description"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="sku"
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel>SKU (opsional)</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="SKU produk"
                                  {...field}
                                  data-testid="input-product-sku"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Status</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-product-status">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="active">Aktif</SelectItem>
                                  <SelectItem value="inactive">Non-aktif</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="md:col-span-2 pt-4">
                          <Button 
                            type="submit" 
                            className="w-full" 
                            disabled={createProductMutation.isPending}
                            data-testid="button-save-product"
                          >
                            {createProductMutation.isPending ? 'Menyimpan...' : 'Simpan & Publish'}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>

                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Edit Produk</DialogTitle>
                      <DialogDescription>
                        Perbarui informasi produk Anda
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...editForm}>
                      <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={editForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel>Nama Produk</FormLabel>
                              <FormControl>
                                <Input placeholder="Nama produk" {...field} data-testid="input-edit-product-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={editForm.control}
                          name="category"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Kategori</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-edit-product-category">
                                    <SelectValue placeholder="Pilih kategori" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="food">Makanan & Minuman</SelectItem>
                                  <SelectItem value="craft">Kerajinan Tangan</SelectItem>
                                  <SelectItem value="fashion">Fashion & Tekstil</SelectItem>
                                  <SelectItem value="agriculture">Pertanian</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={editForm.control}
                          name="price"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Harga (Rp)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="0"
                                  {...field}
                                  data-testid="input-edit-product-price"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={editForm.control}
                          name="stock"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Stok</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="0"
                                  {...field}
                                  data-testid="input-edit-product-stock"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={editForm.control}
                          name="weight"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Berat (gram)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="0"
                                  {...field}
                                  data-testid="input-edit-product-weight"
                                />
                              </FormControl>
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
                                  placeholder="Deskripsi lengkap produk..."
                                  className="min-h-[100px]"
                                  {...field}
                                  data-testid="input-edit-product-description"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={editForm.control}
                          name="sku"
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel>SKU (opsional)</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="SKU produk"
                                  {...field}
                                  data-testid="input-edit-product-sku"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={editForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Status</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-edit-product-status">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="active">Aktif</SelectItem>
                                  <SelectItem value="inactive">Non-aktif</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="md:col-span-2 pt-4">
                          <Button 
                            type="submit" 
                            className="w-full" 
                            disabled={updateProductMutation.isPending}
                            data-testid="button-update-product"
                          >
                            {updateProductMutation.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>

              {isLoading ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Memuat produk...</p>
                </div>
              ) : isError ? (
                <div className="text-center py-8">
                  <p className="text-destructive">Gagal memuat produk. Silakan coba lagi</p>
                </div>
              ) : filteredProducts.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nama Produk</TableHead>
                      <TableHead>Harga</TableHead>
                      <TableHead>Stok</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((product) => (
                      <TableRow key={product.id} data-testid={`row-product-${product.id}`}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="font-mono">{formatCurrency(Number(product.price))}</TableCell>
                        <TableCell>
                          <span className={product.stock < 10 ? 'text-warning font-medium' : ''}>
                            {product.stock}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={product.status === 'active' ? 'default' : 'secondary'}>
                            {product.status === 'active' ? 'Aktif' : 'Non-aktif'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleEditClick(product)}
                              data-testid={`button-edit-${product.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => deleteProductMutation.mutate(product.id)}
                              disabled={deleteProductMutation.isPending}
                              data-testid={`button-delete-${product.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-12">
                  <PackageIcon className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Belum ada produk. Tambahkan produk pertama Anda!</p>
                </div>
              )}
            </Card>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
