import swaggerJsdoc from "swagger-jsdoc";

import { openApiDefinition } from "../docs/openapi.js";

const swaggerOptions: swaggerJsdoc.Options = {
     definition: openApiDefinition,
     apis: [],
};

export const openApiSpecification = swaggerJsdoc(swaggerOptions);
