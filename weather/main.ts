// main.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z, ZodRawShape  } from "zod";
import { getWeather } from "./openmeteo.js";

// Create an MCP server
const mcpserver = new McpServer({
    name: 'Weather',
    version: '1.0.0'
});

const inputSchema = { city: z.string().describe("City name") } as ZodRawShape;

// Add an addition tool
mcpserver.registerTool(
  "fetch-weather",
  {
    title: "Fetch Weather",
    description: "Tool to fetch the weather of a city",
    inputSchema: inputSchema
  },
  async ({ city }) => {
    try {
      const { geo, weather } = await getWeather(city);

      return {
        content: [
          { type: 'text',
            text: `Weather in ${geo.name}, ${geo.country}:\n🌡️ Temp: ${weather.temperature}°C\n💨 Wind: ${weather.windspeed} km/h (${weather.winddirection}°)\n🌥️ Weather code: ${weather.weathercode}`
          }
        ]
      };
    } catch (err: any) {
      return {
        content: [
          {
            type: 'text', text: `Could not fetch weather for "${city}": ${err.message}`
          }
        ]
      };
    }
  }
);

// Start receiving messages on stdin and sending messages on stdout
const transport = new StdioServerTransport();
await mcpserver.connect(transport);
