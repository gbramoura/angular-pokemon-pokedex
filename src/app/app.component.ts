
import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterOutlet } from '@angular/router';
import { BreadCrumbsComponent } from './components/bread-crumbs/bread-crumbs.component';

@Component({
	selector: 'app-root',
	standalone: true,
	imports: [RouterOutlet, BreadCrumbsComponent, MatToolbarModule],
	templateUrl: './app.component.html',
	styleUrls: ['./app.component.scss'],
})
export class AppComponent {
	title = 'angular-pokemon-pokedex';
}
