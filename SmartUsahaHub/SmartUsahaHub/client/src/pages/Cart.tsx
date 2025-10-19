import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import PublicHeader from "@/components/PublicHeader";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { CartItem } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Cart() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: cartItems = [], isLoading, isError } = useQuery<(CartItem & { product?: any })[]>({
    queryKey: ['/api/cart'],
  });

  const updateCartMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => 
      apiRequest(`/api/cart/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
    },
    onError: () => {
      toast({
        title: "Gagal memperbarui",
        description: "Tidak dapat memperbarui jumlah produk",
        variant: "destructive",
      });
    },
  });

  const removeFromCartMutation = useMutation({
    mutationFn: async (id: string) => 
      apiRequest(`/api/cart/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      toast({
        title: "Produk dihapus",
        description: "Produk berhasil dihapus dari keranjang",
      });
    },
    onError: () => {
      toast({
        title: "Gagal menghapus",
        description: "Tidak dapat menghapus produk dari keranjang",
        variant: "destructive",
      });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async (orderData: any) => 
      apiRequest('/api/orders', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      apiRequest('/api/cart', { method: "DELETE" });
      toast({
        title: "Checkout berhasil!",
        description: "Pesanan Anda sedang diproses",
      });
      setLocation("/orders");
    },
    onError: () => {
      toast({
        title: "Checkout gagal",
        description: "Tidak dapat memproses pesanan Anda",
        variant: "destructive",
      });
    },
  });

  const handleUpdateQuantity = (id: string, currentQuantity: number, change: number) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity > 0) {
      updateCartMutation.mutate({ id, quantity: newQuantity });
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;

    const items = cartItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      price: item.product?.price || 0,
    }));

    const orderData = {
      businessId: cartItems[0].product?.businessId || '',
      totalAmount: total,
      shippingAddress: "Default Address",
      items,
    };

    checkoutMutation.mutate(orderData);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + ((item.product?.price || 0) * item.quantity), 0);
  const shippingCost = 15000;
  const total = subtotal + shippingCost;

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <PublicHeader />
        <main className="flex-1 container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8" data-testid="heading-cart">Keranjang Belanja</h1>
          <div className="text-center py-16">
            <p className="text-muted-foreground">Memuat keranjang...</p>
          </div>
        </main>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex flex-col">
        <PublicHeader />
        <main className="flex-1 container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8" data-testid="heading-cart">Keranjang Belanja</h1>
          <div className="text-center py-16">
            <p className="text-destructive">Gagal memuat keranjang. Silakan coba lagi</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader cartItemCount={cartItems.length} isAuthenticated={true} userRole="buyer" />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8" data-testid="heading-cart">Keranjang Belanja</h1>

        {cartItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <Card key={item.id} className="p-4" data-testid={`cart-item-${item.id}`}>
                  <div className="flex gap-4">
                    <Link href={`/product/${item.productId}`}>
                      <img 
                        src={item.product?.images?.[0] || 'https://via.placeholder.com/100'} 
                        alt={item.product?.name || 'Product'}
                        className="w-24 h-24 object-cover rounded-md hover-elevate cursor-pointer"
                      />
                    </Link>
                    
                    <div className="flex-1 space-y-2">
                      <Link href={`/product/${item.productId}`}>
                        <h3 className="font-semibold hover:text-primary transition-colors cursor-pointer" data-testid={`text-product-name-${item.id}`}>
                          {item.product?.name || 'Product'}
                        </h3>
                      </Link>
                      <p className="text-sm text-muted-foreground" data-testid={`text-business-name-${item.id}`}>
                        {item.product?.business?.name || 'Business'}
                      </p>
                      <p className="font-bold font-mono" data-testid={`text-price-${item.id}`}>
                        {formatCurrency(item.product?.price || 0)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end justify-between">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => removeFromCartMutation.mutate(item.id)}
                        disabled={removeFromCartMutation.isPending}
                        data-testid={`button-remove-${item.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                          disabled={updateCartMutation.isPending || item.quantity <= 1}
                          data-testid={`button-decrease-${item.id}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center font-medium" data-testid={`text-quantity-${item.id}`}>
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                          disabled={updateCartMutation.isPending}
                          data-testid={`button-increase-${item.id}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="lg:col-span-1">
              <Card className="p-6 space-y-4 sticky top-24">
                <h2 className="text-xl font-semibold">Ringkasan Belanja</h2>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-mono" data-testid="text-subtotal">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Ongkir</span>
                    <span className="font-mono" data-testid="text-shipping">{formatCurrency(shippingCost)}</span>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="font-mono" data-testid="text-total">{formatCurrency(total)}</span>
                  </div>
                </div>

                <Button 
                  className="w-full gap-2" 
                  size="lg" 
                  onClick={handleCheckout}
                  disabled={checkoutMutation.isPending}
                  data-testid="button-checkout"
                >
                  <ShoppingBag className="h-5 w-5" />
                  {checkoutMutation.isPending ? 'Memproses...' : 'Checkout'}
                </Button>

                <Link href="/products">
                  <Button variant="outline" className="w-full" data-testid="button-continue-shopping">
                    Lanjut Belanja
                  </Button>
                </Link>
              </Card>
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <ShoppingBag className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl font-semibold mb-2" data-testid="text-empty-cart">Keranjang Kosong</h2>
            <p className="text-muted-foreground mb-6">Anda belum menambahkan produk ke keranjang</p>
            <Link href="/products">
              <Button data-testid="button-shop-now">
                Mulai Belanja
              </Button>
            </Link>
          </div>
        )}
      </main>

      <footer className="border-t mt-12">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 SmartUsaha.id. Hak Cipta Dilindungi.</p>
        </div>
      </footer>
    </div>
  );
}
