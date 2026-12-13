import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Subject } from 'rxjs'; // <-- NOVO: Necessário para limpeza de memória
import { ActivatedRoute, NavigationEnd, Router, RouterModule } from '@angular/router';
import { distinctUntilChanged } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

import { PokemonFormattingService } from '../../services/pokemon-formatting.service';
import { BreadCrumb } from '../../interfaces';

@Component({
	standalone: true,
	selector: 'app-bread-crumbs',
	imports: [MatIconModule, RouterModule, CommonModule],
	templateUrl: './bread-crumbs.component.html',
	styleUrls: ['./bread-crumbs.component.scss'],
})
export class BreadCrumbsComponent implements OnInit, OnDestroy {
	private destroy$ = new Subject<void>();
	public breadcrumbs: BreadCrumb[] = [];

	constructor(
		private route: Router,
		private format: PokemonFormattingService,
		private activatedRoute: ActivatedRoute,
		private cdr: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.route.events
			.pipe(
				takeUntil(this.destroy$),
				filter((event) => event instanceof NavigationEnd),
				distinctUntilChanged(),
			)
			.subscribe(() => {
				this.breadcrumbs = this.buildBreadCrumb(this.activatedRoute);
				this.cdr.detectChanges();
			});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	buildBreadCrumb(router: ActivatedRoute): BreadCrumb[] {
		const route = router.firstChild;
		const path = route?.routeConfig && route.routeConfig.data ? route.routeConfig.path : '';
		const urls = path?.split('/').filter((rec) => rec);

		if (urls == null) {
			return [];
		}

		var breadcrumbsUrls = urls.map<BreadCrumb>((rec, index) => {
			let label: string = this.format.getFormattedPokemonName(rec);
			let url: string = urls.filter((u, i) => i <= index).join('/');

			console.log({ label, url });

			if (rec.startsWith(':') && !!router.snapshot) {
				const paramName = rec.split(':')[1];

				url = url?.replace(
					rec as string,
					route?.snapshot.params[paramName as string],
				) as string;

				label = route?.snapshot.params[paramName as string];
				label = this.format.getFormattedPokemonName(label);
			}

			return { label, url };
		});

		return breadcrumbsUrls;
	}
}
