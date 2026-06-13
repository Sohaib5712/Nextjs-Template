# Code Patterns

Reference when adding a new API resource or feature. Follow these exactly.

---

## Pattern: Adding a New API Resource

Use `products` as the example. Replace with your entity name.

### 1 — Type (`src/shared/types/product.ts`)

```ts
export interface Product {
  id: string;
  name: string;
  price: number;
  createdAt: string;
  updatedAt: string;
}
```

### 2 — Query keys (`src/shared/constants/queryKeys.ts`)

Add inside the `QUERY_KEYS` object:

```ts
products: {
  all: ["products"] as const,
  list: (filters?: Record<string, unknown>) => ["products", "list", filters] as const,
  detail: (id: string) => ["products", "detail", id] as const,
},
```

### 3 — Service (`src/services/products/products.service.ts`)

```ts
import { apiClient } from "@/services/http/apiClient";
import type { Product } from "@/shared/types/product";
import type { PaginatedResponse, PaginationParams } from "@/shared/types/api";

export const productsService = {
  async getAll(params?: PaginationParams): Promise<PaginatedResponse<Product>> {
    const { data } = await apiClient.get<PaginatedResponse<Product>>("/products", { params });
    return data;
  },
  async getById(id: string): Promise<Product> {
    const { data } = await apiClient.get<Product>(`/products/${id}`);
    return data;
  },
  async create(payload: Partial<Product>): Promise<Product> {
    const { data } = await apiClient.post<Product>("/products", payload);
    return data;
  },
  async update(id: string, payload: Partial<Product>): Promise<Product> {
    const { data } = await apiClient.patch<Product>(`/products/${id}`, payload);
    return data;
  },
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/products/${id}`);
  },
};
```

### 4 — Query hooks (`src/queries/products/`)

**useProductsQuery.ts**

```ts
import { useQuery } from "@tanstack/react-query";
import { productsService } from "@/services/products/products.service";
import { QUERY_KEYS } from "@/shared/constants/queryKeys";
import type { PaginationParams } from "@/shared/types/api";

export function useProductsQuery(params?: PaginationParams) {
  return useQuery({
    queryKey: QUERY_KEYS.products.list(params),
    queryFn: () => productsService.getAll(params),
  });
}
```

**useProductQuery.ts**

```ts
export function useProductQuery(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.products.detail(id),
    queryFn: () => productsService.getById(id),
    enabled: !!id,
  });
}
```

### 5 — Mutation hook (`src/queries/products/useCreateProductMutation.ts`)

```ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productsService } from "@/services/products/products.service";
import { QUERY_KEYS } from "@/shared/constants/queryKeys";
import { toast } from "sonner";

export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: productsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.products.all });
      toast.success("Product created.");
    },
  });
}
```

### 6 — Validation schema (`src/validations/products.schema.ts`)

```ts
import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.number().positive("Price must be positive"),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductFormData = z.infer<typeof createProductSchema>;
export type UpdateProductFormData = z.infer<typeof updateProductSchema>;
```

### 7 — Route constant (`src/shared/constants/routes.ts`)

Add: `PRODUCTS: "/products"` (and sub-routes like `PRODUCT_DETAIL: (id: string) => `/products/${id}`` if needed)

### 8 — Page (`src/app/(protected)/products/page.tsx`)

```tsx
import type { Metadata } from "next";
import { ProductsClient } from "./ProductsClient";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return <ProductsClient />;
}
```

### 9 — Client component (`src/app/(protected)/products/ProductsClient.tsx`)

```tsx
"use client";
import { useProductsQuery } from "@/queries/products/useProductsQuery";
import { DataTable } from "@/components/common/DataTable";
import { columns } from "./columns"; // define ColumnDef array separately

export function ProductsClient() {
  const { data, isLoading } = useProductsQuery();
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Products</h1>
      <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading} />
    </div>
  );
}
```

### 10 — Update structure.md

Add the new entity to the "Entities currently in this project" table.

---

## Pattern: Form with Mutation

```tsx
"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { ButtonLoader } from "@/components/common/ButtonLoader";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { createProductSchema, type CreateProductFormData } from "@/validations/products.schema";
import { useCreateProductMutation } from "@/queries/products/useCreateProductMutation";
import { useState } from "react";

export function CreateProductForm({ onSuccess }: { onSuccess?: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const { mutateAsync, isPending } = useCreateProductMutation();

  const form = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductSchema),
    defaultValues: { name: "", price: 0 },
  });

  async function onSubmit(data: CreateProductFormData) {
    try {
      setError(null);
      await mutateAsync(data);
      form.reset();
      onSuccess?.();
    } catch (err: unknown) {
      // apiClient already showed a toast — only set local error if you need inline display
      setError((err as { message?: string })?.message ?? "Something went wrong.");
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <ErrorMessage message={error} />
        <FormInput control={form.control} name="name" label="Name" placeholder="Product name" />
        <ButtonLoader type="submit" loading={isPending} loadingText="Saving...">
          Create product
        </ButtonLoader>
      </form>
    </Form>
  );
}
```

---

## Pattern: Suppress Toast for a Specific Request

The apiClient shows an error toast for all failed requests by default.
To opt out for a specific call:

```ts
import { HTTP_HEADERS } from "@/shared/constants/httpHeaders";
apiClient.get(url, { headers: { [HTTP_HEADERS.SUPPRESS_TOAST]: "1" } });
```

---

## Pattern: Delete with Confirmation

```tsx
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";

<ConfirmDialog
  trigger={
    <Button variant="destructive" size="sm">
      Delete
    </Button>
  }
  title="Delete product?"
  description="This will permanently remove the product. This action cannot be undone."
  confirmLabel="Delete"
  onConfirm={() => deleteProduct(id)}
/>;
```

---

## Pattern: DataTable Columns Definition

```tsx
// src/app/(protected)/products/columns.tsx
"use client";
import type { ColumnDef } from "@tanstack/react-table";
import type { Product } from "@/shared/types/product";
import { formatDate } from "@/shared/lib/date";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => formatDate(row.original.createdAt),
  },
  {
    id: "actions",
    header: "",
    enableHiding: false,
    cell: ({ row }) => (
      <ConfirmDialog
        trigger={
          <Button variant="ghost" size="sm">
            Delete
          </Button>
        }
        onConfirm={() => console.log("delete", row.original.id)}
      />
    ),
  },
];
```
