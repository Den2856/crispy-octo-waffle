import { getNewsArticleBySlug, getNewsArticles } from "../services/news.service.js";
import { resolveLocale } from "../types/locale.js";
export async function getNewsController(request, response, next) {
    try {
        const locale = resolveLocale(request.query.locale);
        const articles = await getNewsArticles(locale);
        response.status(200).json({
            success: true,
            data: articles,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function getNewsBySlugController(request, response, next) {
    try {
        const locale = resolveLocale(request.query.locale);
        const article = await getNewsArticleBySlug(String(request.params.slug || ""), locale);
        if (!article) {
            response.status(404).json({
                success: false,
                message: "News article not found",
            });
            return;
        }
        response.status(200).json({
            success: true,
            data: article,
        });
    }
    catch (error) {
        next(error);
    }
}
