import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-card-loading',
  templateUrl: './card-loading.component.html',
  styleUrls: ['./card-loading.component.scss']
})
export class CardLoadingComponent implements OnInit {
  @Input() message: string = 'Loading Jobsite data...';

  constructor() { }

  ngOnInit(): void {
  }
}
