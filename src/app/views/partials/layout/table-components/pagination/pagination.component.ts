import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss']
})
export class PaginationComponent implements OnChanges {
  @Input() page: number = 1;
  @Output() pageChange: EventEmitter<number> = new EventEmitter<number>();

  @Input() pageSize: number = 5;
  @Input() totalItems: number = 0;
  @Input() collectionSize: number = 0; // alias for totalItems
  @Input() maxSize: number = 5;
  @Input() showPrevNext: boolean = true;
  @Input() hidePrevOnFirstPage: boolean = true;
  @Input() disabled: boolean = false;
  @Input() theme: 'auto' | 'light' | 'dark' = 'auto';

  pages: (number | string)[] = [];
  totalPages: number = 1;

  ngOnChanges(changes: SimpleChanges): void {
    this.calculatePages();
  }

  get effectiveTotal(): number {
    return this.totalItems || this.collectionSize || 0;
  }

  calculatePages(): void {
    const total = this.effectiveTotal;
    const size = this.pageSize > 0 ? this.pageSize : 5;
    this.totalPages = Math.max(1, Math.ceil(total / size));

    // Ensure current page is within valid range
    if (this.page < 1) {
      this.page = 1;
    } else if (this.page > this.totalPages) {
      this.page = this.totalPages;
    }

    const pages: (number | string)[] = [];
    const max = this.maxSize || 5;

    if (this.totalPages <= max + 2) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      let start = Math.max(1, this.page - Math.floor(max / 2));
      let end = start + max - 1;

      if (end >= this.totalPages) {
        end = this.totalPages;
        start = Math.max(1, end - max + 1);
      }

      if (start > 1) {
        pages.push(1);
        if (start > 2) {
          pages.push('...');
        }
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (end < this.totalPages) {
        if (end < this.totalPages - 1) {
          pages.push('...');
        }
        pages.push(this.totalPages);
      }
    }

    this.pages = pages;
  }

  setPage(targetPage: number | string): void {
    if (typeof targetPage !== 'number' || targetPage === this.page || this.disabled) {
      return;
    }
    if (targetPage >= 1 && targetPage <= this.totalPages) {
      this.page = targetPage;
      this.calculatePages();
      this.pageChange.emit(this.page);
    }
  }

  prevPage(): void {
    if (this.page > 1 && !this.disabled) {
      this.setPage(this.page - 1);
    }
  }

  nextPage(): void {
    if (this.page < this.totalPages && !this.disabled) {
      this.setPage(this.page + 1);
    }
  }
}
