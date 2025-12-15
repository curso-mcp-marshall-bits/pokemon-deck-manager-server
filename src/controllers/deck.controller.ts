import { Request, Response } from "express";
import { dbService } from "../services/database.service";

export class DeckController {
  // POST /decks - Create a new deck
  createDeck(req: Request, res: Response): void {
    try {
      const { name } = req.body;

      if (!name) {
        res.status(400).json({ error: "name is required" });
        return;
      }

      const deck = dbService.createDeck(name);
      res.status(201).json(deck);
    } catch (error: any) {
      if (error.message.includes("UNIQUE constraint failed")) {
        res.status(409).json({ error: "Deck name already exists" });
      } else {
        res.status(500).json({ error: error.message || "Internal server error" });
      }
    }
  }

  // GET /decks - Get all decks
  getAllDecks(req: Request, res: Response): void {
    try {
      const decks = dbService.getAllDecks();
      const decksWithPokemons = decks.map((deck) => ({
        ...deck,
        pokemons: dbService.getPokemonsByDeck(deck.id),
      }));
      res.status(200).json(decksWithPokemons);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // GET /decks/:id - Get deck by ID with pokemons
  getDeck(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const deck = dbService.getDeck(parseInt(id));

      if (!deck) {
        res.status(404).json({ error: "Deck not found" });
        return;
      }

      const pokemons = dbService.getPokemonsByDeck(deck.id);
      res.status(200).json({ ...deck, pokemons });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // PUT /decks/:id - Update deck name
  updateDeck(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const { name } = req.body;

      if (!name) {
        res.status(400).json({ error: "name is required" });
        return;
      }

      const updated = dbService.updateDeck(parseInt(id), name);

      if (!updated) {
        res.status(404).json({ error: "Deck not found" });
        return;
      }

      const pokemons = dbService.getPokemonsByDeck(updated.id);
      res.status(200).json({ ...updated, pokemons });
    } catch (error: any) {
      if (error.message.includes("UNIQUE constraint failed")) {
        res.status(409).json({ error: "Deck name already exists" });
      } else {
        res.status(500).json({ error: error.message || "Internal server error" });
      }
    }
  }

  // DELETE /decks/:id - Delete entire deck
  deleteDeck(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const deleted = dbService.deleteDeck(parseInt(id));

      if (!deleted) {
        res.status(404).json({ error: "Deck not found" });
        return;
      }

      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // POST /decks/:deckId/pokemons/:pokemonId - Add pokemon to deck
  addPokemonToDeck(req: Request, res: Response): void {
    try {
      const { deckId, pokemonId } = req.params;

      // Check if deck exists
      const deck = dbService.getDeck(parseInt(deckId));
      if (!deck) {
        res.status(404).json({ error: "Deck not found" });
        return;
      }

      // Check if pokemon exists
      const pokemon = dbService.getPokemon(parseInt(pokemonId));
      if (!pokemon) {
        res.status(404).json({ error: "Pokemon not found" });
        return;
      }

      // Check if pokemon already in a deck
      if (pokemon.deckId) {
        res.status(409).json({ error: "Pokemon is already in a deck" });
        return;
      }

      // Check if deck has space (max 5 pokemons)
      const currentPokemons = dbService.getPokemonsByDeck(parseInt(deckId));
      if (currentPokemons.length >= 5) {
        res.status(400).json({ error: "Deck is full (max 5 pokemons)" });
        return;
      }

      // Assign pokemon to deck
      const updated = dbService.assignPokemonToDeck(parseInt(pokemonId), parseInt(deckId));
      res.status(200).json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // DELETE /decks/:deckId/pokemons/:pokemonId - Remove pokemon from deck
  removePokemonFromDeck(req: Request, res: Response): void {
    try {
      const { deckId, pokemonId } = req.params;

      // Check if pokemon exists and belongs to deck
      const pokemon = dbService.getPokemon(parseInt(pokemonId));
      if (!pokemon) {
        res.status(404).json({ error: "Pokemon not found" });
        return;
      }

      if (pokemon.deckId !== parseInt(deckId)) {
        res.status(400).json({ error: "Pokemon is not in this deck" });
        return;
      }

      // Remove pokemon from deck
      const updated = dbService.removePokemonFromDeck(parseInt(pokemonId));
      res.status(200).json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  }
}

export const deckController = new DeckController();
