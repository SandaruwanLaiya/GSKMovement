import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Main } from './main/main';
import { AuthGuard } from './guard/auth-guard';

export const routes: Routes = [
    {path: '', component: Login},
    {path: 'login', component: Login},
    {path: 'main', component: Main, canActivate: [AuthGuard] }
];
