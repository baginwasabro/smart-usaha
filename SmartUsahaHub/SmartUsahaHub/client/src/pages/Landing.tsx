import { ArrowRight, TrendingUp, Users, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import PublicHeader from "@/components/PublicHeader";
import ProductCard from "@/components/ProductCard";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Product, Business } from "@shared/schema";

export default function Landing() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: products, isLoading, isError } = useQuery<(Product & { business?: Business })[]>({
    queryKey: ['/api/products'],
  });

  const addToCartMutation = useMutation({
    mutationFn: async (productId: string) => 
      apiRequest('/api/cart', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      toast({
        title: "Produk ditambahkan",
        description: "Produk berhasil ditambahkan ke keranjang",
      });
    },
    onError: () => {
      toast({
        title: "Gagal menambahkan",
        description: "Silakan login terlebih dahulu untuk menambahkan ke keranjang",
        variant: "destructive",
      });
    },
  });

  const handleAddToCart = (productId: string) => {
    addToCartMutation.mutate(productId);
  };

  const categories = [
    { id: "makanan", name: "Makanan & Minuman" },
    { id: "kerajinan", name: "Kerajinan Tangan" },
    { id: "fashion", name: "Fashion & Tekstil" },
    { id: "pertanian", name: "Pertanian" },
    { id: "jasa", name: "Jasa" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      
      <section className="relative bg-gradient-to-br from-primary/20 via-secondary/10 to-background overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/10" />
        <div className="container mx-auto px-4 py-24 md:py-32 relative">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Badge className="bg-primary/10 text-primary border-primary/20" data-testid="badge-hero">
              Platform Terintegrasi untuk UMKM, BUMDes & Koperasi
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight" data-testid="heading-hero">
              Transformasi Digital untuk{" "}
              <span className="text-primary">UMKM</span>,{" "}
              <span className="text-secondary">BUMDes</span> &{" "}
              <span className="text-accent">Koperasi</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Marketplace dan Smart Management System untuk mengelola bisnis digital Anda dengan mudah dan efisien
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button 
                size="lg" 
                className="gap-2 min-w-[200px]"
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-start-selling"
              >
                Mulai Berjualan
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="gap-2 min-w-[200px] bg-background/50 backdrop-blur-sm"
                onClick={() => setLocation("/products")}
                data-testid="button-shop-now"
              >
                Belanja Sekarang
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto pt-12">
              <div className="text-center space-y-1">
                <div className="flex items-center justify-center gap-1">
                  <Users className="h-4 w-4 text-primary" />
                  <p className="text-2xl font-bold font-mono" data-testid="stat-merchants">1,200+</p>
                </div>
                <p className="text-sm text-muted-foreground">Usaha Terdaftar</p>
              </div>
              <div className="text-center space-y-1">
                <div className="flex items-center justify-center gap-1">
                  <TrendingUp className="h-4 w-4 text-secondary" />
                  <p className="text-2xl font-bold font-mono" data-testid="stat-transactions">50K+</p>
                </div>
                <p className="text-sm text-muted-foreground">Transaksi Bulanan</p>
              </div>
              <div className="text-center space-y-1">
                <div className="flex items-center justify-center gap-1">
                  <ShieldCheck className="h-4 w-4 text-accent" />
                  <p className="text-2xl font-bold font-mono" data-testid="stat-rating">4.8</p>
                </div>
                <p className="text-sm text-muted-foreground">Rating Kepuasan</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-hide">
          <Button 
            variant="outline" 
            className="whitespace-nowrap"
            data-testid="button-category-all"
          >
            Semua Kategori
          </Button>
          {categories.map((category) => (
            <Button 
              key={category.id}
              variant="ghost" 
              className="whitespace-nowrap"
              data-testid={`button-category-${category.id}`}
            >
              {category.name}
            </Button>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 pb-16">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-semibold" data-testid="heading-featured">Produk Unggulan</h2>
              <p className="text-muted-foreground mt-1">Produk terbaik dari UMKM, BUMDes & Koperasi</p>
            </div>
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/products")}
              data-testid="button-view-all"
            >
              Lihat Semua
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Memuat produk...</p>
            </div>
          ) : isError ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-destructive">Gagal memuat produk. Silakan coba lagi</p>
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.slice(0, 8).map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground" data-testid="text-no-products">
                Belum ada produk tersedia
              </p>
            </div>
          )}
        </div>
      </section>

      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-lg mb-4">SmartUsaha.id</h3>
              <p className="text-sm text-muted-foreground">
                Platform terintegrasi untuk transformasi digital UMKM, BUMDes & Koperasi
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Tentang</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Tentang Kami</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Cara Kerja</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Bantuan</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Kontak</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Syarat & Ketentuan</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Ikuti Kami</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Facebook</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Instagram</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Twitter</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2025 SmartUsaha.id. Hak Cipta Dilindungi.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
