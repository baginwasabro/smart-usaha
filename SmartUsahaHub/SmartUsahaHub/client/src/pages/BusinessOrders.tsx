import { Package } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BusinessSidebar from "@/components/BusinessSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Order } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

export default function BusinessOrders() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const { data: business } = useQuery({
    queryKey: ['/api/business/me'],
    enabled: isAuthenticated,
  });

  const { data: orders = [], isLoading, isError } = useQuery<Order[]>({
    queryKey: ['/api/orders', { businessId: business?.id }],
    enabled: !!business?.id && isAuthenticated,
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => 
      apiRequest("PATCH", `/api/orders/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders', { businessId: business?.id }] });
      toast({
        title: "Status diperbarui",
        description: "Status pesanan berhasil diperbarui",
      });
    },
    onError: () => {
      toast({
        title: "Gagal memperbarui status",
        description: "Tidak dapat mengubah status pesanan. Silakan coba lagi",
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

  const handleStatusUpdate = (orderId: string, currentStatus: string) => {
    const statusFlow = {
      'pending': 'packed',
      'packed': 'shipped',
      'shipped': 'completed',
    };
    
    const newStatus = statusFlow[currentStatus as keyof typeof statusFlow];
    if (newStatus) {
      updateOrderStatusMutation.mutate({ id: orderId, status: newStatus });
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const statusBadge = {
    'pending': { label: 'Baru', className: 'bg-primary text-primary-foreground' },
    'packed': { label: 'Dikemas', className: 'bg-secondary text-secondary-foreground' },
    'shipped': { label: 'Dikirim', className: 'bg-accent text-accent-foreground' },
    'completed': { label: 'Selesai', className: 'bg-success text-success-foreground' },
    'cancelled': { label: 'Dibatalkan', className: 'bg-destructive text-destructive-foreground' },
  };

  const getOrdersByStatus = (status: string) => {
    if (status === 'all') return orders;
    return orders.filter(order => order.status === status);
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
              <h1 className="text-2xl font-bold" data-testid="heading-orders">Pesanan Masuk</h1>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Memuat pesanan...</p>
              </div>
            ) : isError ? (
              <div className="text-center py-12">
                <p className="text-destructive">Gagal memuat pesanan. Silakan coba lagi</p>
              </div>
            ) : (
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="all" data-testid="tab-all">
                    Semua ({orders.length})
                  </TabsTrigger>
                  <TabsTrigger value="pending" data-testid="tab-pending">
                    Baru ({getOrdersByStatus('pending').length})
                  </TabsTrigger>
                  <TabsTrigger value="packed" data-testid="tab-packed">
                    Dikemas ({getOrdersByStatus('packed').length})
                  </TabsTrigger>
                  <TabsTrigger value="shipped" data-testid="tab-shipped">
                    Dikirim ({getOrdersByStatus('shipped').length})
                  </TabsTrigger>
                  <TabsTrigger value="completed" data-testid="tab-completed">
                    Selesai ({getOrdersByStatus('completed').length})
                  </TabsTrigger>
                  <TabsTrigger value="cancelled" data-testid="tab-cancelled">
                    Dibatalkan ({getOrdersByStatus('cancelled').length})
                  </TabsTrigger>
                </TabsList>

                {['all', 'pending', 'packed', 'shipped', 'completed', 'cancelled'].map((status) => (
                  <TabsContent key={status} value={status} className="mt-6">
                    <Card>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>No Pesanan</TableHead>
                            <TableHead>Tanggal</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getOrdersByStatus(status).length > 0 ? (
                            getOrdersByStatus(status).map((order) => (
                              <TableRow key={order.id} data-testid={`row-order-${order.id}`}>
                                <TableCell className="font-medium">{order.id.slice(0, 8)}</TableCell>
                                <TableCell>
                                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString('id-ID') : '-'}
                                </TableCell>
                                <TableCell className="text-right font-mono">
                                  {formatCurrency(order.totalAmount)}
                                </TableCell>
                                <TableCell>
                                  <Badge className={statusBadge[order.status as keyof typeof statusBadge]?.className}>
                                    {statusBadge[order.status as keyof typeof statusBadge]?.label || order.status}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                  {order.status === 'pending' && (
                                    <Button 
                                      size="sm" 
                                      onClick={() => handleStatusUpdate(order.id, order.status)}
                                      disabled={updateOrderStatusMutation.isPending}
                                      data-testid={`button-process-${order.id}`}
                                    >
                                      Proses
                                    </Button>
                                  )}
                                  {order.status === 'packed' && (
                                    <Button 
                                      size="sm" 
                                      onClick={() => handleStatusUpdate(order.id, order.status)}
                                      disabled={updateOrderStatusMutation.isPending}
                                      data-testid={`button-ship-${order.id}`}
                                    >
                                      Kirim
                                    </Button>
                                  )}
                                  {order.status === 'shipped' && (
                                    <Button 
                                      size="sm"
                                      onClick={() => handleStatusUpdate(order.id, order.status)}
                                      disabled={updateOrderStatusMutation.isPending}
                                      data-testid={`button-complete-${order.id}`}
                                    >
                                      Selesaikan
                                    </Button>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center py-8">
                                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                                <p className="text-muted-foreground" data-testid="text-no-orders">
                                  Tidak ada pesanan
                                </p>
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </Card>
                  </TabsContent>
                ))}
              </Tabs>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
