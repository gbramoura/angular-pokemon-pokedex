import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideRouter } from '@angular/router';

import { routes } from './routes/routes.config';

bootstrapApplication(AppComponent, {
	providers: [provideRouter(routes)],
}).catch((err) => console.error('Failed to bootstrap application:', err));
