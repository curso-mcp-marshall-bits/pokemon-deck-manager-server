import { Router } from "express";
import { pokemonController } from "../controllers/pokemon.controller";

const router = Router();

// POST /pokemons - Create pokemon from PokéAPI
router.post("/", (req, res) => pokemonController.createPokemon(req, res));

// GET /pokemons - Get all pokemons
router.get("/", (req, res) => pokemonController.getAllPokemons(req, res));

// GET /pokemons/:id - Get pokemon by ID
router.get("/:id", (req, res) => pokemonController.getPokemon(req, res));

// PUT /pokemons/:id - Update pokemon
router.put("/:id", (req, res) => pokemonController.updatePokemon(req, res));

// DELETE /pokemons/:id - Delete pokemon
router.delete("/:id", (req, res) => pokemonController.deletePokemon(req, res));

export default router;
