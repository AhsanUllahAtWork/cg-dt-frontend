"use client";

import { tableFeatures, useTable, type ColumnDef } from "@tanstack/react-table";
import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRecentItemId } from "@/lib/recent-item";
import { cn } from "@/lib/utils";

/** Sorting, filtering and paging happen on the server, so no row-model features are registered. */
export const dataTableFeatures = tableFeatures({});

export type DataColumn<T extends object> = ColumnDef<typeof dataTableFeatures, T, unknown>;

interface DataTableProps<T extends object> {
  rows: T[];
  columns: DataColumn<T>[];
  getRowId: (row: T) => string;
  renderCard: (row: T) => ReactNode;
}

/** A table on large screens and stacked cards below them. */
export function DataTable<T extends object>({ rows, columns, getRowId, renderCard }: DataTableProps<T>) {
  const table = useTable({ features: dataTableFeatures, columns, data: rows, getRowId: (row) => getRowId(row) });

  const recentId = useRecentItemId();

  return (
    <>
      <div className="hidden overflow-x-auto rounded-xl border bg-card xl:block">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead key={header.id}>
                    <table.FlexRender header={header} />
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className={cn(row.id === recentId && "animate-highlight")}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="grid gap-3 md:grid-cols-2 xl:hidden">
        {rows.map((row) => (
          <li key={getRowId(row)} className="min-w-0">
            <Card size="sm" className={cn("h-full", getRowId(row) === recentId && "animate-highlight")}>
              <CardContent>{renderCard(row)}</CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
