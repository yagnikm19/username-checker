import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UsernameChecker } from './components/username-checker/username-checker';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, UsernameChecker],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}
