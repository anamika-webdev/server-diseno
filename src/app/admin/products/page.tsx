"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import ProductFormModal from '@/components/admin/ProductFormModal';
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

// ✅ Defines the correct Product type based on your API
type Product = {
  id: string;
  name: string;
  price: number;
  inStock: boolean;
  featured: boolean;
  images: { url: string }[];
  category: { name: string };
  subcategory: { name: string } | null;
  createdAt: string;
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // ✅ Correctly fetches products from your admin API
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/products'); 
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }
      const data = await response.json();
      setProducts(data.products || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleProductAdded = () => {
    toast.success("Product saved successfully!");
    fetchProducts(); // Refreshes the product list after adding/updating
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  const handleAddNew = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };
  
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const response = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error("Failed to delete product.");
      toast.success("Product deleted successfully.");
      fetchProducts();
    } catch (error) {
      toast.error("Failed to delete product.");
    }
  };

  // ✅ Defines the columns for the data table with the correct image logic
  const columns: ColumnDef<Product>[] = useMemo(() => [
    {
      accessorKey: "images",
      header: "Image",
      cell: ({ row }) => {
        const imageUrl = row.original.images?.[0]?.url;
        return imageUrl ? (
          <Image
            src={imageUrl} // ✅ FIX: No "/public" prefix
            alt={row.original.name}
            width={50}
            height={50}
            className="rounded-md object-cover"
          />
        ) : (
          <div className="h-[50px] w-[50px] bg-gray-200 rounded-md" />
        );
      },
    },
    { accessorKey: "name", header: "Name" },
    { accessorKey: "price", header: "Price", cell: ({ row }) => `$${row.original.price.toFixed(2)}` },
    { accessorKey: "category.name", header: "Category" },
    { accessorKey: "inStock", header: "In Stock", cell: ({ row }) => (row.original.inStock ? "Yes" : "No") },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleEdit(row.original)}>Edit</Button>
          <Button variant="destructive" size="sm" onClick={() => handleDelete(row.original.id)}>Delete</Button>
        </div>
      ),
    },
  ], [handleEdit]); // Added handleEdit to dependency array

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading products...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Manage Products</h1>
        <Button onClick={handleAddNew}>Add New Product</Button>
      </div>

      <DataTable columns={columns} data={products} />

      <ProductFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleProductAdded}
        product={selectedProduct}
      />
    </div>
  );
}
