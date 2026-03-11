"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArticleWithRelations } from "@/types/knowledge";
import { ArticleStatusBadge } from "./article-status-badge";
import { format } from "date-fns";
import Link from "next/link";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export const columns: ColumnDef<ArticleWithRelations>[] = [
  {
    accessorKey: "title",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4 h-8 px-2 font-semibold hover:bg-transparent"
        >
          Título
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const article = row.original;
      return (
        <Link 
          href={`/desk/knowledge/${article.id}`}
          className="font-medium text-primary hover:underline"
        >
          {article.title}
        </Link>
      );
    },
  },
  {
    accessorKey: "category_name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4 h-8 px-2 font-semibold hover:bg-transparent"
        >
          Categoria
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => row.getValue("category_name") || "-",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <ArticleStatusBadge status={row.getValue("status")} />
    ),
  },
  {
    accessorKey: "author_name",
    header: "Autor",
    cell: ({ row }) => row.getValue("author_name") || "-",
  },
  {
    accessorKey: "updated_at",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4 h-8 px-2 font-semibold hover:bg-transparent"
        >
          Data
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue("updated_at"));
      return format(date, "dd/MM/yyyy HH:mm");
    },
  },
  {
    accessorKey: "view_count",
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="-mr-4 h-8 px-2 font-semibold hover:bg-transparent"
          >
            Views
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      const amount = parseInt(row.getValue("view_count"));
      return <div className="text-right font-medium pr-4">{amount}</div>;
    },
  },
];
