import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Columns3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { togglePageSelection } from "@/lib/table-selection";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type DataColumn<T> = { key: string; label: string; render: (row: T) => ReactNode };
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  page,
  pageSize,
  total,
  onPageChange,
  selection,
}: {
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  selection?: {
    keys: string[];
    onChange: (keys: string[]) => void;
    actions: ReactNode;
  };
}) {
  const [hidden, setHidden] = useState<string[]>([]);
  const visible = columns.filter((c) => !hidden.includes(c.key));
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const pageKeys = rows.map(rowKey);
  const selectedKeys = new Set(selection?.keys);
  const selectedOnPage = pageKeys.filter((key) => selectedKeys.has(key)).length;
  return (
    <div className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {selection && selection.keys.length > 0 && (
          <div className="mr-auto flex flex-wrap items-center gap-2" role="region" aria-label="Selected row actions">
            <span className="text-sm" role="status">{selection.keys.length} selected</span>
            {selection.actions}
            <Button variant="ghost" size="sm" onClick={() => selection.onChange([])}>Clear selection</Button>
          </div>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Columns3 /> Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {columns.map((c) => (
              <DropdownMenuCheckboxItem
                key={c.key}
                checked={!hidden.includes(c.key)}
                disabled={visible.length === 1 && !hidden.includes(c.key)}
                onCheckedChange={(checked) =>
                  setHidden((h) => (checked ? h.filter((k) => k !== c.key) : [...h, c.key]))
                }
              >
                {c.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              {selection && <TableHead className="w-12">
                <Checkbox aria-label="Select rows on this page" disabled={!pageKeys.length}
                  checked={selectedOnPage === 0 ? false : selectedOnPage === pageKeys.length ? true : "indeterminate"}
                  onCheckedChange={(checked) => selection.onChange(togglePageSelection(selection.keys, pageKeys, checked === true))} />
              </TableHead>}
              {visible.map((c) => (
                <TableHead key={c.key}>{c.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={rowKey(row)} data-state={selectedKeys.has(rowKey(row)) ? "selected" : undefined}>
                {selection && <TableCell className="w-12">
                  <Checkbox aria-label={`Select row ${rowKey(row)}`} checked={selectedKeys.has(rowKey(row))}
                    onCheckedChange={(checked) => selection.onChange(togglePageSelection(selection.keys, [rowKey(row)], checked === true))} />
                </TableCell>}
                {visible.map((c) => (
                  <TableCell key={c.key}>{c.render(row)}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {total} records · Page {page + 1} of {pages}
        </span>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous page"
            disabled={page === 0}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next page"
            disabled={page + 1 >= pages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
