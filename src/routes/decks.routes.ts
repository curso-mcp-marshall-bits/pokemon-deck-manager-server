import { Router } from "express";
import { deckController } from "../controllers/deck.controller";

const router = Router();

router.post("/", (req, res) => deckController.createDeck(req, res));

router.get("/", (req, res) => deckController.getAllDecks(req, res));

router.get("/:id", (req, res) => deckController.getDeck(req, res));

router.put("/:id", (req, res) => deckController.updateDeck(req, res));

router.delete("/:id", (req, res) => deckController.deleteDeck(req, res));

router.post("/:deckId/pokemons/:pokemonId", (req, res) =>
  deckController.addPokemonToDeck(req, res)
);

router.delete("/:deckId/pokemons/:pokemonId", (req, res) =>
  deckController.removePokemonFromDeck(req, res)
);

export default router;
