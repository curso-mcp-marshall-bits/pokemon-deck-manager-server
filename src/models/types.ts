export interface Pokemon {
  id: number;
  name: string;
  moves: string[];
  sprite: string;
  deckId?: number | null;
}

export interface Deck {
  id: number;
  name: string;
}

export interface DeckWithPokemons extends Deck {
  pokemons: Pokemon[];
}
