export const openApiSpec = {
  openapi: "3.0.0",
  info: {
    title: "LinkedIn Jobs API",
    description: "API for searching LinkedIn jobs and retrieving company information",
    version: "1.0.0",
    contact: {
      name: "API Support",
    },
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Local development server",
    },
  ],
  tags: [
    {
      name: "General",
      description: "General API endpoints",
    },
    {
      name: "Company",
      description: "Company information and job listings",
    },
    {
      name: "Jobs",
      description: "Job search across all companies",
    },
  ],
  paths: {
    "/": {
      get: {
        tags: ["General"],
        summary: "API Root",
        description: "Returns basic API information and available endpoints",
        responses: {
          "200": {
            description: "Successful response",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "LinkedIn Jobs API",
                    },
                    endpoints: {
                      type: "object",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/health": {
      get: {
        tags: ["General"],
        summary: "Health Check",
        description: "Check if the API is running",
        responses: {
          "200": {
            description: "API is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: {
                      type: "string",
                      example: "ok",
                    },
                    timestamp: {
                      type: "string",
                      format: "date-time",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/company/{name}": {
      get: {
        tags: ["Company"],
        summary: "Get Company Information",
        description: "Retrieve information about a company from LinkedIn",
        parameters: [
          {
            name: "name",
            in: "path",
            required: true,
            description: "Company name (URL-friendly format)",
            schema: {
              type: "string",
              example: "google",
            },
          },
        ],
        responses: {
          "200": {
            description: "Company information retrieved successfully",
          },
          "400": {
            description: "Bad request - Company name is required",
          },
          "404": {
            description: "Company not found",
          },
        },
      },
    },
    "/api/company/{name}/jobs": {
      post: {
        tags: ["Company"],
        summary: "Search Company Jobs",
        description: "Search for jobs from a specific company on LinkedIn",
        parameters: [
          {
            name: "name",
            in: "path",
            required: true,
            description: "Company name (URL-friendly format)",
            schema: {
              type: "string",
              example: "google",
            },
          },
        ],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  location: {
                    type: "string",
                    description: "Job location to filter by",
                    example: "United States",
                  },
                  keywords: {
                    type: "array",
                    items: {
                      type: "string",
                    },
                    description: "Additional keywords to filter jobs",
                    example: ["software engineer", "remote"],
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Jobs retrieved successfully",
          },
          "400": {
            description: "Bad request - Company name is required",
          },
        },
      },
    },
    "/api/jobs/search": {
      post: {
        tags: ["Jobs"],
        summary: "Search Jobs",
        description: "Search for jobs by keywords and location across all companies on LinkedIn",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["keywords"],
                properties: {
                  keywords: {
                    type: "array",
                    items: {
                      type: "string",
                    },
                    description: "Keywords to search for (e.g., ['nodejs', 'remote'])",
                    example: ["nodejs", "remote"],
                  },
                  location: {
                    type: "string",
                    description: "Job location to filter by",
                    example: "United States",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Jobs retrieved successfully",
          },
          "400": {
            description: "Bad request - Keywords array is required",
          },
        },
      },
    },
  },
};
