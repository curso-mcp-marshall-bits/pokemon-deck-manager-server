import { Pokemon } from "../models/types";

const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/pokemon";

interface PokemonAPIResponse {
  id: number;
  name: string;
  moves: Array<{
    move: {
      name: string;
    };
  }>;
  sprites: {
    front_default: string;
  };
}

export class PokeAPIService {
  async fetchPokemon(nameOrId: string | number): Promise<Pokemon> {
    try {
      const response = await fetch(`${POKEAPI_BASE_URL}/${nameOrId}`);
      
      if (!response.ok) {
        throw new Error(`Pokemon not found: ${nameOrId}`);
      }

      const data = await response.json() as PokemonAPIResponse;

      // Get first 5 moves (only names)
      const moves: string[] = data.moves.slice(0, 5).map((m) => m.move.name);

      return {
        id: data.id,
        name: data.name,
        moves,
        sprite: data.sprites.front_default || "",
      };
    } catch (error) {
      throw new Error(`Pokemon not found: ${nameOrId}`);
    }
  }
}

export const pokeAPIService = new PokeAPIService();
