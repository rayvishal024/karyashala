
import type { Express } from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";

import { openApiSpecification } from "../config/swagger.js";

export function registerSwagger(app: Express): void {
     app.get("/api-docs.json", (_req, res) => {
          res.json(openApiSpecification);
     });

     app.use(
          "/api-docs",
          helmet.contentSecurityPolicy({
               directives: {
                    defaultSrc: ["'self'"],
                    scriptSrc: ["'self'", "'unsafe-inline'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    imgSrc: ["'self'", "data:"],
                    connectSrc: ["'self'"],
                    objectSrc: ["'none'"],
                    baseUri: ["'self'"],
                    formAction: ["'self'"],
               },
          }),
          swaggerUi.serve,
          swaggerUi.setup(openApiSpecification, {
               customSiteTitle: "Karyashala API Documentation",
               explorer: true,
          }),
     );
}
