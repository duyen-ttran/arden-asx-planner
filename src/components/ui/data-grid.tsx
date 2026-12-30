import * as React from 'react'
import * as Popover from '@radix-ui/react-popover'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Minus,
  Search,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export type SortDirection = 'asc' | 'desc'

export interface DataGridColumn<T> {
  id: string
  header: string
  align?: 'left' | 'right' | 'center'
  sortable?: boolean
  defaultSortDir?: SortDirection
  sortValue?: (row: T) => string | number
  cell: (row: T) => React.ReactNode
  headerMaxWidth?: string
  headerClassName?: string
  cellClassName?: string
}

export interface DataGridFacetOption {
  value: string
  label: string
  count?: number
}

export interface DataGridFacetFilter {
  id: string
  label: string
  options: DataGridFacetOption[]
  selected: string[]
  onChange: (next: string[]) => void
}

export interface DataGridLabels {
  rowsPerPage: string
  showingRange: (start: number, end: number, total: number) => string
  selectedCount: (n: number) => string
  resetFilters: string
  clearSelection: string
  selectAll: string
  selectRow: string
  firstPage: string
  prevPage: string
  nextPage: string
  lastPage: string
  pageOf: (page: number, total: number) => string
}

export interface TableHeaderCellProps {
  label: string
  align?: 'left' | 'right' | 'center'
  sortable?: boolean
  sortDir?: SortDirection | null
  onSort?: () => void
  maxWidthClass?: string
  className?: string
}

function SortGlyph({ dir }: { dir?: SortDirection | null }) {
  if (dir === 'asc') return <ArrowUp className="size-3 shrink-0 text-foreground" aria-hidden="true" />
  if (dir === 'desc') return <ArrowDown className="size-3 shrink-0 text-foreground" aria-hidden="true" />
  return <ArrowUpDown className="size-3 shrink-0 opacity-40" aria-hidden="true" />
}

export function TableHeaderCell({
  label,
  align = 'left',
  sortable = false,
  sortDir = null,
  onSort,
  maxWidthClass = 'max-w-[130px]',
  className,
}: TableHeaderCellProps) {
  const alignClass =
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'
  const ariaSort =
    sortable
      ? sortDir === 'asc'
        ? 'ascending'
        : sortDir === 'desc'
          ? 'descending'
          : 'none'
      : undefined

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={cn(
        'whitespace-nowrap px-3 py-2.5 align-middle text-xs font-medium text-muted-foreground',
        alignClass,
        className
      )}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          {sortable ? (
            <button
              type="button"
              onClick={onSort}
              className={cn(
                'inline-flex min-w-0 max-w-full cursor-pointer items-center gap-1 whitespace-nowrap rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                align === 'right' && 'ml-auto justify-end',
                align === 'center' && 'mx-auto justify-center',
                maxWidthClass
              )}
            >
              <span className="truncate">{label}</span>
              <SortGlyph dir={sortDir} />
            </button>
          ) : (
            <span
              tabIndex={0}
              className={cn(
                'inline-block min-w-0 max-w-full truncate align-middle rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                maxWidthClass
              )}
            >
              {label}
            </span>
          )}
        </TooltipTrigger>
        <TooltipContent side="top">{label}</TooltipContent>
      </Tooltip>
    </th>
  )
}

function GridCheckbox({
  checked,
  indeterminate = false,
  onToggle,
  ariaLabel,
}: {
  checked: boolean
  indeterminate?: boolean
  onToggle: () => void
  ariaLabel: string
}) {
  const state = indeterminate ? 'mixed' : checked
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={state}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className={cn(
        'inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
        checked || indeterminate
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-input bg-card hover:border-foreground/50'
      )}
    >
      {indeterminate ? (
        <Minus className="size-3" strokeWidth={2.5} aria-hidden="true" />
      ) : checked ? (
        <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />
      ) : null}
    </button>
  )
}

