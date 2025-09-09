'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import ImageUpload from './admin/ImageUpload' // ✅ Correct component is imported
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// --- Interface definitions ---
interface Category {
  id: string;
  name: string;
  subcategories?: Subcategory[];
}

interface Subcategory {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  comparePrice?: number;
  images: { url: string }[]; // The API returns images as an array of objects
  featured: boolean;
  inStock: boolean;
  categoryId?: string;
  subcategoryId?: string;
}

interface ProductFormProps {
  product?: Product | null
  onProductAdded: () => void
  closeModal: () => void
}


export default function ProductForm({
  product,
  onProductAdded,
  closeModal
}: ProductFormProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    comparePrice: '',
    categoryId: '',
    subcategoryId: '',
    featured: false,
    inStock: true
  })

  // ✅ State for image URLs, replacing the old file state
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string>('')

  // --- useEffect hooks ---

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/categories-with-subcategories');
        if (!response.ok) throw new Error('Failed to fetch categories');
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error('❌ Failed to fetch categories:', error);
        setError('Failed to load categories.');
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const selectedCategory = categories.find(cat => cat.id === formData.categoryId)
    setSubcategories(selectedCategory?.subcategories || [])
  }, [formData.categoryId, categories]);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        slug: product.slug || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        comparePrice: product.comparePrice?.toString() || '',
        categoryId: product.categoryId || '',
        subcategoryId: product.subcategoryId || '',
        featured: Boolean(product.featured),
        inStock: Boolean(product.inStock)
      });
      // ✅ FIX: Correctly maps the array of image objects to an array of URL strings
      setImageUrls(product.images ? product.images.map(img => img.url) : []);
    } else {
      setFormData({
        name: '', slug: '', description: '', price: '',
        comparePrice: '', categoryId: '', subcategoryId: '',
        featured: false, inStock: true
      });
      setImageUrls([]);
    }
    setError('');
  }, [product]);

  // --- Handler functions ---

  const generateSlug = (name: string): string => {
    return name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').trim();
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setFormData(prev => ({ ...prev, name, slug: generateSlug(name) }));
  }

  // ✅ FULLY CORRECTED handleSubmit function
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.slug.trim() || !formData.price) {
      setError('Name, Slug, and Price are required.');
      return;
    }

    setIsSubmitting(true);

    try {
      // This is the data we will send to the API
      const submitData = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        originalPrice: formData.comparePrice ? parseFloat(formData.comparePrice) : null,
        images: imageUrls, // ✅ Use the correct imageUrls state
      };

      // Determine the correct API endpoint and method for create vs. update
      const apiEndpoint = product?.id 
        ? `/api/admin/products/${product.id}` 
        : '/api/admin/products';

      const apiMethod = product?.id ? 'PUT' : 'POST';

      const response = await fetch(apiEndpoint, {
        method: apiMethod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData), // ✅ Send data as a JSON string
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save product');
      }

      onProductAdded(); // This refreshes the product list on the main page
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-h-[80vh] overflow-y-auto p-2">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {loading && <p className="text-center p-4">Loading categories...</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Product Name *</Label>
            <Input id="name" value={formData.name} onChange={handleNameChange} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">URL Slug *</Label>
            <Input id="slug" value={formData.slug} onChange={(e) => setFormData(prev => ({ ...prev, slug: generateSlug(e.target.value) }))} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="price">Price *</Label>
            <Input id="price" type="number" step="0.01" min="0" value={formData.price} onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="comparePrice">Compare Price</Label>
            <Input id="comparePrice" type="number" step="0.01" min="0" value={formData.comparePrice} onChange={(e) => setFormData(prev => ({ ...prev, comparePrice: e.target.value }))} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="categoryId">Category</Label>
                <Select value={formData.categoryId} onValueChange={(value) => setFormData(prev => ({ ...prev, categoryId: value, subcategoryId: '' }))} >
                    <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                    <SelectContent>
                        {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="subcategoryId">Subcategory</Label>
                <Select value={formData.subcategoryId} onValueChange={(value) => setFormData(prev => ({ ...prev, subcategoryId: value }))} disabled={!formData.categoryId || subcategories.length === 0} >
                    <SelectTrigger><SelectValue placeholder="Select a subcategory" /></SelectTrigger>
                    <SelectContent>
                        {subcategories.map((subcategory) => (
                            <SelectItem key={subcategory.id} value={subcategory.id}>{subcategory.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>

        {/* ✅ REPLACED old input with the correct ImageUpload component */}
        <div className="space-y-2">
          <Label>Product Images</Label>
          <ImageUpload
            value={imageUrls}
            onChange={(newUrls) => setImageUrls(newUrls)}
            maxImages={5}
          />
        </div>

        <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
                <Checkbox id="featured" checked={formData.featured} onCheckedChange={(checked) => setFormData(prev => ({ ...prev, featured: Boolean(checked) }))} />
                <Label htmlFor="featured">Featured product</Label>
            </div>
            <div className="flex items-center space-x-2">
                <Checkbox id="inStock" checked={formData.inStock} onCheckedChange={(checked) => setFormData(prev => ({ ...prev, inStock: Boolean(checked) }))} />
                <Label htmlFor="inStock">In stock</Label>
            </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
          </Button>
          <Button type="button" variant="outline" onClick={closeModal}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
