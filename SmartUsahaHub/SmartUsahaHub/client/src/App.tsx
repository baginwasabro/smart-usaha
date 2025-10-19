import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Register from "@/pages/Register";
import Login from "@/pages/Login";
import ProductDetail from "@/pages/ProductDetail";
import Cart from "@/pages/Cart";
import Dashboard from "@/pages/Dashboard";
import FinanceTransactions from "@/pages/FinanceTransactions";
import Assets from "@/pages/Assets";
import BusinessProducts from "@/pages/BusinessProducts";
import BusinessOrders from "@/pages/BusinessOrders";
import Reports from "@/pages/Reports";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/register" component={Register} />
      <Route path="/login" component={Login} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/cart" component={Cart} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/finance/transactions" component={FinanceTransactions} />
      <Route path="/assets" component={Assets} />
      <Route path="/products" component={BusinessProducts} />
      <Route path="/orders" component={BusinessOrders} />
      <Route path="/reports" component={Reports} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
