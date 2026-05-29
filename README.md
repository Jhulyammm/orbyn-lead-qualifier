# orbyn-lead-qualifier

Agente de Telegram que cualifica leads contra el ICP de Orbyn usando Claude (Haiku) y loguea cada decisión en Google Sheets.

## Setup

### 1. Bot de Telegram
1. Habla con [@BotFather](https://t.me/BotFather) en Telegram
2. `/newbot` → elige nombre y username
3. Copia el token

### 2. Anthropic API
Crea una API key en https://console.anthropic.com

### 3. Google Sheets
1. Crea una hoja en Google Sheets con estas columnas en la fila 1: `Fecha | Lead | Decisión | Razonamiento`
2. En Google Cloud Console → nuevo proyecto → habilita **Google Sheets API**
3. Crea una **Service Account** → descarga las credenciales JSON
4. Comparte la hoja con el email de la service account (editor)
5. Copia el Sheet ID (la parte larga de la URL entre `/d/` y `/edit`)

### 4. Variables de entorno
```
cp .env.example .env
```
Rellena `.env` con los valores reales.

### 5. Instalar y correr
```
npm install
npm run dev
```

---

## Qué cambiaría si esto fuera a producción real

1. **Prompt injection**: cualquier texto enviado al bot se inyecta directo en el prompt. En producción añadiría una capa de sanitización de input (longitud máxima, detección de patrones de inyección) y separación más explícita entre datos del lead e instrucciones del sistema — actualmente el system prompt mitiga esto parcialmente pero no es suficiente.

2. **Manejo de errores y reintentos**: si la Sheets API falla (cuota, red), el lead se pierde silenciosamente. En producción usaría una cola (SQS o similar) para persistir cada lead antes de procesarlo, con retry exponencial para la escritura en Sheets y alertas si el bot lleva N minutos sin responder.

3. **Control de costes y rate limiting**: con muchos usuarios concurrentes, los llamados a Claude se acumulan rápido. Añadiría rate limiting por chat_id (máx N leads/minuto), token budget explícito por request, y un dashboard de gasto en Anthropic para cortar antes de sorpresas en la factura.
