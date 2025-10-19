import { ShoppingCart, Search, User, Store, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

interface PublicHeaderProps {
  cartItemCount?: number;
  isAuthenticated?: boolean;
  userRole?: string;
}

export default function PublicHeader({ 
  cartItemCount = 0, 
  isAuthenticated = false,
  userRole 
}: PublicHeaderProps) {
  const [, setLocation] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 hover-elevate rounded-md px-3 py-2 transition-colors" data-testid="link-home">
            <Store className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">SmartUsaha.id</span>
          </Link>

          <div className="hidden md:flex flex-1 max-w-xl mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                type="search"
                placeholder="Cari produk UMKM, BUMDes, Koperasi..." 
                className="pl-10 w-full"
                data-testid="input-search"
              />
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6">
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors" data-testid="link-beranda">
              Beranda
            </Link>
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors" data-testid="link-produk">
              Produk
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                {userRole === 'buyer' && (
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => setLocation("/cart")}
                    className="relative"
                    data-testid="button-cart"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && (
                      <Badge 
                        className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                        data-testid="badge-cart-count"
                      >
                        {cartItemCount}
                      </Badge>
                    )}
                  </Button>
                )}
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" data-testid="button-user-menu">
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {userRole === 'buyer' && (
                      <DropdownMenuItem onClick={() => setLocation("/cart")} data-testid="menu-cart">
                        Keranjang Saya
                      </DropdownMenuItem>
                    )}
                    {userRole === 'business' && (
                      <DropdownMenuItem onClick={() => setLocation("/dashboard")} data-testid="menu-dashboard">
                        Dashboard Usaha
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => setLocation("/api/local-logout")} data-testid="menu-logout">
                      Keluar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  onClick={() => setLocation("/login")}
                  data-testid="button-login"
                >
                  Masuk
                </Button>
                <Button 
                  onClick={() => setLocation("/register")}
                  data-testid="button-register-business"
                >
                  Daftar Usaha
                </Button>
              </>
            )}
            
            <Button variant="ghost" size="icon" className="lg:hidden" data-testid="button-mobile-menu">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="md:hidden pb-3">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search"
              placeholder="Cari produk..." 
              className="pl-10 w-full"
              data-testid="input-search-mobile"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
