import raw from "./portfolioData.json";
import type { PortfolioData } from "../types/portfolio";

export const portfolioData = raw as unknown as PortfolioData;
