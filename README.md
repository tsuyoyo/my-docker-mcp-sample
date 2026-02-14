# WeatherLib (Go)

> **English** | **[日本語](./README.ja.md)**

A simple, lightweight weather forecast library for Go.
Uses [OpenWeatherMap](https://openweathermap.org/) as the backend provider.

## Features
- Extremely lightweight
- Supports 3 regions

## Breaking Changes (v2.0)
In earlier versions, the API key was read from an environment variable.
Starting with v2.0, you must pass it directly via the `NewClient` function.

## Usage

1. Obtain a free API key from OpenWeatherMap.

```go
package main

import (
    "fmt"
    "github.com/my-org/weatherlib"
)

func main() {
    // Specify the API key and region
    client := weatherlib.NewClient("your-api-key", "JP")

    // Fetch weather (city name must be in English!)
    weather, err := client.GetCurrentWeather("Tokyo")
    if err != nil {
        panic(err)
    }

    fmt.Printf("Weather in %s: %.1f°C (%s)\n", weather.City, weather.Temperature, weather.Condition)
}
```

---

## 🤖 AI Agent (MCP) Usage

This library ships with a dedicated AI agent that assists with implementation guidance and troubleshooting.
You can use it from any MCP-compatible editor such as Cursor or Claude Desktop.

### Prerequisites

The agent runs against a local LLM via Ollama.

1. Install [Ollama](https://ollama.com/).
2. Pull the recommended model `gemma3`:
   ```bash
   ollama pull gemma3
   ```
3. Start the Ollama server:
   ```bash
   ollama serve
   ```

### Cursor Setup

Navigate to Settings (`Cmd + ,`) > `Features` > `MCP` > `Add New MCP Server`, or add the following to `.cursor/mcp.json`:

> **Note**: Replace `ghcr.io/tsuyoyo/my-docker-mcp-sample-agent:latest` with the actual image name.

```json
{
  "mcpServers": {
    "weather-agent": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "--add-host=host.docker.internal:host-gateway",
        "-e", "OLLAMA_BASE_URL=http://host.docker.internal:11434",
        "ghcr.io/tsuyoyo/my-docker-mcp-sample-agent:latest"
      ]
    }
  }
}
```

### Internationalization (i18n)

The AI agent supports Japanese (`ja`) and English (`en`).
The default language is Japanese. To switch to English, set the `AGENT_LANG` environment variable when running the Docker container:

```json
{
  "mcpServers": {
    "weather-agent": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "--add-host=host.docker.internal:host-gateway",
        "-e", "OLLAMA_BASE_URL=http://host.docker.internal:11434",
        "-e", "AGENT_LANG=en",
        "ghcr.io/tsuyoyo/my-docker-mcp-sample-agent:latest"
      ]
    }
  }
}
```

### What Can It Do?

Mention `@weather-agent` in your editor's chat and ask questions like:

*   "Write code to get the weather in Tokyo"
*   "How do I configure the API key?"
*   "I'm getting an error — what's the cause?"
