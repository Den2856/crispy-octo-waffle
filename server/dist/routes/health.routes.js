import { Router } from "express";
import { getDatabaseState } from "../config/db.js";
const healthRoutes = Router();
healthRoutes.get("/", (_request, response) => {
    response.status(200).json({
        success: true,
        data: {
            status: "ok",
            database: getDatabaseState(),
        },
    });
});
export default healthRoutes;
