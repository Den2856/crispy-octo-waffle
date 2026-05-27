import { Router } from "express";
import { getNewsBySlugController, getNewsController } from "../controllers/news.controller.js";

const newsRoutes = Router();

newsRoutes.get("/", getNewsController);
newsRoutes.get("/:slug", getNewsBySlugController);

export default newsRoutes;
