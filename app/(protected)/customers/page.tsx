"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/icons";
import CustomerForm from "./components/customer-form";
import DeleteDialog from "./components/delete-dialog";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  kraPin?: string | null;
  email?: string | null;
  contactPerson?: string | null;
  createdAt: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  // Debounced search
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm.trim()) {
        searchCustomers();
      } else {
        loadCustomers();
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/customers");
      if (!response.ok) throw new Error("Failed to fetch customers");
      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      console.error("Error loading customers:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchCustomers = async () => {
    if (!searchTerm.trim()) {
      loadCustomers();
      return;
    }

    try {
      setSearchLoading(true);
      const response = await fetch(
        `/api/customers/search?q=${encodeURIComponent(searchTerm)}`
      );
      if (!response.ok) throw new Error("Failed to search customers");
      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      console.error("Error searching customers:", error);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedCustomer(null);
    setIsFormOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsFormOpen(true);
  };

  const handleDelete = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDeleteOpen(true);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setSelectedCustomer(null);
    loadCustomers();
  };

  const handleDeleteSuccess = () => {
    setIsDeleteOpen(false);
    setSelectedCustomer(null);
    loadCustomers();
  };

  const exportCustomers = () => {
    // Simple CSV export functionality
    const headers = ["Name", "Phone", "Address", "KRA PIN", "Contact Person", "Email"];
    const csvContent = [
      headers.join(","),
      ...customers.map(customer => [
        `"${customer.name}"`,
        `"${customer.phone}"`,
        `"${customer.address}"`,
        `"${customer.kraPin || ""}"`,
        `"${customer.contactPerson || ""}"`,
        `"${customer.email || ""}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customers-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const LoadingSkeleton = () => (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center space-x-4">
          <Skeleton className="h-12 flex-1" />
          <Skeleton className="h-12 w-32" />
          <Skeleton className="h-12 w-24" />
        </div>
      ))}
    </div>
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Customer Management
          </h1>
          <p className="text-muted-foreground">
            Manage customer information, track interactions, and maintain records
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="lg">
                <Icons.download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={exportCustomers}>
                <Icons.fileText className="mr-2 h-4 w-4" />
                Export as CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button onClick={handleAdd} size="lg" className="bg-primary hover:bg-primary/90">
            <Icons.plus className="mr-2 h-4 w-4" />
            New Customer
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  Total Customers
                </p>
                <p className="text-2xl font-bold">
                  {loading ? "..." : customers.length}
                </p>
              </div>
              <Icons.users className="h-8 w-8 text-blue-500 opacity-60" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600 dark:text-green-400">
                  With KRA PIN
                </p>
                <p className="text-2xl font-bold">
                  {loading ? "..." : customers.filter(c => c.kraPin).length}
                </p>
              </div>
              <Icons.idCard className="h-8 w-8 text-green-500 opacity-60" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600 dark:text-purple-400">
                  With Email
                </p>
                <p className="text-2xl font-bold">
                  {loading ? "..." : customers.filter(c => c.email).length}
                </p>
              </div>
              <Icons.mail className="h-8 w-8 text-purple-500 opacity-60" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600 dark:text-orange-400">
                  This Month
                </p>
                <p className="text-2xl font-bold">
                  {loading ? "..." : 
                    customers.filter(c => 
                      new Date(c.createdAt).getMonth() === new Date().getMonth()
                    ).length
                  }
                </p>
              </div>
              <Icons.calendar className="h-8 w-8 text-orange-500 opacity-60" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icons.search className="h-5 w-5" />
            Search & Manage Customers
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Icons.search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, phone, KRA PIN, or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm("");
                loadCustomers();
              }}
              disabled={loading || searchLoading}
            >
              <Icons.refresh className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>

          {/* Results Count */}
          {!loading && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {customers.length} customer{customers.length !== 1 ? 's' : ''}
                {searchTerm && (
                  <span> for "<strong>{searchTerm}</strong>"</span>
                )}
              </p>
              {searchLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icons.spinner className="h-3 w-3 animate-spin" />
                  Searching...
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Customers Table Card */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Tax Info</TableHead>
                <TableHead>Contact Person</TableHead>
                <TableHead className="text-center w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <LoadingSkeleton />
                  </TableCell>
                </TableRow>
              ) : customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <Icons.users className="h-12 w-12 opacity-20" />
                      <p className="text-lg font-medium">No customers found</p>
                      <p>
                        {searchTerm 
                          ? "Try adjusting your search terms" 
                          : "Get started by adding your first customer"
                        }
                      </p>
                      {!searchTerm && (
                        <Button onClick={handleAdd} className="mt-2">
                          <Icons.plus className="mr-2 h-4 w-4" />
                          Add Customer
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((customer) => (
                  <TableRow key={customer.id} className="group hover:bg-muted/50">
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span className="font-semibold">{customer.name}</span>
                        {customer.email && (
                          <span className="text-sm text-muted-foreground">
                            {customer.email}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Icons.phone className="h-3 w-3 text-muted-foreground" />
                        {customer.phone}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      <div className="truncate" title={customer.address}>
                        {customer.address}
                      </div>
                    </TableCell>
                    <TableCell>
                      {customer.kraPin ? (
                        <Badge variant="secondary" className="font-mono text-xs">
                          {customer.kraPin}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">
                          Not provided
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {customer.contactPerson ? (
                        <span className="text-sm">{customer.contactPerson}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(customer)}
                          title="Edit customer"
                        >
                          <Icons.edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(customer)}
                          title="Delete customer"
                        >
                          <Icons.trash className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modals */}
      <CustomerForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        customer={selectedCustomer}
        onSuccess={handleFormSuccess}
      />

      <DeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        customer={selectedCustomer}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
}