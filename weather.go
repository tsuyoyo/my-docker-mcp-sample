package weatherlib

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
)

// WeatherConfig holds client configuration.
// WeatherConfig はクライアント設定を保持します。
// Note: Since v2, the API key must be passed via this Config struct, not via environment variables.
// 注意: V2からは APIKey は環境変数ではなく、Config構造体で渡す必要があります。
type WeatherConfig struct {
	APIKey  string
	Region  string // e.g. "JP", "US", "EU" (reserved for future use) / 将来用（現在URL構築には未使用）
	IsDebug bool
}

// WeatherData represents the retrieved weather information.
// WeatherData は取得した天気情報を表します。
type WeatherData struct {
	City        string
	Temperature float64
	Condition   string
}

// openWeatherMapResponse is an internal struct for parsing the API JSON response.
// openWeatherMapResponse はAPIのJSONレスポンスをパースするための内部構造体です。
type openWeatherMapResponse struct {
	Weather []struct {
		Main string `json:"main"`
	} `json:"weather"`
	Main struct {
		Temp float64 `json:"temp"`
	} `json:"main"`
	Name string `json:"name"`
	Cod  int    `json:"cod"`
}

// NewClient creates a new weather client.
// NewClient は新しい天気クライアントを作成します。
func NewClient(apiKey string, region string) *WeatherConfig {
	return &WeatherConfig{
		APIKey: apiKey,
		Region: region,
	}
}

// GetCurrentWeather fetches the current weather for the specified city.
// Note: City names must be specified in English (e.g. "Tokyo"). Japanese city names are not supported.
// GetCurrentWeather は指定された都市の天気を取得します。
// 注意: 都市名は必ず英語で指定してください（例: "Tokyo"）。日本語はサポートされていません。
func (c *WeatherConfig) GetCurrentWeather(city string) (*WeatherData, error) {
	if c.APIKey == "" {
		return nil, errors.New("API Key is required")
	}

	// Build URL (OpenWeatherMap v2.5 weather endpoint) / URL構築
	baseURL := "https://api.openweathermap.org/data/2.5/weather"
	u, err := url.Parse(baseURL)
	if err != nil {
		return nil, err
	}

	q := u.Query()
	q.Set("q", city)
	q.Set("appid", c.APIKey)
	q.Set("units", "metric") // Retrieve in Celsius / 摂氏で取得
	u.RawQuery = q.Encode()

	if c.IsDebug {
		fmt.Printf("Debug: Requesting URL: %s\n", u.String())
	}

	// Execute request / リクエスト実行
	resp, err := http.Get(u.String())
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("API request failed with status: %d", resp.StatusCode)
	}

	// Parse response / レスポンスのパース
	var apiResp openWeatherMapResponse
	if err := json.NewDecoder(resp.Body).Decode(&apiResp); err != nil {
		return nil, err
	}

	if len(apiResp.Weather) == 0 {
		return nil, errors.New("weather condition not found in response")
	}

	return &WeatherData{
		City:        apiResp.Name,
		Temperature: apiResp.Main.Temp,
		Condition:   apiResp.Weather[0].Main,
	}, nil
}
