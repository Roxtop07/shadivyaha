'use client';

import React from 'react';
import { clsx } from 'clsx';
import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react';

interface Column<T> {
  key: string;
  header: string;
  render?: (item: T, index: number) => React.ReactNode;
  sortable?: boolean;
  className?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  selectedIds?: Set<string>;
  onSelectRow?: (id: string) => void;
  onSelectAll?: () => void;
  onRowClick?: (item: T) => void;
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  selectedIds,
  onSelectRow,
  onSelectAll,
  onRowClick,
  sortKey,
  sortDirection,
  onSort,
  isLoading = false,
  emptyMessage = 'No records found',
  className,
}: TableProps<T>) {
  const isAllSelected = data.length > 0 && selectedIds && data.every(item => selectedIds.has(keyExtractor(item)));
  const isSomeSelected = selectedIds && selectedIds.size > 0 && !isAllSelected;

  return (
    <div className={clsx('w-full overflow-hidden border border-brand-gold-200/60 rounded-xl bg-white shadow-xs', className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-700">
          <thead className="bg-brand-ivory-100/90 text-xs uppercase tracking-wider text-brand-burgundy-900 border-b border-brand-gold-200/80 sticky top-0 z-10 backdrop-blur-xs font-semibold">
            <tr>
              {onSelectRow && (
                <th className="p-3.5 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    ref={el => {
                      if (el) el.indeterminate = Boolean(isSomeSelected);
                    }}
                    onChange={onSelectAll}
                    className="w-4 h-4 rounded text-brand-burgundy-700 focus:ring-brand-burgundy-500 border-gray-300 cursor-pointer"
                  />
                </th>
              )}
              {columns.map(col => (
                <th
                  key={col.key}
                  className={clsx(
                    'p-3.5 whitespace-nowrap',
                    col.sortable && 'cursor-pointer select-none hover:text-brand-burgundy-700',
                    col.className
                  )}
                  onClick={() => col.sortable && onSort?.(col.key)}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col.header}</span>
                    {col.sortable && (
                      <span className="text-gray-400">
                        {sortKey === col.key ? (
                          sortDirection === 'asc' ? (
                            <ChevronUp className="w-3.5 h-3.5 text-brand-burgundy-700" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-brand-burgundy-700" />
                          )
                        ) : (
                          <ChevronsUpDown className="w-3.5 h-3.5" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr>
                <td
                  colSpan={columns.length + (onSelectRow ? 1 : 0)}
                  className="p-8 text-center text-gray-500"
                >
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 rounded-full border-2 border-brand-burgundy-600 border-t-transparent animate-spin" />
                    <span>Loading guest records...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (onSelectRow ? 1 : 0)}
                  className="p-8 text-center text-gray-500 font-medium"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item, index) => {
                const id = keyExtractor(item);
                const isSelected = selectedIds?.has(id);

                return (
                  <tr
                    key={id}
                    onClick={() => onRowClick?.(item)}
                    className={clsx(
                      'transition-colors duration-150',
                      onRowClick && 'cursor-pointer hover:bg-brand-gold-50/40',
                      isSelected && 'bg-brand-burgundy-50/60'
                    )}
                  >
                    {onSelectRow && (
                      <td
                        className="p-3.5 text-center"
                        onClick={e => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onSelectRow(id)}
                          className="w-4 h-4 rounded text-brand-burgundy-700 focus:ring-brand-burgundy-500 border-gray-300 cursor-pointer"
                        />
                      </td>
                    )}
                    {columns.map(col => (
                      <td
                        key={col.key}
                        className={clsx('p-3.5 text-gray-800 whitespace-nowrap', col.className)}
                      >
                        {col.render
                          ? col.render(item, index)
                          : (item as any)[col.key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
