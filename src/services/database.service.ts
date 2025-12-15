import Database from "better-sqlite3";
import { Pokemon, Deck } from "../models/types";

class DatabaseService {
  private db: Database.Database;

  constructor() {
    this.db = new Database(":memory:");
    this.initializeTables();
  }

  private initializeTables(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS decks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
      );

      CREATE TABLE IF NOT EXISTS pokemons (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        moves TEXT NOT NULL,
        sprite TEXT NOT NULL,
        deckId INTEGER,
        FOREIGN KEY (deckId) REFERENCES decks(id) ON DELETE SET NULL
      );
    `);
  }

  // Deck operations
  createDeck(name: string): Deck {
    const stmt = this.db.prepare("INSERT INTO decks (name) VALUES (?)");
    const info = stmt.run(name);
    return { id: info.lastInsertRowid as number, name };
  }

  getDeck(id: number): Deck | null {
    const stmt = this.db.prepare("SELECT * FROM decks WHERE id = ?");
    return stmt.get(id) as Deck | undefined || null;
  }

  getAllDecks(): Deck[] {
    const stmt = this.db.prepare("SELECT * FROM decks");
    return stmt.all() as Deck[];
  }

  updateDeck(id: number, name: string): Deck | null {
    const stmt = this.db.prepare("UPDATE decks SET name = ? WHERE id = ?");
    stmt.run(name, id);
    return this.getDeck(id);
  }

  deleteDeck(id: number): boolean {
    const stmt = this.db.prepare("DELETE FROM decks WHERE id = ?");
    const info = stmt.run(id);
    return (info.changes ?? 0) > 0;
  }

  // Pokemon operations
  createPokemon(pokemon: Pokemon): Pokemon {
    const stmt = this.db.prepare(
      "INSERT INTO pokemons (id, name, moves, sprite, deckId) VALUES (?, ?, ?, ?, ?)"
    );
    const movesJson = JSON.stringify(pokemon.moves);
    stmt.run(pokemon.id, pokemon.name, movesJson, pokemon.sprite, pokemon.deckId || null);
    return pokemon;
  }

  getPokemon(id: number): Pokemon | null {
    const stmt = this.db.prepare("SELECT * FROM pokemons WHERE id = ?");
    const row = stmt.get(id) as any;
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      moves: JSON.parse(row.moves),
      sprite: row.sprite,
      deckId: row.deckId,
    };
  }

  getAllPokemons(): Pokemon[] {
    const stmt = this.db.prepare("SELECT * FROM pokemons");
    return (stmt.all() as any[]).map((row) => ({
      id: row.id,
      name: row.name,
      moves: JSON.parse(row.moves),
      sprite: row.sprite,
      deckId: row.deckId,
    }));
  }

  updatePokemon(id: number, updates: Partial<Omit<Pokemon, "id">>): Pokemon | null {
    const pokemon = this.getPokemon(id);
    if (!pokemon) return null;

    const updated = { ...pokemon, ...updates };
    const stmt = this.db.prepare(
      "UPDATE pokemons SET name = ?, moves = ?, sprite = ?, deckId = ? WHERE id = ?"
    );
    stmt.run(updated.name, JSON.stringify(updated.moves), updated.sprite, updated.deckId || null, id);
    return this.getPokemon(id);
  }

  deletePokemon(id: number): boolean {
    const stmt = this.db.prepare("DELETE FROM pokemons WHERE id = ?");
    const info = stmt.run(id);
    return (info.changes ?? 0) > 0;
  }

  // Deck-Pokemon relationship
  getPokemonsByDeck(deckId: number): Pokemon[] {
    const stmt = this.db.prepare("SELECT * FROM pokemons WHERE deckId = ?");
    return (stmt.all(deckId) as any[]).map((row) => ({
      id: row.id,
      name: row.name,
      moves: JSON.parse(row.moves),
      sprite: row.sprite,
      deckId: row.deckId,
    }));
  }

  assignPokemonToDeck(pokemonId: number, deckId: number): Pokemon | null {
    const stmt = this.db.prepare("UPDATE pokemons SET deckId = ? WHERE id = ?");
    stmt.run(deckId, pokemonId);
    return this.getPokemon(pokemonId);
  }

  removePokemonFromDeck(pokemonId: number): Pokemon | null {
    const stmt = this.db.prepare("UPDATE pokemons SET deckId = NULL WHERE id = ?");
    stmt.run(pokemonId);
    return this.getPokemon(pokemonId);
  }

  getDb(): Database.Database {
    return this.db;
  }
}

export const dbService = new DatabaseService();
