import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../components/page-header/page-header';
import { Tractor } from './recognize-the-tractor';
import vehicles from './vehicles.json';

interface GameState {
  currentTractor: Tractor;
  options: Tractor[];
  score: number;
  answered: number;
  feedback: 'correct' | 'incorrect' | null;
}

@Component({
  selector: 'app-tractor-game',
  standalone: true,
  imports: [CommonModule, PageHeader, RouterLink],
  templateUrl: './tractor-game.html',
  styleUrl: './tractor-game.css',
})
export class TractorGame {
  private tractorsWithImages = vehicles.filter((t) => t.image);
  private gameState = signal<GameState | null>(null);

  gameState$ = this.gameState;
  score = computed(() => this.gameState()?.score ?? 0);
  answered = computed(() => this.gameState()?.answered ?? 0);
  accuracy = computed(() => {
    const answered = this.answered();
    return answered > 0 ? Math.round((this.score() / answered) * 100) : 0;
  });

  constructor() {
    this.startNewGame();
  }

  private startNewGame(): void {
    const currentTractor = this.getRandomTractor();
    const options = this.generateOptions(currentTractor);

    this.gameState.set({
      currentTractor,
      options,
      score: 0,
      answered: 0,
      feedback: null,
    });
  }

  private getRandomTractor(): Tractor {
    return this.tractorsWithImages[Math.floor(Math.random() * this.tractorsWithImages.length)];
  }

  private generateOptions(correct: Tractor): Tractor[] {
    const wrongOptions = this.tractorsWithImages
      .filter((t) => t.id !== correct.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const all = [correct, ...wrongOptions].sort(() => Math.random() - 0.5);
    return all;
  }

  selectOption(selected: Tractor): void {
    const state = this.gameState();
    if (!state || state.feedback) return;

    const isCorrect = selected.id === state.currentTractor.id;

    this.gameState.update((s) => ({
      ...s!,
      score: s!.score + (isCorrect ? 1 : 0),
      answered: s!.answered + 1,
      feedback: isCorrect ? 'correct' : 'incorrect',
    }));

    setTimeout(() => this.nextQuestion(), 1500);
  }

  private nextQuestion(): void {
    const currentTractor = this.getRandomTractor();
    const options = this.generateOptions(currentTractor);

    this.gameState.update((s) => ({
      ...s!,
      currentTractor,
      options,
      feedback: null,
    }));
  }

  restartGame(): void {
    this.startNewGame();
  }

  getTractorLabel(tractor: Tractor): string {
    return `${tractor.brand} ${tractor.model}`;
  }
}
