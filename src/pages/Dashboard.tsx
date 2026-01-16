import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, ShoppingCart, User, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { productsApi, salesApi } from "@/api/client";
import { Skeleton } from "@/components/ui/skeleton";

const StatCard = ({
  title,
  value,
  icon: Icon,
  description,
  isLoading,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description?: string;
  isLoading?: boolean;
}) => (
  <Card className="animate-slide-up border-border/50 shadow-card transition-shadow hover:shadow-md">
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">
        {title}
      </CardTitle>
      <Icon className="h-5 w-5 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      {isLoading ? (
        <Skeleton className="h-8 w-20" />
      ) : (
        <div className="text-3xl font-bold text-foreground">{value}</div>
      )}
      {description && (
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      )}
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const { user } = useAuth();

  // ✅ retorna array (res.data), não o AxiosResponse inteiro
  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await productsApi.list();
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const { data: sales = [], isLoading: salesLoading } = useQuery({
    queryKey: ["sales"],
    queryFn: async () => {
      const res = await salesApi.list();
      return Array.isArray(res.data?.sales) ? res.data.sales : [];
    },
  });


  const totalProducts = products.length;
  const totalSales = sales.length;
  
  const totalRevenue = sales.reduce((acc: number, sale: any) => {
    const valor = Number(
      sale?.total_value ??
      sale?.valor_total ??
      sale?.total ??
      0
    );
    return acc + valor;
  }, 0);


  // ✅ seu backend usa "active"/"inactive" (não "ativo")
  const isActive = (user?.status || "").toLowerCase() === "active";

  return (
    <div className="space-y-8">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 text-muted-foreground">
          Bem-vindo de volta, {user?.nome}
        </p>
      </div>

      <Card className="animate-slide-up border-border/50 shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="h-5 w-5" />
            Informações do Vendedor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Nome</p>
              <p className="font-medium text-foreground">{user?.nome}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium text-foreground">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge
                variant={isActive ? "default" : "secondary"}
                className={isActive ? "bg-success text-success-foreground" : ""}
              >
                {user?.status || "inactive"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total de Produtos"
          value={totalProducts}
          icon={Package}
          description="Produtos cadastrados"
          isLoading={productsLoading}
        />
        <StatCard
          title="Total de Vendas"
          value={totalSales}
          icon={ShoppingCart}
          description="Vendas realizadas"
          isLoading={salesLoading}
        />
        <StatCard
          title="Receita Total"
          value={`R$ ${totalRevenue.toFixed(2)}`}
          icon={TrendingUp}
          description="Faturamento acumulado"
          isLoading={salesLoading}
        />
      </div>
    </div>
  );
};

export default Dashboard;
