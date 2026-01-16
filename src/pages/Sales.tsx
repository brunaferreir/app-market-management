import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi, salesApi } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  ShoppingCart,
  Loader2,
  Trash2,
  Calendar,
  DollarSign,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Product {
  id: number;
  nome: string;
  preco: number;
  quantidade: number;
  status: string; // ex: "ATIVO" | "INATIVO" (ou "ativo" | "inativo")
}

interface SaleItem {
  product_id: number;
  quantity: number;
  product_name?: string;
  price?: number;
}

interface Sale {
  id: number;
  data: string; // ISO
  valor_total: number | string;
  items: {
    produto_nome: string;
    quantidade: number;
    preco_unitario: number;
    product_id?: number;
  }[];
}

// ✅ helper pra data não quebrar a tela
function safeFormatDate(value: any) {
  const raw = value ?? "";
  const d = raw ? new Date(raw) : null;
  const ok = !!d && !isNaN(d.getTime());
  return ok ? format(d, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : "-";
}

const Sales = () => {
  const queryClient = useQueryClient();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("1");

  // ✅ GET /api/sales retorna { sales: [...], total: n }
  const { data: sales = [], isLoading: salesLoading } = useQuery<Sale[]>({
    queryKey: ["sales"],
    queryFn: async () => {
      const res = await salesApi.list();
      const list = Array.isArray(res.data?.sales) ? res.data.sales : [];

      return list.map((s: any) => ({
        id: s.id,
        data: s.created_at ?? s.data ?? "", // padroniza
        valor_total: Number(s.total_value ?? s.valor_total ?? 0),
        items: (s.items || []).map((it: any) => ({
          product_id: it.product_id,
          produto_nome: it.produto_nome ?? "", // backend não manda nome (fica vazio)
          quantidade: Number(it.quantity ?? it.quantidade ?? 0),
          preco_unitario: Number(it.unit_price ?? it.preco_unitario ?? 0),
        })),
      }));
    },
  });

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>(
    {
      queryKey: ["products"],
      queryFn: async () => {
        const res = await productsApi.list();
        return Array.isArray(res.data) ? res.data : [];
      },
    }
  );
 
  const createMutation = useMutation({
    mutationFn: (items: { product_id: number; quantity: number }[]) =>
      salesApi.create(items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Venda registrada com sucesso!");
      handleCloseDialog();
    },
    onError: (error: any) => {
      const msg =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.response?.data?.erro ||
        "Erro ao registrar venda";
      toast.error(msg);
    },
  });

  // ✅ Produtos disponíveis (ATIVO/ativo/Ativo) + estoque > 0
  const availableProducts = (Array.isArray(products) ? products : []).filter(
    (p) => {
      const status = String(p?.status || "").toLowerCase();
      const qtd = Number(p?.quantidade || 0);
      return status === "ativo" && qtd > 0;
    }
  );

  const handleAddItem = () => {
    if (!selectedProduct || !quantity) return;

    const qty = parseInt(quantity, 10);
    if (!Number.isFinite(qty) || qty <= 0) {
      toast.error("Quantidade inválida");
      return;
    }

    const product = availableProducts.find(
      (p) => p.id.toString() === selectedProduct
    );
    if (!product) {
      toast.error("Produto inválido");
      return;
    }

    const existingItemIndex = saleItems.findIndex(
      (item) => item.product_id.toString() === selectedProduct
    );

    const alreadyInCart =
      existingItemIndex >= 0 ? saleItems[existingItemIndex].quantity : 0;

    if (alreadyInCart + qty > product.quantidade) {
      toast.error("Quantidade maior que o estoque disponível");
      return;
    }

    if (existingItemIndex >= 0) {
      const updatedItems = [...saleItems];
      updatedItems[existingItemIndex].quantity += qty;
      setSaleItems(updatedItems);
    } else {
      setSaleItems([
        ...saleItems,
        {
          product_id: product.id,
          quantity: qty,
          product_name: product.nome,
          price: product.preco,
        },
      ]);
    }

    setSelectedProduct("");
    setQuantity("1");
  };

  const handleRemoveItem = (productId: number) => {
    setSaleItems(saleItems.filter((item) => item.product_id !== productId));
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSaleItems([]);
    setSelectedProduct("");
    setQuantity("1");
  };

  const handleSubmit = () => {
    if (saleItems.length === 0) {
      toast.error("Adicione pelo menos um produto");
      return;
    }

    const payload = saleItems.map((item) => ({
      product_id: Number(item.product_id),
      quantity: Number(item.quantity),
    }));

    const invalid = payload.some(
      (i) =>
        !Number.isFinite(i.product_id) ||
        !Number.isFinite(i.quantity) ||
        i.product_id <= 0 ||
        i.quantity <= 0
    );

    if (invalid) {
      toast.error("Itens inválidos na venda");
      return;
    }

    createMutation.mutate(payload);
  };

  const totalValue = saleItems.reduce(
    (acc, item) => acc + (Number(item.price) || 0) * item.quantity,
    0
  );

  const loading = salesLoading || productsLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
            Vendas
          </h1>
          <p className="mt-1 text-muted-foreground">
            Registre e acompanhe suas vendas
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nova Venda
        </Button>
      </div>

      {/* Sales Table */}
      <Card className="animate-slide-up border-border/50 shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Histórico de Vendas
          </CardTitle>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : sales.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ShoppingCart className="h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium text-foreground">
                Nenhuma venda registrada
              </h3>
              <p className="mt-1 text-muted-foreground">
                Comece registrando sua primeira venda.
              </p>
              <Button
                onClick={() => setIsDialogOpen(true)}
                className="mt-4 gap-2"
              >
                <Plus className="h-4 w-4" />
                Nova Venda
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Itens</TableHead>
                    <TableHead className="text-right">Valor Total</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {sales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {safeFormatDate(sale.data)}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {(sale.items || []).map((item, idx) => (
                            <Badge
                              key={idx}
                              variant="secondary"
                              className="text-xs"
                            >
                              {item.produto_nome
                                ? `${item.produto_nome} x${item.quantidade}`
                                : `Produto #${item.product_id ?? "?"} x${
                                    item.quantidade
                                  }`}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>

                      <TableCell className="text-right font-medium">
                        <div className="flex items-center justify-end gap-1 text-success">
                          R$ {Number(sale.valor_total || 0).toFixed(2)}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* New Sale Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nova Venda</DialogTitle>
            <DialogDescription>
              Selecione os produtos e quantidades para registrar a venda
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Add Product */}
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="product" className="sr-only">
                  Produto
                </Label>

                <Select
                  value={selectedProduct}
                  onValueChange={setSelectedProduct}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um produto" />
                  </SelectTrigger>

                  <SelectContent>
                    {availableProducts.map((product) => (
                      <SelectItem
                        key={product.id}
                        value={product.id.toString()}
                      >
                        {product.nome} - R$ {Number(product.preco).toFixed(2)} (
                        {product.quantidade} em estoque)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-24">
                <Label htmlFor="quantity" className="sr-only">
                  Quantidade
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Qtd"
                />
              </div>

              <Button
                type="button"
                variant="secondary"
                onClick={handleAddItem}
                disabled={!selectedProduct}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Items List */}
            {saleItems.length > 0 && (
              <Card className="border-dashed">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    {saleItems.map((item) => (
                      <div
                        key={item.product_id}
                        className="flex items-center justify-between rounded-lg bg-muted/50 p-2"
                      >
                        <div>
                          <span className="font-medium">{item.product_name}</span>
                          <span className="ml-2 text-sm text-muted-foreground">
                            x{item.quantity} = R${" "}
                            {(
                              (Number(item.price) || 0) * item.quantity
                            ).toFixed(2)}
                          </span>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem(item.product_id)}
                          className="h-8 w-8 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t pt-4">
                    <span className="font-medium">Total</span>
                    <span className="text-lg font-bold text-success">
                      R$ {totalValue.toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {availableProducts.length === 0 && (
              <p className="text-center text-sm text-muted-foreground">
                Nenhum produto disponível para venda
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleCloseDialog}>
              Cancelar
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={saleItems.length === 0 || createMutation.isPending}
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registrando...
                </>
              ) : (
                "Registrar Venda"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Sales;