function FacetFilterPopover({ filter }: { filter: DataGridFacetFilter }) {
  const toggleValue = (val: string) => {
    const exists = filter.selected.includes(val)
    filter.onChange(exists ? filter.selected.filter((v) => v !== val) : [...filter.selected, val])
  }

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button
          id={`grid-filter-${filter.id}`}
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            'whitespace-nowrap',
            filter.selected.length > 0 && 'border-foreground/30 bg-accent/50'
          )}
        >
          <span>{filter.label}</span>
          {filter.selected.length > 0 && (
            <Badge variant="secondary" className="ml-0.5 rounded px-1.5 py-0 text-[11px] font-medium tabular-nums">
              {filter.selected.length}
            </Badge>
          )}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="z-50 min-w-[180px] rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none"
        >
          <div className="space-y-0.5" role="group" aria-label={filter.label}>
            {filter.options.map((opt) => {
              const isSelected = filter.selected.includes(opt.value)
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="checkbox"
                  aria-checked={isSelected}
                  onClick={() => toggleValue(opt.value)}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors',
                    isSelected
                      ? 'bg-accent font-medium text-foreground'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                  )}
                >
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border',
                        isSelected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-input bg-card'
                      )}
                    >
                      {isSelected && <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />}
                    </span>
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {opt.count != null && (
                    <span className="shrink-0 tabular-nums text-muted-foreground">{opt.count}</span>
                  )}
                </button>
              )
            })}
          </div>
          {filter.selected.length > 0 && (
            <div className="mt-1 border-t border-border pt-1">
              <button
                type="button"
                onClick={() => filter.onChange([])}
                className="w-full cursor-pointer rounded-md px-2 py-1 text-center text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {filter.label} — 0
              </button>
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

export interface DataGridProps<T> {
  data: T[]
  columns: DataGridColumn<T>[]
  getRowId: (row: T) => string
  caption: string
  defaultSort?: { id: string; dir: SortDirection } | null
  search?: {
    id?: string
    value: string
    onChange: (value: string) => void
    placeholder: string
    rightSlot?: React.ReactNode
    onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>
  }
  filters?: DataGridFacetFilter[]
  hasActiveFilters?: boolean
  onResetFilters?: () => void
  toolbarRight?: React.ReactNode
  enableRowSelection?: boolean
  renderSelectionActions?: (selectedRows: T[], clearSelection: () => void) => React.ReactNode
  defaultPageSize?: number
  pageSizeOptions?: number[]
  onRowClick?: (row: T) => void
  emptyState?: React.ReactNode
  labels: DataGridLabels
  className?: string
  paginationIdPrefix?: string
}

export function DataGrid<T>({
  data,
  columns,
  getRowId,
  caption,
  defaultSort = null,
  search,
  filters,
  hasActiveFilters = false,
  onResetFilters,
  toolbarRight,
  enableRowSelection = false,
  renderSelectionActions,
  defaultPageSize = 10,
  pageSizeOptions = [10, 20, 50],
  onRowClick,
  emptyState,
  labels,
  className,
  paginationIdPrefix = 'grid',
}: DataGridProps<T>) {
  const [sortState, setSortState] = React.useState<{ id: string; dir: SortDirection } | null>(defaultSort)
  const [pageSize, setPageSize] = React.useState<number>(defaultPageSize)
  const [pageIndex, setPageIndex] = React.useState<number>(0)
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(() => new Set())

  const sortedData = React.useMemo(() => {
    if (!sortState) return data
    const col = columns.find((c) => c.id === sortState.id)
    if (!col || !col.sortValue) return data
    const getter = col.sortValue
    return [...data].sort((a, b) => {
      const va = getter(a)
      const vb = getter(b)
      if (typeof va === 'string' && typeof vb === 'string') {
        return sortState.dir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      }
      const na = Number(va)
      const nb = Number(vb)
      return sortState.dir === 'asc' ? na - nb : nb - na
    })
  }, [columns, data, sortState])

  const totalRows = sortedData.length
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize))
  const safePage = Math.min(pageIndex, totalPages - 1)
  const startIdx = safePage * pageSize
  const pageRows = sortedData.slice(startIdx, startIdx + pageSize)
  const displayStart = totalRows === 0 ? 0 : startIdx + 1
  const displayEnd = Math.min(totalRows, startIdx + pageSize)

  const currentDataIds = React.useMemo(() => new Set(data.map(getRowId)), [data, getRowId])
  const selectedRows = React.useMemo(
    () => sortedData.filter((row) => selectedIds.has(getRowId(row))),
    [getRowId, selectedIds, sortedData]
  )

  const pageRowIds = pageRows.map(getRowId)
  const selectedOnPageCount = pageRowIds.filter((id) => selectedIds.has(id) && currentDataIds.has(id)).length
  const allOnPageSelected = pageRowIds.length > 0 && selectedOnPageCount === pageRowIds.length
  const someOnPageSelected = selectedOnPageCount > 0 && !allOnPageSelected

  const handleSortToggle = (col: DataGridColumn<T>) => {
    const firstDir: SortDirection = col.defaultSortDir ?? (col.align === 'right' ? 'desc' : 'asc')
    const secondDir: SortDirection = firstDir === 'asc' ? 'desc' : 'asc'
    setSortState((prev) => {
      if (!prev || prev.id !== col.id) return { id: col.id, dir: firstDir }
      if (prev.dir === firstDir) return { id: col.id, dir: secondDir }
      return null
    })
    setPageIndex(0)
  }

  const toggleAllOnPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (allOnPageSelected) {
        for (const id of pageRowIds) next.delete(id)
      } else {
        for (const id of pageRowIds) next.add(id)
      }
      return next
    })
  }

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const clearSelection = () => setSelectedIds(new Set())

  const showToolbar = Boolean(search || (filters && filters.length > 0) || toolbarRight)

  return (
    <div className={cn('space-y-3', className)}>
      {showToolbar && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            {search && (
              <div className="relative w-full max-w-xs sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id={search.id}
                  type="search"
                  value={search.value}
                  onChange={(e) => {
                    search.onChange(e.target.value)
                    setPageIndex(0)
                  }}
                  onKeyDown={search.onKeyDown}
                  placeholder={search.placeholder}
                  className="h-8 w-full rounded-lg border border-input bg-card pl-9 pr-8 text-xs text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
                />
                {search.rightSlot}
              </div>
            )}

            {filters &&
              filters.map((filter) => (
                <FacetFilterPopover
                  key={filter.id}
                  filter={{
                    ...filter,
                    onChange: (next) => {
                      filter.onChange(next)
                      setPageIndex(0)
                    },
                  }}
                />
              ))}

            {hasActiveFilters && onResetFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  onResetFilters()
                  setPageIndex(0)
                }}
              >
                {labels.resetFilters}
              </Button>
            )}
          </div>

          {toolbarRight && <div className="flex shrink-0 items-center gap-2">{toolbarRight}</div>}
        </div>
      )}

      {enableRowSelection && selectedRows.length > 0 && (
        <div
          role="region"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/70 px-3.5 py-2 text-xs"
        >
          <span className="font-medium text-foreground tabular-nums">
            {labels.selectedCount(selectedRows.length)}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {renderSelectionActions?.(selectedRows, clearSelection)}
            <Button type="button" variant="ghost" size="xs" onClick={clearSelection}>
              {labels.clearSelection}
            </Button>
          </div>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead className="border-b border-border bg-muted/50">
              <tr>
                {enableRowSelection && (
                  <th scope="col" className="w-10 min-w-[40px] whitespace-nowrap py-2.5 pl-4 pr-1 text-left align-middle">
                    <GridCheckbox
                      checked={allOnPageSelected}
                      indeterminate={someOnPageSelected}
                      onToggle={toggleAllOnPage}
                      ariaLabel={labels.selectAll}
                    />
                  </th>
                )}
                {columns.map((col) => (
                  <TableHeaderCell
                    key={col.id}
                    label={col.header}
                    align={col.align}
                    sortable={col.sortable}
                    sortDir={sortState?.id === col.id ? sortState.dir : null}
                    onSort={() => handleSortToggle(col)}
                    maxWidthClass={col.headerMaxWidth}
                    className={col.headerClassName}
                  />
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {pageRows.map((row) => {
                const rowId = getRowId(row)
                const isSelected = selectedIds.has(rowId)
                return (
                  <tr
                    key={rowId}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    data-selected={isSelected || undefined}
                    className={cn(
                      'transition-colors hover:bg-accent/45',
                      onRowClick && 'cursor-pointer',
                      isSelected && 'bg-accent/35'
                    )}
                  >
                    {enableRowSelection && (
                      <td className="w-10 min-w-[40px] py-3 pl-4 pr-1 align-middle" onClick={(e) => e.stopPropagation()}>
                        <GridCheckbox
                          checked={isSelected}
                          onToggle={() => toggleRow(rowId)}
                          ariaLabel={`${labels.selectRow}: ${rowId}`}
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.id}
                        className={cn(
                          'px-3 py-3 align-middle',
                          col.align === 'right' && 'text-right',
                          col.align === 'center' && 'text-center',
                          col.cellClassName
                        )}
                      >
                        {col.cell(row)}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>

          {totalRows === 0 && emptyState}
        </div>

        {/* ReUI Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-2.5 text-xs text-muted-foreground">
          <div className="tabular-nums">{labels.showingRange(displayStart, displayEnd, totalRows)}</div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor={`${paginationIdPrefix}-page-size`} className="whitespace-nowrap">
                {labels.rowsPerPage}
              </label>
              <select
                id={`${paginationIdPrefix}-page-size`}
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setPageIndex(0)
                }}
                className="h-7 cursor-pointer rounded-md border border-input bg-card px-2 text-xs font-medium tabular-nums text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <span className="whitespace-nowrap font-medium tabular-nums text-foreground">
              {labels.pageOf(safePage + 1, totalPages)}
            </span>

            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => setPageIndex(0)}
                disabled={safePage <= 0}
                aria-label={labels.firstPage}
              >
                <ChevronsLeft />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                disabled={safePage <= 0}
                aria-label={labels.prevPage}
              >
                <ChevronLeft />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
                disabled={safePage >= totalPages - 1}
                aria-label={labels.nextPage}
              >
                <ChevronRight />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => setPageIndex(totalPages - 1)}
                disabled={safePage >= totalPages - 1}
                aria-label={labels.lastPage}
              >
                <ChevronsRight />
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
