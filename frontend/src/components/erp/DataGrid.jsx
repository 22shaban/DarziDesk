import { useMemo, useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { EmptyState, ErrorState, TableSkeleton } from './States'

export function DataGrid({
  data = [],
  columns = [],
  loading = false,
  error = '',
  onRetry,
  searchPlaceholder = 'Search records...',
  globalFilter: controlledFilter,
  onGlobalFilterChange,
  enableRowSelection = false,
  rowSelection: controlledSelection,
  onRowSelectionChange,
  getRowId = (row) => String(row.id),
  onRowClick,
  selectedRowId,
  filterSlot,
  bulkActions,
  toolbarRight,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or create a new record.',
  emptyActionLabel,
  onEmptyAction,
}) {
  const [sorting, setSorting] = useState([])
  const [internalFilter, setInternalFilter] = useState('')
  const [internalSelection, setInternalSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState({})
  const [colMenuOpen, setColMenuOpen] = useState(false)

  const globalFilter = controlledFilter !== undefined ? controlledFilter : internalFilter
  const setGlobalFilter = onGlobalFilterChange || setInternalFilter

  const rowSelection = controlledSelection !== undefined ? controlledSelection : internalSelection
  const setRowSelection = onRowSelectionChange || setInternalSelection

  const tableColumns = useMemo(() => {
    if (!enableRowSelection) return columns
    const selectCol = {
      id: '_select',
      size: 36,
      enableSorting: false,
      enableHiding: false,
      header: ({ table }) => (
        <input
          type="checkbox"
          aria-label="Select all rows"
          checked={table.getIsAllRowsSelected()}
          onChange={table.getToggleAllRowsSelectedHandler()}
          className="w-3.5 h-3.5 accent-[#18181B] cursor-pointer align-middle"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          aria-label={`Select row ${row.id}`}
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
          onClick={(e) => e.stopPropagation()}
          className="w-3.5 h-3.5 accent-[#18181B] cursor-pointer align-middle"
        />
      ),
    }
    return [selectCol, ...columns]
  }, [columns, enableRowSelection])

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: {
      sorting,
      globalFilter,
      rowSelection,
      columnVisibility,
    },
    getRowId,
    enableRowSelection,
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original)
  const hideableColumns = table.getAllLeafColumns().filter((c) => c.getCanHide())

  return (
    <div className="dd-surface flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="px-3.5 py-2.5 border-b border-[var(--dd-border)] flex flex-wrap items-center justify-between gap-2 bg-[var(--bg-surface)]">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
          <div className="relative w-64 max-w-full">
            <Search className="w-3.5 h-3.5 text-[var(--dd-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder={searchPlaceholder}
              className="dd-input w-full h-8 pl-8 pr-7 text-[12px]"
            />
            {globalFilter && (
              <button
                type="button"
                onClick={() => setGlobalFilter('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--dd-muted)] hover:text-[var(--dd-ink)]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          {filterSlot}
        </div>

        <div className="flex items-center gap-2">
          {hideableColumns.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setColMenuOpen((prev) => !prev)}
                className="dd-btn-outline h-7 px-2.5 text-[11px] inline-flex items-center gap-1.5"
                title="Toggle columns"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>Columns</span>
              </button>
              {colMenuOpen && (
                <div className="dd-popover absolute right-0 mt-1 w-44 p-2 z-30 space-y-1">
                  {hideableColumns.map((col) => (
                    <label
                      key={col.id}
                      className="flex items-center gap-2 px-1.5 py-1 rounded-[2px] text-[12px] hover:bg-[var(--dd-hover)] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={col.getIsVisible()}
                        onChange={col.getToggleVisibilityHandler()}
                        className="w-3.5 h-3.5 accent-[#18181B]"
                      />
                      <span className="truncate">
                        {typeof col.columnDef.header === 'string'
                          ? col.columnDef.header
                          : col.id}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
          {toolbarRight}
        </div>
      </div>

      {/* Contextual Bulk Action Bar */}
      {enableRowSelection && selectedRows.length > 0 && bulkActions && (
        <div className="px-3.5 py-2 border-b border-[var(--dd-border)] bg-[var(--bg-subtle)] text-[var(--dd-ink)] flex items-center justify-between gap-3">
          <span className="text-[12px] font-bold font-mono-num">
            {selectedRows.length} selected
          </span>
          <div className="flex items-center gap-2">
            {bulkActions(selectedRows, () => setRowSelection({}))}
          </div>
        </div>
      )}

      {/* Body */}
      {error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : loading ? (
        <TableSkeleton rows={8} cols={Math.min(columns.length, 6)} />
      ) : table.getRowModel().rows.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      ) : (
        <div className="overflow-x-auto max-h-[calc(100vh-210px)]">
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-10 bg-[var(--bg-subtle)] border-b border-[var(--dd-border)]">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="h-9">
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort()
                    const sorted = header.column.getIsSorted()
                    return (
                      <th
                        key={header.id}
                        style={
                          header.column.columnDef.size
                            ? { width: header.column.columnDef.size }
                            : undefined
                        }
                        className="px-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)] whitespace-nowrap select-none"
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1 hover:text-[var(--dd-ink)] transition-colors"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {sorted === 'asc' ? (
                              <ArrowUp className="w-3 h-3 text-[var(--dd-ink)]" />
                            ) : sorted === 'desc' ? (
                              <ArrowDown className="w-3 h-3 text-[var(--dd-ink)]" />
                            ) : (
                              <ArrowUpDown className="w-3 h-3 opacity-35" />
                            )}
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-[var(--dd-border-soft)]">
              {table.getRowModel().rows.map((row) => {
                const isSelected =
                  selectedRowId !== undefined &&
                  selectedRowId !== null &&
                  String(selectedRowId) === String(row.original.id)
                return (
                  <tr
                    key={row.id}
                    data-row-id={row.original.id}
                    onClick={() => onRowClick && onRowClick(row.original)}
                    tabIndex={onRowClick ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (onRowClick && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault()
                        onRowClick(row.original)
                      }
                    }}
                    className={`h-9.5 transition-colors ${
                      onRowClick ? 'cursor-pointer' : ''
                    } ${
                      isSelected
                        ? 'bg-[var(--bg-subtle)]'
                        : 'hover:bg-[var(--bg-subtle)]/60'
                    }`}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="px-3 text-[12.5px] whitespace-nowrap align-middle"
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer count */}
      {!loading && !error && table.getRowModel().rows.length > 0 && (
        <div className="px-3 py-1.5 border-t border-[var(--dd-border)] bg-[var(--dd-canvas)]/50 flex items-center justify-between text-[11px] font-mono-num text-[var(--dd-muted)]">
          <span>
            Showing {table.getRowModel().rows.length} of {data.length} records
          </span>
        </div>
      )}
    </div>
  )
}
