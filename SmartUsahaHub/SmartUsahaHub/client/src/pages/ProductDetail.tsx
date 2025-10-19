import { ShoppingCart, Star, Minus, Plus, Store as StoreIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PublicHeader from "@/components/PublicHeader";
import { useState } from "react";
import { useParams } from "wouter";

export default function ProductDetail() {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const product = {
    id: '1',
    name: 'Kopi Robusta Premium',
    price: 50000,
    stock: 100,
    category: 'Makanan & Minuman',
    description: 'Kopi Robusta premium langsung dari petani lokal. Aroma kuat dan rasa yang nikmat. Cocok untuk Anda yang menyukai kopi dengan karakter kuat.',
    images: [
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800',
    ],
    soldCount: 150,
    business: {
      name: 'Koperasi Kopi Nusantara',
      type: 'Koperasi',
      location: 'Bandung, Jawa Barat',
    },
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const businessTypeBadge = {
    'UMKM': 'bg-primary text-primary-foreground',
    'BUMDes': 'bg-secondary text-secondary-foreground',
    'Koperasi': 'bg-accent text-accent-foreground',
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-muted">
              <img 
                src={product.images[selectedImage]} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="grid grid-cols-5 gap-2">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square overflow-hidden rounded-md border-2 transition-all hover-elevate ${
                    selectedImage === index ? 'border-primary' : 'border-transparent'
                  }`}
                  data-testid={`button-image-${index}`}
                >
                  <img 
                    src={image} 
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <Badge className={businessTypeBadge[product.business.type as keyof typeof businessTypeBadge]} data-testid="badge-business-type">
                {product.business.type}
              </Badge>
              <h1 className="text-3xl font-bold" data-testid="heading-product-name">{product.name}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-accent text-accent" />
                  <span className="font-medium">4.5</span>
                  <span className="text-muted-foreground">(120 ulasan)</span>
                </div>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground" data-testid="text-sold-count">
                  {product.soldCount} terjual
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Harga</p>
              <p className="text-4xl font-bold font-mono" data-testid="text-price">
                {formatCurrency(product.price)}
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t">
              <h3 className="font-semibold">Deskripsi Produk</h3>
              <p className="text-muted-foreground leading-relaxed" data-testid="text-description">
                {product.description}
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t">
              <h3 className="font-semibold">Detail</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Kategori</p>
                  <p className="font-medium" data-testid="text-category">{product.category}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Stok</p>
                  <p className="font-medium" data-testid="text-stock">{product.stock} unit</p>
                </div>
              </div>
            </div>

            <Card className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <StoreIcon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold" data-testid="text-business-name">{product.business.name}</p>
                  <p className="text-sm text-muted-foreground" data-testid="text-business-location">{product.business.location}</p>
                </div>
                <Button variant="outline" size="sm" data-testid="button-visit-store">
                  Kunjungi Toko
                </Button>
              </div>
            </Card>

            <div className="flex items-center gap-4 pt-6 border-t">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  data-testid="button-decrease-quantity"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-medium" data-testid="text-quantity">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                  data-testid="button-increase-quantity"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <Button className="flex-1 gap-2" size="lg" data-testid="button-add-to-cart">
                <ShoppingCart className="h-5 w-5" />
                Tambah ke Keranjang
              </Button>

              <Button variant="secondary" size="lg" data-testid="button-buy-now">
                Beli Sekarang
              </Button>
            </div>

            <p className="text-sm text-muted-foreground text-center pt-2">
              Total: <span className="font-bold font-mono text-foreground">{formatCurrency(product.price * quantity)}</span>
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t mt-12">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 SmartUsaha.id. Hak Cipta Dilindungi.</p>
        </div>
      </footer>
    </div>
  );
}
