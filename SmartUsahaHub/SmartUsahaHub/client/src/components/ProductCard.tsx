import { ShoppingCart, Star, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import type { Product, Business } from "@shared/schema";

interface ProductCardProps {
  product: Product & { business?: Business };
  onAddToCart?: (productId: string) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(parseFloat(price));
  };

  const businessTypeBadgeColor = {
    'UMKM': 'bg-primary text-primary-foreground',
    'BUMDes': 'bg-secondary text-secondary-foreground',
    'Koperasi': 'bg-accent text-accent-foreground',
  };

  return (
    <Card className="group overflow-hidden hover-elevate transition-all" data-testid={`card-product-${product.id}`}>
      <Link href={`/product/${product.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {product.images && product.images.length > 0 ? (
            <img 
              src={product.images[0]} 
              alt={product.name}
              className="w-full h-full object-cover transition-transform group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <Store className="h-12 w-12" />
            </div>
          )}
          <Badge 
            className={`absolute top-2 left-2 ${businessTypeBadgeColor[product.business?.businessType || 'UMKM']}`}
            data-testid={`badge-business-type-${product.id}`}
          >
            {product.business?.businessType || 'UMKM'}
          </Badge>
        </div>
      </Link>

      <div className="p-4 space-y-3">
        <div className="space-y-1">
          <Link href={`/product/${product.id}`}>
            <h3 className="font-semibold text-base line-clamp-2 hover:text-primary transition-colors" data-testid={`text-product-name-${product.id}`}>
              {product.name}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground" data-testid={`text-business-name-${product.id}`}>
            {product.business?.businessName || 'Toko'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-accent text-accent" />
            <span className="text-sm font-medium">4.5</span>
          </div>
          <span className="text-sm text-muted-foreground">|</span>
          <span className="text-sm text-muted-foreground" data-testid={`text-sold-count-${product.id}`}>
            {product.soldCount} terjual
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="text-lg font-bold font-mono" data-testid={`text-price-${product.id}`}>
            {formatPrice(product.price)}
          </p>
          
          {product.stock > 0 ? (
            <Button 
              size="icon" 
              onClick={(e) => {
                e.preventDefault();
                onAddToCart?.(product.id);
              }}
              data-testid={`button-add-to-cart-${product.id}`}
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          ) : (
            <Badge variant="secondary" data-testid={`badge-out-of-stock-${product.id}`}>
              Habis
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );
}
