import { Request, Response } from "express";
import { dbService } from "../services/database.service";
import { pokeAPIService } from "../services/pokeapi.service";

export class PokemonController {
  // POST /pokemons - Create a new pokemon from PokéAPI
  async createPokemon(req: Request, res: Response): Promise<void> {
    try {
      const { nameOrId } = req.body;

      if (!nameOrId) {
        res.status(400).json({ error: "nameOrId is required" });
        return;
      }

      // Check if pokemon already exists
      const existing = dbService.getPokemon(
        typeof nameOrId === "number" ? nameOrId : parseInt(nameOrId)
      );
      if (existing) {
        res.status(409).json({ error: "Pokemon already exists" });
        return;
      }

      // Fetch from PokéAPI
      const pokemonData = await pokeAPIService.fetchPokemon(nameOrId);
      
      // Add deckId as null (pokemon without deck initially)
      const pokemon: typeof pokemonData & { deckId?: null } = {
        ...pokemonData,
        deckId: null
      };

      // Save to database
      const saved = dbService.createPokemon(pokemon as any);

      res.status(201).json(saved);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create pokemon" });
    }
  }

  // GET /pokemons - Get all pokemons
  getAllPokemons(req: Request, res: Response): void {
    try {
      const pokemons = dbService.getAllPokemons();
      res.status(200).json(pokemons);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // GET /pokemons/:id - Get pokemon by ID
  getPokemon(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const pokemon = dbService.getPokemon(parseInt(id));

      if (!pokemon) {
        res.status(404).json({ error: "Pokemon not found" });
        return;
      }

      res.status(200).json(pokemon);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // PUT /pokemons/:id - Update pokemon
  updatePokemon(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const { name } = req.body;

      const updated = dbService.updatePokemon(parseInt(id), { name });

      if (!updated) {
        res.status(404).json({ error: "Pokemon not found" });
        return;
      }

      res.status(200).json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // DELETE /pokemons/:id - Delete pokemon
  deletePokemon(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const deleted = dbService.deletePokemon(parseInt(id));

      if (!deleted) {
        res.status(404).json({ error: "Pokemon not found" });
        return;
      }

      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  }
}

export const pokemonController = new PokemonController();
