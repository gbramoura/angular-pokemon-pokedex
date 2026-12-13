import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Component, Input, OnInit } from '@angular/core';

@Component({
	standalone: true,
	selector: 'app-loader',
	templateUrl: './loader.component.html',
	styleUrls: ['./loader.component.scss'],
	imports: [CommonModule, MatProgressSpinnerModule],
})
export class LoaderComponent implements OnInit {
	@Input() isLoading: boolean = false;

	constructor() {}

	ngOnInit(): void {}
}
