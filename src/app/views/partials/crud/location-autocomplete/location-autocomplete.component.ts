import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { of, Subject, Subscription } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { LocalitiesService, Locality, SelectedLocation } from 'src/app/core/master-data';

@Component({
  selector: 'app-location-autocomplete',
  templateUrl: './location-autocomplete.component.html',
  styleUrls: ['./location-autocomplete.component.scss'],
})
export class LocationAutocompleteComponent implements OnInit, OnDestroy {
  @Input() cityId?: string;
  @Input() placeholder: string = 'Search city, locality, or tech park...';
  @Input() initialValue: string = '';
  @Output() locationSelected = new EventEmitter<SelectedLocation>();

  query: string = '';
  loading: boolean = false;
  isOpen: boolean = false;
  errorMessage: string = '';

  cityMatches: Locality[] = [];
  localityMatches: Locality[] = [];

  private search$ = new Subject<string>();
  private sub?: Subscription;

  constructor(
    private localitiesService: LocalitiesService,
    private elRef: ElementRef,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (this.initialValue) {
      this.query = this.initialValue;
    }

    this.sub = this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap((term) => {
          this.errorMessage = '';
          if (term.trim().length < 2) {
            this.cityMatches = [];
            this.localityMatches = [];
            this.isOpen = false;
            this.loading = false;
            this.cdr.markForCheck();
          } else {
            this.loading = true;
            this.cdr.markForCheck();
          }
        }),
        switchMap((term) => {
          const trimmed = term.trim();
          if (trimmed.length < 2) {
            return of(null);
          }
          return this.localitiesService.autocomplete(trimmed, this.cityId).pipe(
            catchError(() => {
              this.errorMessage = 'Unable to fetch locations. Please try again.';
              return of([]);
            })
          );
        })
      )
      .subscribe((results) => {
        this.loading = false;
        if (results === null) {
          return;
        }
        this.groupResults(results || [], this.query);
        this.isOpen = true;
        this.cdr.detectChanges();
      });
  }

  ngOnDestroy(): void {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
      this.cdr.markForCheck();
    }
  }

  onInputChange(value: string): void {
    this.query = value;
    this.search$.next(value);
  }

  onFocus(): void {
    if (this.cityMatches.length > 0 || this.localityMatches.length > 0) {
      this.isOpen = true;
    }
  }

  selectCity(item: Locality): void {
    this.query = item.cityName || '';
    this.isOpen = false;
    this.locationSelected.emit({
      cityId: String(item.cityId || ''),
      localityId: null,
      cityName: item.cityName || '',
      localityName: '',
      coordinates: item.location?.coordinates || [0, 0],
    });
    this.cdr.markForCheck();
  }

  selectLocality(item: Locality): void {
    this.query = item.cityName ? `${item.name}, ${item.cityName}` : item.name || '';
    this.isOpen = false;
    this.locationSelected.emit({
      cityId: String(item.cityId || ''),
      localityId: item._id ? String(item._id) : null,
      cityName: item.cityName || '',
      localityName: item.name || '',
      coordinates: item.location?.coordinates || [0, 0],
    });
    this.cdr.markForCheck();
  }

  private groupResults(items: Locality[], rawQuery: string): void {
    const lower = rawQuery.trim().toLowerCase();
    const cityMap = new Map<string, Locality>();

    for (const item of items) {
      const cId = String(item.cityId || '');
      const cName = (item.cityName || '').toLowerCase();
      if (cId && cName.includes(lower) && !cityMap.has(cId)) {
        cityMap.set(cId, item);
      }
    }

    this.cityMatches = Array.from(cityMap.values());
    this.localityMatches = items;
  }
}
