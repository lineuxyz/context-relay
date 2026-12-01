# Active Context

## Foco actual
Agregar la sensación térmica por viento (wind chill) para el panel de invierno.

## Cambios recientes
- 2026-11-26: cToF y kmhToMs terminados en src/units.js, tests pasando (npm test 2/2).

## Próximos pasos
1. Crear src/windchill.js exportando `windChill(tempC, windKmh)` con la fórmula de Environment Canada, directamente en °C y km/h:
   `13.12 + 0.6215*T - 11.37*V^0.16 + 0.3965*T*V^0.16`
   Solo es válida si T <= 10 °C y V > 4.8 km/h. Fuera de ese rango devolver `tempC` sin cambios.
   Redondear a 1 decimal.
2. Test en test/windchill.test.js.
3. Después: índice de calor (todavía sin especificar, esperar al cliente).

## Decisiones activas
- No tocar src/units.js: ya lo usa el panel en producción.
