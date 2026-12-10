
import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterOutlet } from '@angular/router';
import { BreadCrumbsComponent } from './components/bread-crumbs/bread-crumbs.component';
import { CommonModule } from '@angular/common';

@Component({
	selector: 'app-root',
	imports: [RouterOutlet, BreadCrumbsComponent, MatToolbarModule, CommonModule],
	templateUrl: './app.component.html',
	styleUrls: [ './app.component.css' ]
})
export class AppComponent {
	title = 'angular-pokemon-pokedex';
}
